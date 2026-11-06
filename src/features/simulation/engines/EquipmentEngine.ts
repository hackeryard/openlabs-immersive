import { VesselState, SolutionMixture } from "../types";
import { ChemicalStateEngine } from "./ChemicalStateEngine";

export class EquipmentEngine {
  private static instance: EquipmentEngine;
  private vessels: Map<string, VesselState> = new Map();
  private chemicalEngine: ChemicalStateEngine;

  private constructor() {
    this.chemicalEngine = ChemicalStateEngine.getInstance();
    this.reset();
  }

  public static getInstance(): EquipmentEngine {
    if (!EquipmentEngine.instance) {
      EquipmentEngine.instance = new EquipmentEngine();
    }
    return EquipmentEngine.instance;
  }

  public reset(): void {
    this.vessels.clear();

    // Default container capacities and initial contents:
    // 1. Reagent Bottles: pre-filled with their stock solutions
    this.registerVessel(
      "bottle-hcl",
      250,
      this.chemicalEngine.createPureSolution("HCl", 250, 0.100),
      "sterile"
    );

    this.registerVessel(
      "bottle-naoh",
      250,
      this.chemicalEngine.createPureSolution("NaOH", 250, 0.100),
      "sterile"
    );

    this.registerVessel(
      "bottle-phenolphthalein",
      50,
      this.chemicalEngine.createPureSolution("phenolphthalein", 50, 0.003),
      "clean"
    );

    this.registerVessel(
      "bottle-methyl-orange",
      50,
      this.chemicalEngine.createPureSolution("methyl-orange", 50, 0.003),
      "clean"
    );

    this.registerVessel(
      "bottle-wash-water",
      500,
      this.chemicalEngine.createPureSolution("H2O", 500, 0),
      "sterile"
    );

    // 2. Experimental Apparatus: start empty & clean
    this.registerVessel("burette-50", 50, this.chemicalEngine.createEmptyMixture(), "sterile");
    this.registerVessel("flask-conical-250", 250, this.chemicalEngine.createEmptyMixture(), "sterile");
    this.registerVessel("beaker-100", 100, this.chemicalEngine.createEmptyMixture(), "clean");
    this.registerVessel("beaker-250", 250, this.chemicalEngine.createEmptyMixture(), "clean");
    this.registerVessel("cylinder-50", 50, this.chemicalEngine.createEmptyMixture(), "clean");
    this.registerVessel("pipette-25", 25, this.chemicalEngine.createEmptyMixture(), "sterile");
  }

  public registerVessel(
    vesselId: string,
    capacity: number,
    initialMixture?: SolutionMixture,
    cleanliness: "sterile" | "clean" | "needs_rinse" | "contaminated" = "clean"
  ): VesselState {
    const vessel: VesselState = {
      vesselId,
      capacity,
      mixture: initialMixture || this.chemicalEngine.createEmptyMixture(),
      cleanliness,
      stopcockOpen: false,
      dispenseRate: 1.0, // 1.0 mL per second default
      pipetteFilledVolume: 0,
    };
    this.vessels.set(vesselId, vessel);
    return vessel;
  }

  public getVessel(vesselId: string): VesselState | undefined {
    return this.vessels.get(vesselId);
  }

  public getAllVessels(): VesselState[] {
    return Array.from(this.vessels.values());
  }

  public getMixture(vesselId: string): SolutionMixture {
    return this.vessels.get(vesselId)?.mixture || this.chemicalEngine.createEmptyMixture();
  }

  public setMixture(vesselId: string, mixture: SolutionMixture): void {
    const vessel = this.vessels.get(vesselId);
    if (vessel) {
      vessel.mixture = mixture;
    }
  }

  public toggleBuretteStopcock(vesselId: string = "burette-50", isOpen?: boolean): boolean {
    const vessel = this.vessels.get(vesselId);
    if (!vessel) return false;
    vessel.stopcockOpen = isOpen !== undefined ? isOpen : !vessel.stopcockOpen;
    return vessel.stopcockOpen;
  }

  public getFillRatio(vesselId: string): number {
    const vessel = this.vessels.get(vesselId);
    if (!vessel || vessel.capacity <= 0) return 0;
    return Math.min(1.0, Math.max(0, vessel.mixture.volume / vessel.capacity));
  }

  public getAvailableCapacity(vesselId: string): number {
    const vessel = this.vessels.get(vesselId);
    if (!vessel) return 0;
    return Math.max(0, vessel.capacity - vessel.mixture.volume);
  }

  public rinseVessel(vesselId: string): void {
    const vessel = this.vessels.get(vesselId);
    if (vessel) {
      vessel.mixture = this.chemicalEngine.createEmptyMixture();
      vessel.cleanliness = "clean";
    }
  }
}
