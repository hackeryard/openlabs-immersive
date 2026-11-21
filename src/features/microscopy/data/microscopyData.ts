import {
  ObjectiveLens,
  SpecimenSlide,
  MicroscopyParameters,
  MicroscopyWorkflowStep,
} from "../types";

export const OBJECTIVE_LENSES: ObjectiveLens[] = [
  {
    power: 4,
    label: "4x Scanning Power",
    na: 0.10,
    workingDistanceMm: 29.0,
    colorRing: "#ef4444", // Red (ISO standard)
    requiresOil: false,
    fieldOfViewUm: 5000,
  },
  {
    power: 10,
    label: "10x Low Power",
    na: 0.25,
    workingDistanceMm: 16.0,
    colorRing: "#eab308", // Yellow (ISO standard)
    requiresOil: false,
    fieldOfViewUm: 2000,
  },
  {
    power: 40,
    label: "40x High Dry Power",
    na: 0.65,
    workingDistanceMm: 0.60,
    colorRing: "#3b82f6", // Blue (ISO standard)
    requiresOil: false,
    fieldOfViewUm: 500,
  },
  {
    power: 100,
    label: "100x Oil Immersion",
    na: 1.25,
    workingDistanceMm: 0.13,
    colorRing: "#f8fafc", // White (ISO standard)
    requiresOil: true,
    fieldOfViewUm: 200,
  },
];

export const SPECIMEN_SLIDES: SpecimenSlide[] = [
  {
    id: "onion_epidermis",
    name: "Onion Bulb Epidermis",
    scientificName: "Allium cepa",
    category: "plant",
    stain: "Lugol's Iodine & Methylene Blue",
    description: "Monolayer of plant epidermal cells exhibiting rigid cellulose cell walls, large central vacuoles, and distinct stained nuclei.",
    optimalFocusZUm: 450,
    features: [
      "Cellulose Cell Wall Lattice",
      "Stained Spherical Nucleus",
      "Dense Nucleolus",
      "Large Central Vacuole",
      "Peripheral Cytoplasm",
    ],
    organelles: [
      {
        name: "Cell Wall",
        description: "Rigid outer protective layer composed of cellulose microfibrils.",
        avgSizeMicrons: 2.5,
        stainAffinity: "Light Amber (Iodine)",
      },
      {
        name: "Nucleus",
        description: "Contains genomic DNA, bound by double-membrane nuclear envelope.",
        avgSizeMicrons: 22.0,
        stainAffinity: "Dark Blue-Violet",
      },
      {
        name: "Central Vacuole",
        description: "Large turgor-regulating organelle occupying up to 90% of cell volume.",
        avgSizeMicrons: 180.0,
        stainAffinity: "Transparent / Unstained",
      },
    ],
    referenceDimensionsMicrons: { length: 240, width: 70 },
  },
  {
    id: "cheek_epithelial",
    name: "Human Cheek Epithelium",
    scientificName: "Homo sapiens (Oral Mucosa)",
    category: "human",
    stain: "0.5% Methylene Blue",
    description: "Stratified squamous epithelial cells shed from the oral lining with irregular polygonal borders and prominent centrally located nuclei.",
    optimalFocusZUm: 480,
    features: [
      "Flexible Plasma Membrane",
      "Granular Cytoplasm",
      "Centrally Located Nucleus",
      "Intra-Cellular Folds",
      "Symbiotic Oral Bacteria (Micrococci)",
    ],
    organelles: [
      {
        name: "Plasma Membrane",
        description: "Phospholipid bilayer regulating substance exchange with the oral cavity.",
        avgSizeMicrons: 0.01,
        stainAffinity: "Subtle Blue Margin",
      },
      {
        name: "Nucleus",
        description: "Prominent rounded organelle with dense chromatin clumps.",
        avgSizeMicrons: 11.5,
        stainAffinity: "Deep Methylene Blue",
      },
      {
        name: "Cytoplasm",
        description: "Cytosol containing keratin intermediate filaments and micro-granules.",
        avgSizeMicrons: 55.0,
        stainAffinity: "Pale Sky Blue",
      },
    ],
    referenceDimensionsMicrons: { length: 65, width: 48 },
  },
  {
    id: "elodea_leaf",
    name: "Waterweed Living Leaf",
    scientificName: "Elodea densa",
    category: "plant",
    stain: "Unstained (Live Vital Wet Mount)",
    description: "Living aquatic leaf cells demonstrating vibrant green chloroplasts undergoing active cytoplasmic streaming (cyclosis).",
    optimalFocusZUm: 510,
    features: [
      "Transparent Cellulose Wall",
      "Vibrant Green Chloroplasts",
      "Active Cyclosis (Cytoplasmic Streaming)",
      "Hydrated Intercellular Spaces",
      "Translucent Nucleus",
    ],
    organelles: [
      {
        name: "Chloroplast",
        description: "Photosynthetic organelle packed with thylakoid stacks and chlorophyll.",
        avgSizeMicrons: 6.2,
        stainAffinity: "Natural Chlorophyll Green",
      },
      {
        name: "Cytoplasm",
        description: "Viscous fluid driving rotational organelle transit around vacuole.",
        avgSizeMicrons: 80.0,
        stainAffinity: "Translucent",
      },
      {
        name: "Cell Wall",
        description: "Thick double-layered primary and secondary cellulose framework.",
        avgSizeMicrons: 3.2,
        stainAffinity: "Refractive Glassy Border",
      },
    ],
    referenceDimensionsMicrons: { length: 110, width: 38 },
  },
  {
    id: "blood_smear",
    name: "Peripheral Blood Smear",
    scientificName: "Homo sapiens (Whole Blood)",
    category: "human",
    stain: "Wright-Giemsa Differential Stain",
    description: "Clinical blood film containing pink anucleated biconcave erythrocytes, purple multi-lobed neutrophils, and compact dark lymphocytes.",
    optimalFocusZUm: 495,
    features: [
      "Biconcave Erythrocytes (RBCs)",
      "Segmented Neutrophil Granulocytes",
      "Spherical Lymphocytes",
      "Thrombocytes (Platelet Clusters)",
      "Central Pallor in RBCs",
    ],
    organelles: [
      {
        name: "Erythrocyte (RBC)",
        description: "Hemoglobin carrier with central thinning (central pallor), anucleated.",
        avgSizeMicrons: 7.5,
        stainAffinity: "Salmon Pink / Rose",
      },
      {
        name: "Neutrophil",
        description: "Innate phagocyte with 3 to 5 nuclear lobes connected by chromatin threads.",
        avgSizeMicrons: 13.0,
        stainAffinity: "Violet Nucleus, Pale Granules",
      },
      {
        name: "Lymphocyte",
        description: "Adaptive immune cell with large spherical nucleus and thin rim of cytoplasm.",
        avgSizeMicrons: 9.5,
        stainAffinity: "Dark Royal Purple",
      },
    ],
    referenceDimensionsMicrons: { length: 7.5, width: 7.5 },
  },
];

