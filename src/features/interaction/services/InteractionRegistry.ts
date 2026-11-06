import { InteractableObject } from "../types";

export class InteractionRegistry {
  private static instance: InteractionRegistry;
  private objects: Map<string, InteractableObject> = new Map();

  private constructor() {
    this.initializeDefaultObjects();
  }

  public static getInstance(): InteractionRegistry {
    if (!InteractionRegistry.instance) {
      InteractionRegistry.instance = new InteractionRegistry();
    }
    return InteractionRegistry.instance;
  }

  private initializeDefaultObjects(): void {
    const defaultObjects: InteractableObject[] = [
      // 1. Hydrochloric Acid Reagent Bottle
      {
        id: "bottle-hcl",
        name: "Hydrochloric Acid (HCl)",
        type: "chemical",
        category: "Acid Reagent",
        description:
          "Standardized 0.100 M hydrochloric acid in an amber chemical-resistant borosilicate bottle. Primary titrant for strong acid-base analysis.",
        position: [-2.6, 1.14, -4.3],
        isPickable: true,
        isHeld: false,
        maxDistance: 3.5,
        metadata: {
          formula: "HCl (aq)",
          concentration: "0.100 M",
          volume: "250 mL",
          hazard: "Corrosive • Skin & Eye Irritant",
          modelType: "bottle-amber",
          liquidColor: "#e2e8f0",
        },
        actions: [
          { id: "pickup", type: "pickup", label: "Pick up Bottle", key: "E", enabled: true },
          { id: "inspect", type: "inspect", label: "Inspect Label", key: "F", enabled: true },
        ],
      },

      // 2. Sodium Hydroxide Solution Bottle
      {
        id: "bottle-naoh",
        name: "Sodium Hydroxide (NaOH)",
        type: "chemical",
        category: "Base Analyte",
        description:
          "Sodium hydroxide solution of unknown concentration prepared for quantitative volumetric standardization against standardized HCl.",
        position: [-2.9, 1.14, -4.3],
        isPickable: true,
        isHeld: false,
        maxDistance: 3.5,
        metadata: {
          formula: "NaOH (aq)",
          concentration: "Unknown (~0.08 - 0.12 M)",
          volume: "250 mL",
          hazard: "Caustic • Strong Alkaline",
          modelType: "bottle-clear",
          liquidColor: "#38bdf8",
        },
        actions: [
          { id: "pickup", type: "pickup", label: "Pick up Bottle", key: "E", enabled: true },
          { id: "inspect", type: "inspect", label: "Inspect Label", key: "F", enabled: true },
        ],
      },

      // 3. Phenolphthalein Indicator Bottle
      {
        id: "bottle-phenolphthalein",
        name: "Phenolphthalein Indicator",
        type: "chemical",
        category: "pH Indicator",
        description:
          "0.1% ethanolic solution of phenolphthalein. Sharp color transition from colorless (pH < 8.2) to vibrant pink (pH 8.2 - 10.0). Ideal for strong acid - strong base equivalence.",
        position: [-3.2, 1.14, -4.3],
        isPickable: true,
        isHeld: false,
        maxDistance: 3.5,
        metadata: {
          formula: "C20H14O4",
          concentration: "0.1% in Ethanol",
          volume: "50 mL",
          hazard: "Flammable Liquid",
          modelType: "dropper",
          liquidColor: "#f43f5e",
        },
        actions: [
          { id: "pickup", type: "pickup", label: "Pick up Dropper", key: "E", enabled: true },
          { id: "inspect", type: "inspect", label: "Inspect Indicator", key: "F", enabled: true },
        ],
      },

      // 4. 250mL Conical (Erlenmeyer) Flask
      {
        id: "flask-conical-250",
        name: "250 mL Conical (Erlenmeyer) Flask",
        type: "glassware",
        category: "Reaction Vessel",
        description:
          "Calibrated borosilicate conical flask designed for manual swirl mixing during dropwise titration without splashing.",
        position: [-3.4, 0.96, -0.6],
        isPickable: true,
        isHeld: false,
        maxDistance: 3.5,
        metadata: {
          capacity: "250 mL",
          material: "Borosilicate 3.3 Glass",
          cleanliness: "Sterile & Deionized",
          modelType: "flask",
        },
        actions: [
          { id: "pickup", type: "pickup", label: "Pick up Flask", key: "E", enabled: true },
          { id: "inspect", type: "inspect", label: "Inspect Vessel", key: "F", enabled: true },
        ],
      },

      // 5. 100mL Glass Beaker
      {
        id: "beaker-100",
        name: "100 mL Borosilicate Beaker",
        type: "glassware",
        category: "Transfer Glassware",
        description:
          "Graduated laboratory beaker with spout for pouring titrant into the burette with a powder funnel.",
        position: [-3.8, 0.96, -0.6],
        isPickable: true,
        isHeld: false,
        maxDistance: 3.5,
        metadata: {
          capacity: "100 mL",
          material: "Borosilicate Glass",
          modelType: "beaker",
        },
        actions: [
          { id: "pickup", type: "pickup", label: "Pick up Beaker", key: "E", enabled: true },
          { id: "inspect", type: "inspect", label: "Inspect Beaker", key: "F", enabled: true },
        ],
      },

      // 6. Central Titration Workbench (Placement Surface & Apparatus Station)
      {
        id: "station-titration",
        name: "Central Titration Workbench",
        type: "workbench",
        category: "Workstation",
        description:
          "Chemical-resistant analytical station equipped with retort stand, dual burette clamps, and magnetic stirring base.",
        position: [0, 0.45, -0.6],
        isPickable: false,
        isPlaceSurface: true,
        maxDistance: 3.8,
        items: [
          "50 mL Precision Glass Burette",
          "Burette Retort Stand & Clamp",
          "White Ceramic Contrast Tile",
          "Magnetic Stirrer Base",
        ],
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Workbench", key: "F", enabled: true },
          { id: "place", type: "place", label: "Place Held Item Here", key: "E", enabled: false },
        ],
      },

      // 7. Secondary Preparation Workbench
      {
        id: "station-prep",
        name: "Analytical Preparation Bench",
        type: "workbench",
        category: "Workstation",
        description:
          "Secondary bench for reagent preparation, sample dilution, and glassware staging.",
        position: [-3.6, 0.45, -0.6],
        isPickable: false,
        isPlaceSurface: true,
        maxDistance: 3.8,
        items: [
          "Digital Analytical Balance",
          "Volumetric Transfer Pipettes",
          "Wash Bottle with Deionized Water",
        ],
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Prep Bench", key: "F", enabled: true },
          { id: "place", type: "place", label: "Place Held Item Here", key: "E", enabled: false },
        ],
      },

