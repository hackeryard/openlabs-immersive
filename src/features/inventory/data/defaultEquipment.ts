import { EquipmentItem } from "../types";

export const DEFAULT_EQUIPMENT: EquipmentItem[] = [
  // 1. Burette Retort Stand (Stationary Support Station on Titration Workbench)
  {
    id: "stand-burette",
    name: "Burette Retort Stand & Clamp",
    category: "support",
    modelType: "burette-stand",
    description:
      "Cast iron heavy rectangular base (20 cm × 12 cm) with a vertical 60 cm stainless steel rod and an adjustable double burette clamp with rubber-coated jaws.",
    material: "Cast Iron & Stainless Steel with Polypropylene Clamps",
    cleanliness: "clean",
    storageLocation: "station-titration",
    defaultPosition: [0, 0.95, -0.6],
    currentPosition: [0, 0.95, -0.6],
    isPickable: false, // Mounted firmly onto the central titration bench
    mountSlots: [
      {
        slotId: "clamp",
        name: "Burette Clamp Jaw",
        acceptedTypes: ["burette"],
        mountedItemId: null,
        relativePosition: [0, 0.45, 0.08],
      },
      {
        slotId: "base",
        name: "Ceramic Contrast Stand Base",
        acceptedTypes: ["flask", "beaker"],
        mountedItemId: null,
        relativePosition: [0, 0.02, 0.08],
      },
    ],
  },

  // 2. 50 mL Precision Glass Burette
  {
    id: "burette-50",
    name: "50 mL Precision Glass Burette",
    category: "volumetric_glassware",
    modelType: "burette",
    description:
      "Class A 50 mL graduated burette with 0.10 mL subdivision markings, calibrated at 20°C (tolerance ±0.05 mL). Equipped with a grease-free PTFE rotary stopcock valve.",
    capacity: "50 mL",
    tolerance: "±0.05 mL (Class A)",
    material: "Borosilicate 3.3 Glass with PTFE Stopcock",
    cleanliness: "sterile",
    storageLocation: "storage-equipment",
    defaultPosition: [3.0, 1.14, -4.3],
    currentPosition: [3.0, 1.14, -4.3],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 50,
    stopcockOpen: false,
  },

  // 3. 250 mL Conical (Erlenmeyer) Flask
  {
    id: "flask-conical-250",
    name: "250 mL Conical (Erlenmeyer) Flask",
    category: "reaction_vessel",
    modelType: "flask",
    description:
      "Wide flat base and narrow neck ideal for swirling during dropwise titration without splashing analyte solution.",
    capacity: "250 mL",
    tolerance: "±5%",
    material: "Borosilicate 3.3 Glass",
    cleanliness: "sterile",
    storageLocation: "station-prep",
    defaultPosition: [-3.4, 0.96, -0.6],
    currentPosition: [-3.4, 0.96, -0.6],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 250,
  },

  // 4. 100 mL Borosilicate Beaker
  {
    id: "beaker-100",
    name: "100 mL Glass Beaker",
    category: "transfer_tool",
    modelType: "beaker",
    description:
      "Low-form Griffin beaker with spout and white graduated volume scale. Used to transfer titrant to the burette or hold aliquots.",
    capacity: "100 mL",
    tolerance: "±5%",
    material: "Borosilicate Glass",
    cleanliness: "clean",
    storageLocation: "station-prep",
    defaultPosition: [-3.8, 0.96, -0.6],
    currentPosition: [-3.8, 0.96, -0.6],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 100,
  },

  // 5. 250 mL Borosilicate Beaker
  {
    id: "beaker-250",
    name: "250 mL Glass Beaker",
    category: "transfer_tool",
    modelType: "beaker",
    description:
      "250 mL graduated beaker for waste liquid collection, standard buffer storage, or rinsing probes.",
    capacity: "250 mL",
    tolerance: "±5%",
    material: "Borosilicate Glass",
    cleanliness: "clean",
    storageLocation: "storage-equipment",
    defaultPosition: [3.3, 1.14, -4.3],
    currentPosition: [3.3, 1.14, -4.3],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 250,
  },

  // 6. 50 mL Measuring Cylinder
  {
    id: "cylinder-50",
    name: "50 mL Graduated Measuring Cylinder",
    category: "measuring_tool",
    modelType: "cylinder",
    description:
      "Hexagonal base cylinder with calibrated 1.0 mL graduations and pour spout. Class B certified (tolerance ±0.5 mL).",
    capacity: "50 mL",
    tolerance: "±0.5 mL",
    material: "Borosilicate Glass",
    cleanliness: "clean",
    storageLocation: "storage-equipment",
    defaultPosition: [2.7, 1.14, -4.3],
    currentPosition: [2.7, 1.14, -4.3],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 50,
  },

  // 7. 25 mL Volumetric Pipette with Bulb Filler
  {
    id: "pipette-25",
    name: "25 mL Volumetric Transfer Pipette & Bulb",
    category: "volumetric_glassware",
    modelType: "pipette",
    description:
      "Class A one-mark transfer pipette with an ergonomic 3-valve rubber suction bulb. Delivers exactly 25.00 mL (±0.03 mL) at 20°C.",
    capacity: "25.00 mL",
    tolerance: "±0.03 mL (Class A)",
    material: "Borosilicate Glass & Natural Rubber",
    cleanliness: "sterile",
    storageLocation: "station-prep",
    defaultPosition: [-3.1, 0.96, -0.6],
    currentPosition: [-3.1, 0.96, -0.6],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 25,
  },

  // 8. Test Tube Rack with 6 Tubes
  {
    id: "rack-test-tubes",
    name: "Test Tube Rack with 6 Tubes",
    category: "reaction_vessel",
    modelType: "test-tubes",
    description:
      "Acrylic laboratory rack holding 6 rimless borosilicate glass test tubes (16 mm × 150 mm) for preliminary spot testing and indicator color verification.",
    capacity: "25 mL each",
    material: "Borosilicate Glass & Chemical-Resistant Acrylic",
    cleanliness: "clean",
    storageLocation: "station-prep",
    defaultPosition: [-4.6, 0.96, -0.6],
    currentPosition: [-4.6, 0.96, -0.6],
    isPickable: true,
  },

  // 9. Glass Stirring Rod
  {
    id: "stir-rod-glass",
    name: "Glass Stirring Rod",
    category: "transfer_tool",
    modelType: "stir-rod",
    description:
      "Solid borosilicate glass rod (20 cm) with smooth fire-polished rounded ends for manual mixing without scratching glassware.",
    material: "Borosilicate Glass",
    cleanliness: "sterile",
    storageLocation: "station-prep",
    defaultPosition: [-3.6, 0.96, -0.6],
    currentPosition: [-3.6, 0.96, -0.6],
    isPickable: true,
  },
];