export const DEFAULT_MICROSCOPY_PARAMS: MicroscopyParameters = {
  specimenId: "onion_epidermis",
  objective: 10, // Default 10x Low Power
  coarseFocusUm: 440,
  fineFocusUm: 10,
  stageXUm: 0,
  stageYUm: 0,
  condenserHeightPercent: 85,
  irisAperturePercent: 75,
  lightIntensityPercent: 70,
  hasImmersionOil: false,
  filterMode: "brightfield",
  reticleScaleEnabled: true,
};

export const MICROSCOPY_WORKFLOW_STEPS: MicroscopyWorkflowStep[] = [
  {
    id: "step_mount_specimen",
    title: "1. Mount Specimen Slide",
    description: "Select a prepared glass slide (Onion epidermis, cheek cells, Elodea or blood smear) and secure it onto the mechanical stage.",
    instruction: "Choose your desired biological specimen from the slide rack.",
    isCompleted: false,
  },
  {
    id: "step_low_power_alignment",
    title: "2. Low Power Scan (10x)",
    description: "Begin with the 10x objective to locate cell fields without damaging slides or lens elements.",
    instruction: "Ensure the 10x low-power objective lens is locked in position.",
    isCompleted: false,
  },
  {
    id: "step_coarse_focus",
    title: "3. Coarse & Fine Focus Calibration",
    description: "Adjust coarse and fine focal micrometer drives until cellular membranes and nuclear envelopes achieve sharp optical resolution.",
    instruction: "Rotate focus knobs until blur score approaches zero.",
    isCompleted: false,
  },
  {
    id: "step_condenser_iris",
    title: "4. Köhler Substage Illumination",
    description: "Adjust the Abbe condenser height and iris diaphragm to optimize numerical aperture and contrast.",
    instruction: "Set illumination level and iris diaphragm between 60% and 85%.",
    isCompleted: false,
  },
  {
    id: "step_high_power_switch",
    title: "5. High Power Magnification (40x / 100x)",
    description: "Switch to 40x high dry or 100x oil immersion objective to resolve sub-cellular organelles.",
    instruction: "Select 40x or 100x objective (apply immersion oil if using 100x).",
    isCompleted: false,
  },
  {
    id: "step_record_observation",
    title: "6. Record Cytology Trial & Reticle Measurement",
    description: "Measure cell dimensions against the calibrated reticle scale and log your clinical cytology observation into the lab report.",
    instruction: "Click 'Record Observation' to add trial to your cytological lab report.",
    isCompleted: false,
  },
];

