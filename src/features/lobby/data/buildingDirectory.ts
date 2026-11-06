import { DepartmentWing, FastTravelPoint, LobbyDoor } from "../types";

export const LOBBY_DOORS: LobbyDoor[] = [
  // --- Chemistry Department (North Wing) ---
  {
    id: "door-chem-101",
    code: "Lab 101",
    name: "Acid-Base Titration Workstation",
    department: "chemistry",
    departmentName: "Department of Chemistry",
    status: "active",
    statusLabel: "Active Station — Ready",
    actionPrompt: "Enter Acid-Base Titration Lab",
    destinationUrl: "/chemistry/titration",
    description:
      "Precision volumetric analysis lab. Conduct acid-base neutralization with standardized 0.1 M HCl, NaOH, calibrated 50 mL glass burette, conical flask, and phenolphthalein indicator.",
    equipment: [
      "50 mL Precision Glass Burette",
      "Burette Retort Stand & Clamp",
      "250 mL Conical (Erlenmeyer) Flask",
      "25 mL Volumetric Transfer Pipette & Bulb",
      "Phenolphthalein & Methyl Orange Indicators",
      "Standardized 0.100 M Hydrochloric Acid (HCl)",
      "Sodium Hydroxide (NaOH) Test Solution",
    ],
    prerequisites: ["Lab Coat", "Chemical Splash Goggles", "Nitrile Gloves"],
    position: [0, 0, -20],
    doorFacing: "north",
    accentColor: "#38bdf8", // Sky / Cyan
  },
  {
    id: "door-chem-102",
    code: "Lab 102",
    name: "Reaction Calorimetry & Enthalpy",
    department: "chemistry",
    departmentName: "Department of Chemistry",
    status: "development",
    statusLabel: "Phase 2 — Preparation",
    actionPrompt: "Inspect Station Syllabus",
    destinationUrl: "/chemistry",
    description:
      "Thermodynamic state changes and neutralization heat measurements utilizing insulated Dewar calorimeters and high-resolution thermal probes.",
    equipment: [
      "Dewar Vacuum Flask Calorimeter",
      "Digital High-Precision Thermal Probe (±0.01°C)",
      "Magnetic Stirrer & Teflon Bar",
      "Neutralization Reactants (1.0 M HCl, 1.0 M NaOH)",
    ],
    prerequisites: ["Thermodynamics Theory 101"],
    position: [6, 0, -14],
    doorFacing: "east",
    accentColor: "#0ea5e9",
  },
  {
    id: "door-chem-103",
    code: "Lab 103",
    name: "Organic Synthesis & Distillation",
    department: "chemistry",
    departmentName: "Department of Chemistry",
    status: "reserved",
    statusLabel: "Cleanroom Sterilization",
    actionPrompt: "Inspect Station Syllabus",
    description:
      "Organic reflux apparatus, ester synthesis, and fractional distillation columns for binary liquid separation.",
    equipment: [
      "Round-Bottom Boiling Flasks (250 mL)",
      "Liebig Condenser & Water Lines",
      "Vigreux Fractional Column",
      "Electronic Heating Mantle",
    ],
    position: [-6, 0, -14],
    doorFacing: "west",
    accentColor: "#06b6d4",
  },

  // --- Physics Department (East Wing) ---
  {
    id: "door-phys-201",
    code: "Lab 201",
    name: "Laser Optics & Wave Interference",
    department: "physics",
    departmentName: "Department of Physics",
    status: "development",
    statusLabel: "Laser Calibration",
    actionPrompt: "Inspect Physics Lab",
    description:
      "Investigate electromagnetic wave phenomena, Young's double-slit interference fringes, diffraction gratings, and Brewster angle polarization.",
    equipment: [
      "632.8 nm He-Ne Laser Source",
      "1.5-meter Precision Optical Rail",
      "Micro-Slit Aperture Wheel",
      "Digital Photodiode Intensity Sensor",
    ],
    prerequisites: ["Class 3B Laser Safety Induction"],
    position: [20, 0, 0],
    doorFacing: "east",
    accentColor: "#f59e0b", // Amber
  },
  {
    id: "door-phys-202",
    code: "Lab 202",
    name: "Classical Mechanics & Kinematics",
    department: "physics",
    departmentName: "Department of Physics",
    status: "reserved",
    statusLabel: "Wing In Maintenance",
    actionPrompt: "Inspect Mechanics Lab",
    description:
      "Frictionless air track dynamics, conservation of momentum in elastic collisions, and harmonic oscillator damping curves.",
    equipment: [
      "2.0-meter Linear Air Track & Blower",
      "Dual Infrared Photogate Gates",
      "Precision Mass Gliders",
      "Rotational Inertia Wheel",
    ],
    position: [14, 0, -6],
    doorFacing: "north",
    accentColor: "#f97316",
  },
  {
    id: "door-phys-203",
    code: "Lab 203",
    name: "Electromagnetism & Circuit Dynamics",
    department: "physics",
    departmentName: "Department of Physics",
    status: "reserved",
    statusLabel: "Hardware Staged",
    actionPrompt: "Inspect Circuits Lab",
    description:
      "Alternating current RLC resonance, Faraday induction coils, and real-time waveform capture on dual-channel oscilloscopes.",
    equipment: [
      "100 MHz Digital Storage Oscilloscope",
      "Arbitrary Function Waveform Generator",
      "Helmholtz Coil Pair",
      "Decade Resistance & Capacitance Box",
    ],
    position: [14, 0, 6],
    doorFacing: "south",
    accentColor: "#eab308",
  },

  // --- Biology & Life Sciences (West Wing) ---
  {
    id: "door-bio-301",
    code: "Lab 301",
    name: "Cellular Microscopy & Histology",
    department: "biology",
    departmentName: "Department of Biology & Life Sciences",
    status: "development",
    statusLabel: "Biosafety Level 2",
    actionPrompt: "Inspect Biology Lab",
    description:
      "High-resolution compound optical microscopy, Gram differential bacterial staining, cell viability hemocytometer assays, and plant cell wall observation.",
    equipment: [
      "Compound Binocular Microscope (40x - 1000x Oil)",
      "Gram Staining Reagent Kit (Crystal Violet, Iodine, Safranin)",
      "Hemocytometer Counting Chamber",
      "Prepared Botanical & Animal Tissue Slides",
    ],
    prerequisites: ["BSL-2 Standard Biosafety"],
    position: [-20, 0, 0],
    doorFacing: "west",
    accentColor: "#10b981", // Emerald
  },
  {
    id: "door-bio-302",
    code: "Lab 302",
    name: "Molecular Genetics & DNA Electrophoresis",
    department: "biology",
    departmentName: "Department of Biology & Life Sciences",
    status: "reserved",
    statusLabel: "Cleanroom Setup",
    actionPrompt: "Inspect Genetics Lab",
    description:
      "Horizontal agarose gel electrophoresis, DNA restriction enzyme digestion, and UV transilluminator band documentation.",
    equipment: [
      "Horizontal Gel Submarine Chamber & Casting Tray",
      "300V DC Regulated Power Supply",
      "Micropipette Set (0.5-10 µL, 20-200 µL, 100-1000 µL)",
      "Safe-Stain UV Transilluminator Cabinet",
    ],
    position: [-14, 0, -6],
    doorFacing: "north",
    accentColor: "#059669",
  },
  {
    id: "door-bio-303",
    code: "Lab 303",
    name: "Plant Physiology & Photosynthesis",
    department: "biology",
    departmentName: "Department of Biology & Life Sciences",
    status: "reserved",
    statusLabel: "Controlled Chamber",
    actionPrompt: "Inspect Plant Lab",
    description:
      "Quantify photosynthetic photon flux density, CO2 gas exchange in stomata, and water potential across vascular tissue.",
    equipment: [
      "Closed-Circuit Photosynthesis Respiration Chamber",
      "Infrared Gas Analyzer (IRGA)",
      "Tunable Spectrum LED Canopy (400-700 nm)",
      "Clark-Type Dissolved Oxygen Sensor",
    ],
    position: [-14, 0, 6],
    doorFacing: "south",
    accentColor: "#84cc16",
  },

  // --- Central Admin & Safety Stations ---
  {
    id: "station-kiosk-01",
    code: "INFO-01",
    name: "Central Directory & Campus Kiosk",
    department: "general",
    departmentName: "OpenLabs Academic Administration",
    status: "active",
    statusLabel: "Online & Interactive",
    actionPrompt: "Open Campus Directory [E]",
    description:
      "Interactive 3D building kiosk displaying floor layouts, active research laboratories, fast travel points, and current station statuses.",
    equipment: [
      "Holographic Building Directory Terminal",
      "Instant Fast-Travel Teleportation Relay",
      "Active Student Schedule Console",
    ],
    position: [0, 0, -0.8],
    doorFacing: "south",
    accentColor: "#38bdf8",
  },
  {
    id: "station-safety-01",
    code: "PPE-01",
    name: "Student Safety Induction & Locker Bay",
    department: "safety",
    departmentName: "OpenLabs Safety Division",
    status: "active",
    statusLabel: "Mandatory Compliance",
    actionPrompt: "Review Safety Protocol [E]",
    description:
      "Equip essential Personal Protective Equipment (PPE) before entering wet chemical or laser laboratories. Check safety rules and eyewash locations.",
    equipment: [
      "Chemical Splash Safety Goggles Rack",
      "Flame-Resistant Cotton Lab Coat Bay",
      "Nitrile Gloves Size Station (S, M, L)",
      "Emergency Drench Shower & Eyewash Station",
    ],
    position: [0, 0, 16],
    doorFacing: "south",
    accentColor: "#818cf8", // Indigo
  },
];

