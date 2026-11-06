import { PPEType, PPEItem, SafetyValidationResult, ChemicalContainerItem } from "../types";
import { DEFAULT_CHEMICALS } from "../data/defaultChemicals";

export class SafetyManager {
  private static instance: SafetyManager;
  private ppeItems: Map<PPEType, PPEItem> = new Map();
  private chemicals: Map<string, ChemicalContainerItem> = new Map();

  private constructor() {
    this.reset();
  }

  public static getInstance(): SafetyManager {
    if (!SafetyManager.instance) {
      SafetyManager.instance = new SafetyManager();
    }
    return SafetyManager.instance;
  }

  public reset(): void {
    this.ppeItems.clear();
    this.ppeItems.set("lab_coat", {
      id: "lab_coat",
      name: "Laboratory Coat",
      description: "100% white cotton flame-retardant and splash-resistant protective coat.",
      icon: "Coat",
      isEquipped: false,
      requiredFor: ["corrosive", "caustic", "flammable", "toxic"],
    });
    this.ppeItems.set("safety_goggles", {
      id: "safety_goggles",
      name: "Chemical Splash Goggles",
      description: "ANSI Z87.1 certified indirect-vented chemical splash safety goggles.",
      icon: "Glasses",
      isEquipped: false,
      requiredFor: ["corrosive", "caustic", "toxic", "irritant"],
    });
    this.ppeItems.set("nitrile_gloves", {
      id: "nitrile_gloves",
      name: "Nitrile Barrier Gloves",
      description: "Powder-free 5-mil disposable nitrile gloves providing high chemical resistance.",
      icon: "HandMetal",
      isEquipped: false,
      requiredFor: ["corrosive", "caustic", "toxic"],
    });

    this.chemicals.clear();
    for (const chem of DEFAULT_CHEMICALS) {
      this.chemicals.set(chem.id, { ...chem });
    }
  }

  public getPPE(id: PPEType): PPEItem | undefined {
    return this.ppeItems.get(id);
  }

  public getAllPPE(): PPEItem[] {
    return Array.from(this.ppeItems.values());
  }

  public isEquipped(id: PPEType): boolean {
    return this.ppeItems.get(id)?.isEquipped ?? false;
  }

  public togglePPE(id: PPEType): boolean {
    const item = this.ppeItems.get(id);
    if (!item) return false;
    item.isEquipped = !item.isEquipped;
    return item.isEquipped;
  }

  public setEquipped(id: PPEType, equipped: boolean): void {
    const item = this.ppeItems.get(id);
    if (item) {
      item.isEquipped = equipped;
    }
  }

  /**
   * Validates whether the student has equipped the necessary PPE to safely handle a given chemical container.
   */
  public validateHandlingSafety(chemicalId: string): SafetyValidationResult {
    const chemical = this.chemicals.get(chemicalId);
    if (!chemical) {
      // Not a hazardous chemical registered in chemical store
      return { allowed: true, missingPPE: [] };
    }

    const missingPPE: PPEType[] = [];
    for (const required of chemical.requiredPPE) {
      if (!this.isEquipped(required)) {
        missingPPE.push(required);
      }
    }

    if (missingPPE.length > 0) {
      const ppeNames = missingPPE
        .map((p) => this.ppeItems.get(p)?.name || p)
        .join(" and ");

      return {
        allowed: false,
        missingPPE,
        warningMessage: `Safety Protocol Violation: You must equip ${ppeNames} before handling ${chemical.name}!`,
      };
    }

    return { allowed: true, missingPPE: [] };
  }

  /**
   * Chemical waste disposal validation.
   */
  public validateDisposal(
    chemicalId: string,
    targetFacility: "sink" | "waste_carboy"
  ): { allowed: boolean; reason: string } {
    const chemical = this.chemicals.get(chemicalId);
    if (!chemical) {
      return { allowed: true, reason: "Non-hazardous liquid may be disposed." };
    }

    if (targetFacility === "sink") {
      if (
        chemical.hazardClass.includes("corrosive") ||
        chemical.hazardClass.includes("toxic") ||
        chemical.hazardClass.includes("caustic")
      ) {
        return {
          allowed: false,
          reason: `Environmental Safety: Concentrated ${chemical.name} cannot be poured down the sink! Use the Acid/Base Waste Carboy.`,
        };
      }
    }

    return { allowed: true, reason: "Disposal permissible under laboratory protocol." };
  }
}

