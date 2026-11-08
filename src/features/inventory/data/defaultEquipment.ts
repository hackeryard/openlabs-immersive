import { EquipmentItem } from "../types";

export const DEFAULT_EQUIPMENT: EquipmentItem[] = [
  // 1. Burette Retort Stand (Stationary Support Station on Central Titration Workbench)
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

  // 2. 50 mL Precision Glass Burette (On Workbench beside Stand, ready to mount)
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
    storageLocation: "station-titration",
    defaultPosition: [0.30, 0.96, -0.55],
    currentPosition: [0.30, 0.96, -0.55],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 50,
    stopcockOpen: false,
  },

  // 3. 250 mL Conical (Erlenmeyer) Flask (On Workbench beside Stand, ready to position)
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
    storageLocation: "station-titration",
    defaultPosition: [-0.30, 0.96, -0.55],
    currentPosition: [-0.30, 0.96, -0.55],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 250,
  },

  // 4. White Contrast Ceramic Tile (Under Flask)
  {
    id: "tile-contrast",
    name: "White Contrast Ceramic Tile",
    category: "support",
    modelType: "white-tile",
    description:
      "Glazed porcelain square contrast plate (16 cm × 16 cm) placed directly beneath the conical flask for sensitive detection of faint pink phenolphthalein end-point.",
    material: "Glazed Porcelain Ceramic",
    cleanliness: "clean",
    storageLocation: "station-titration",
    defaultPosition: [0, 0.955, -0.52],
    currentPosition: [0, 0.955, -0.52],
    isPickable: false,
  },

  // 5. 50 mm Borosilicate Glass Funnel (In Glassware Cabinet)
  {
    id: "funnel-glass",
    name: "50 mm Borosilicate Glass Funnel",
    category: "transfer_tool",
    modelType: "funnel",
    description:
      "Conical glass funnel (50 mm diameter) with narrow stem for safe, non-turbulent pouring of 0.100 M HCl titrant into the burette top without spills.",
    capacity: "50 mL",
    material: "Borosilicate 3.3 Glass",
    cleanliness: "clean",
    storageLocation: "storage-equipment",
    defaultPosition: [3.5, 1.14, -4.35],
    currentPosition: [3.5, 1.14, -4.35],
    isPickable: true,
  },

  // 6. 250 mL Waste Beaker (On Central Titration Workbench)
  {
    id: "beaker-waste-250",
    name: "250 mL Waste Liquid Beaker",
    category: "transfer_tool",
    modelType: "beaker",
    description:
      "Dedicated waste beaker for collecting air-bubble flushes from the burette delivery tip and catching glassware rinses.",
    capacity: "250 mL",
    tolerance: "±5%",
    material: "Borosilicate Glass",
    cleanliness: "clean",
    storageLocation: "station-titration",
    defaultPosition: [0.65, 0.96, -0.55],
    currentPosition: [0.65, 0.96, -0.55],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 250,
  },

  // 7. 100 mL Borosilicate Beaker (In Glassware Cabinet)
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
    storageLocation: "storage-equipment",
    defaultPosition: [2.8, 1.14, -4.35],
    currentPosition: [2.8, 1.14, -4.35],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 100,
  },

  // 8. 250 mL Borosilicate Beaker (In Glassware Cabinet)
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
    defaultPosition: [3.4, 1.14, -4.35],
    currentPosition: [3.4, 1.14, -4.35],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 250,
  },

  // 9. 50 mL Measuring Cylinder (In Glassware Cabinet)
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
    defaultPosition: [3.1, 1.14, -4.35],
    currentPosition: [3.1, 1.14, -4.35],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 50,
  },

  // 10. 25 mL Volumetric Pipette with Bulb Filler (On Central Titration Workbench)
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
    storageLocation: "station-titration",
    defaultPosition: [-0.75, 0.96, -0.55],
    currentPosition: [-0.75, 0.96, -0.55],
    isPickable: true,
    liquidVolume: 0,
    maxVolume: 25,
  },

  // 11. Test Tube Rack with 6 Tubes (At Preparation Station)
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
    defaultPosition: [-4.0, 0.96, -0.6],
    currentPosition: [-4.0, 0.96, -0.6],
    isPickable: true,
  },

  // 12. Glass Stirring Rod (At Preparation Station)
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
    defaultPosition: [-3.3, 0.96, -0.55],
    currentPosition: [-3.3, 0.96, -0.55],
    isPickable: true,
  },
];