export const DEPARTMENT_WINGS: DepartmentWing[] = [
  {
    id: "chemistry",
    name: "Department of Chemistry",
    code: "CHEM",
    tagline: "Volumetric Analysis, Reaction Kinetics & Synthesis",
    accentColor: "#38bdf8",
    glowColor: "rgba(56, 189, 248, 0.4)",
    archPosition: [0, 0, -8],
    doors: LOBBY_DOORS.filter((d) => d.department === "chemistry"),
  },
  {
    id: "physics",
    name: "Department of Physics",
    code: "PHYS",
    tagline: "Wave Optics, Electromagnetism & Mechanics",
    accentColor: "#f59e0b",
    glowColor: "rgba(245, 158, 11, 0.4)",
    archPosition: [8, 0, 0],
    doors: LOBBY_DOORS.filter((d) => d.department === "physics"),
  },
  {
    id: "biology",
    name: "Department of Biology & Life Sciences",
    code: "BIO",
    tagline: "Microscopy, Molecular Genetics & Physiology",
    accentColor: "#10b981",
    glowColor: "rgba(16, 185, 129, 0.4)",
    archPosition: [-8, 0, 0],
    doors: LOBBY_DOORS.filter((d) => d.department === "biology"),
  },
];

export const FAST_TRAVEL_POINTS: FastTravelPoint[] = [
  {
    id: "atrium-center",
    name: "Central Atrium & Info Desk",
    department: "general",
    position: [0, 1.0, 3.2],
    yaw: Math.PI, // Facing North towards Chemistry
    description: "Main lobby rotunda with central information kiosk and directory.",
  },
  {
    id: "chem-wing",
    name: "Chemistry Wing Entrance",
    department: "chemistry",
    position: [0, 1.0, -7.0],
    yaw: Math.PI, // Facing North into Chemistry corridor
    description: "Entrance archway to volumetric and physical chemistry labs.",
  },
  {
    id: "chem-titration-door",
    name: "Lab 101: Acid-Base Titration Door",
    department: "chemistry",
    position: [0, 1.0, -17.5],
    yaw: Math.PI, // Facing directly at Door 101
    description: "Entrance portal to the active acid-base titration workstation.",
  },
  {
    id: "phys-wing",
    name: "Physics Wing Entrance",
    department: "physics",
    position: [6.8, 1.0, 0],
    yaw: -Math.PI / 2, // Facing East into Physics corridor
    description: "Entrance archway to laser optics and mechanics laboratories.",
  },
  {
    id: "bio-wing",
    name: "Biology Wing Entrance",
    department: "biology",
    position: [-6.8, 1.0, 0],
    yaw: Math.PI / 2, // Facing West into Biology corridor
    description: "Entrance archway to cellular microscopy and genetics laboratories.",
  },
  {
    id: "safety-station",
    name: "Safety Induction & PPE Station",
    department: "safety",
    position: [0, 1.0, 13.0],
    yaw: 0, // Facing South toward safety bay
    description: "PPE lockers, emergency eyewash, and compliance checklist.",
  },
];