      // 8. Reagent Storage Rack
      {
        id: "storage-chemicals",
        name: "Chemical Reagent Rack",
        type: "storage",
        category: "Chemicals",
        description: "Ventilated chemical storage unit holding acid, base, and indicator solutions.",
        position: [-3.0, 1.1, -4.5],
        isPickable: false,
        isPlaceSurface: true,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Browse Chemical Shelf", key: "F", enabled: true },
        ],
      },

      // 9. Equipment Storage Cabinet
      {
        id: "storage-equipment",
        name: "Glassware & Equipment Storage",
        type: "storage",
        category: "Storage",
        description: "Glass cabinet containing clean volumetric glassware, burettes, and pipettes.",
        position: [3.0, 1.1, -4.5],
        isPickable: false,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Storage", key: "F", enabled: true },
        ],
      },

      // 10. Washing Station
      {
        id: "station-sink",
        name: "Laboratory Sink & Wash Station",
        type: "facility",
        category: "Facilities",
        description: "Acid-resistant sink for apparatus cleaning and liquid waste disposal.",
        position: [-5.3, 0.45, 2.0],
        isPickable: false,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Sink", key: "F", enabled: true },
        ],
      },

      // 11. Safety Station
      {
        id: "station-safety",
        name: "Emergency Eyewash & Safety Post",
        type: "facility",
        category: "Safety",
        description: "Emergency eyewash station and safety guidelines post.",
        position: [5.4, 1.0, 3.2],
        isPickable: false,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Review Safety Guidelines", key: "F", enabled: true },
        ],
      },
    ];

    for (const obj of defaultObjects) {
      this.objects.set(obj.id, obj);
    }
  }

  public get(id: string): InteractableObject | undefined {
    return this.objects.get(id);
  }

  public getAll(): InteractableObject[] {
    return Array.from(this.objects.values());
  }

  public updatePosition(id: string, position: [number, number, number]): void {
    const obj = this.objects.get(id);
    if (obj) {
      obj.position = position;
    }
  }

  public setHeld(id: string, isHeld: boolean): void {
    const obj = this.objects.get(id);
    if (obj) {
      obj.isHeld = isHeld;
    }
  }

  public reset(): void {
    this.objects.clear();
    this.initializeDefaultObjects();
  }
}
