import { InteractableObject } from "../types";
import { DEFAULT_EQUIPMENT } from "@/features/inventory/data/defaultEquipment";
import { DEFAULT_CHEMICALS } from "@/features/inventory/data/defaultChemicals";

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
    // 1. Register all chemical containers
    for (const chem of DEFAULT_CHEMICALS) {
      this.objects.set(chem.id, {
        id: chem.id,
        name: chem.name,
        type: "chemical",
        category: chem.hazardClass.includes("corrosive") ? "Corrosive Reagent" : "Chemical Reagent",
        description: `${chem.iupacName} (${chem.chemicalFormula}). CAS: ${chem.casNumber}. Concentration: ${chem.concentration || "N/A"}. Storage: ${chem.storageRequirements}`,
        position: [...chem.currentPosition],
        isPickable: true,
        isHeld: false,
        maxDistance: 3.5,
        metadata: {
          formula: chem.chemicalFormula,
          concentration: chem.concentration,
          volume: `${chem.currentVolume} mL / ${chem.maxCapacity} mL`,
          hazard: chem.ghs.hazardStatements[0] || chem.ghs.signalWord,
          modelType: chem.modelType,
          liquidColor: chem.liquidColor,
          defaultPosition: [...chem.defaultPosition],
          requiredPPE: chem.requiredPPE,
        },
        actions: [
          { id: "pickup", type: "pickup", label: "Pick up Container", key: "E", enabled: true },
          { id: "inspect", type: "inspect", label: "Inspect Safety & Specs", key: "F", enabled: true },
        ],
      });
    }

    // 2. Register all laboratory equipment
    for (const eq of DEFAULT_EQUIPMENT) {
      const isSupportStation = eq.modelType === "burette-stand";

      this.objects.set(eq.id, {
        id: eq.id,
        name: eq.name,
        type: isSupportStation ? "equipment" : "glassware",
        category: eq.category.replace("_", " ").toUpperCase(),
        description: eq.description,
        position: [...eq.currentPosition],
        isPickable: eq.isPickable,
        isHeld: false,
        isPlaceSurface: isSupportStation,
        maxDistance: 3.5,
        metadata: {
          capacity: eq.capacity,
          tolerance: eq.tolerance,
          material: eq.material,
          cleanliness: eq.cleanliness,
          modelType: eq.modelType,
          defaultPosition: [...eq.defaultPosition],
          mountSlots: eq.mountSlots,
          isMounted: eq.isMounted,
          liquidVolume: eq.liquidVolume,
          maxVolume: eq.maxVolume,
          stopcockOpen: eq.stopcockOpen,
        },
        actions: isSupportStation
          ? [
              { id: "inspect", type: "inspect", label: "Inspect Apparatus Stand", key: "F", enabled: true },
              { id: "place", type: "place", label: "Mount / Position Vessel", key: "E", enabled: true },
            ]
          : [
              { id: "pickup", type: "pickup", label: "Pick up Apparatus", key: "E", enabled: true },
              { id: "inspect", type: "inspect", label: "Inspect Specifications", key: "F", enabled: true },
            ],
      });
    }

    // 3. Register stationary lab workstations & facilities
    const defaultStations: InteractableObject[] = [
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
      {
        id: "station-prep",
        name: "Analytical Preparation Bench",
        type: "workbench",
        category: "Workstation",
        description:
          "Secondary bench for reagent preparation, sample dilution, and volumetric glassware staging.",
        position: [-3.6, 0.45, -0.6],
        isPickable: false,
        isPlaceSurface: true,
        maxDistance: 3.8,
        items: [
          "Digital Analytical Balance",
          "Volumetric Transfer Pipettes",
          "Wash Bottle with Deionized Water",
          "Test Tube Rack with 6 Tubes",
        ],
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Prep Bench", key: "F", enabled: true },
          { id: "place", type: "place", label: "Place Held Item Here", key: "E", enabled: false },
        ],
      },
      {
        id: "storage-chemicals",
        name: "Chemical Reagent Rack",
        type: "storage",
        category: "Chemicals",
        description:
          "Ventilated chemical storage unit holding standardized acid, base, and pH indicator solutions.",
        position: [-3.0, 1.1, -4.5],
        isPickable: false,
        isPlaceSurface: true,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Browse Chemical Shelf", key: "F", enabled: true },
        ],
      },
      {
        id: "storage-equipment",
        name: "Glassware & Equipment Storage",
        type: "storage",
        category: "Storage",
        description:
          "Clean laboratory glass cabinet containing calibrated volumetric apparatus, burettes, and pipettes.",
        position: [3.0, 1.1, -4.5],
        isPickable: false,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Storage", key: "F", enabled: true },
        ],
      },
      {
        id: "station-sink",
        name: "Laboratory Sink & Wash Station",
        type: "facility",
        category: "Facilities",
        description:
          "Acid-resistant polypropylene sink for apparatus cleaning and liquid waste disposal.",
        position: [-5.3, 0.45, 2.0],
        isPickable: false,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Inspect Sink & Carboy", key: "F", enabled: true },
        ],
      },
      {
        id: "station-safety",
        name: "Emergency Eyewash & Safety Post",
        type: "facility",
        category: "Safety",
        description:
          "Essential laboratory safety station with emergency eyewash, safety goggles dispenser, nitrile gloves, and lab coats.",
        position: [5.4, 1.0, 3.2],
        isPickable: false,
        maxDistance: 3.8,
        actions: [
          { id: "inspect", type: "inspect", label: "Access PPE Station", key: "F", enabled: true },
        ],
      },
    ];

    for (const station of defaultStations) {
      this.objects.set(station.id, station);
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
