import { SaltSample, FlameWorkflowStep } from "../types";

export const SALT_SAMPLES: Record<string, SaltSample> = {
  "salt-na": {
    id: "salt-na",
    name: "Sodium Chloride",
    formula: "NaCl",
    cation: "Sodium",
    cationSymbol: "Na",
    cationCharge: "Na⁺",
    flameColor: "#facc15", // Intense Golden Yellow
    flameName: "Intense Golden Yellow",
    emissionDescription:
      "Bright doublet at 589.0 nm and 589.6 nm (Sodium D-lines). Highly persistent due to high emission cross-section.",
    spectralLines: [
      { wavelengthNM: 589.0, intensity: 1.0, colorHex: "#facc15", label: "Na D₂ 589.0nm" },
      { wavelengthNM: 589.6, intensity: 0.9, colorHex: "#eab308", label: "Na D₁ 589.6nm" },
    ],
    sampleColorHex: "#f8fafc",
    crystalAppearance: "Cubic white crystalline powder",
  },
  "salt-k": {
    id: "salt-k",
    name: "Potassium Chloride",
    formula: "KCl",
    cation: "Potassium",
    cationSymbol: "K",
    cationCharge: "K⁺",
    flameColor: "#c084fc", // Lilac / Pale Violet
    flameName: "Lilac / Pale Violet",
    emissionDescription:
      "Characteristic 766.5 nm / 769.9 nm deep red and 404.4 nm violet emission lines. Readily masked by yellow sodium traces.",
    spectralLines: [
      { wavelengthNM: 404.4, intensity: 0.7, colorHex: "#818cf8", label: "K 404.4nm (Violet)" },
      { wavelengthNM: 404.7, intensity: 0.6, colorHex: "#a855f7", label: "K 404.7nm" },
      { wavelengthNM: 693.9, intensity: 0.4, colorHex: "#ef4444", label: "K 693.9nm" },
      { wavelengthNM: 766.5, intensity: 0.85, colorHex: "#b91c1c", label: "K 766.5nm (Deep Red)" },
    ],
    requiresCobaltFilter: true,
    cobaltFilteredColor: "#a855f7", // Deep purple when viewing through cobalt glass
    sampleColorHex: "#f1f5f9",
    crystalAppearance: "White granular crystalline salt",
  },
  "salt-cu": {
    id: "salt-cu",
    name: "Copper(II) Sulfate",
    formula: "CuSO₄",
    cation: "Copper(II)",
    cationSymbol: "Cu",
    cationCharge: "Cu²⁺",
    flameColor: "#10b981", // Emerald Green / Cyan-Green
    flameName: "Brilliant Emerald Green",
    emissionDescription:
      "Prominent green and cyan band systems between 510 nm and 535 nm from excited CuCl / CuOH radicals and atomic Cu.",
    spectralLines: [
      { wavelengthNM: 510.6, intensity: 0.9, colorHex: "#10b981", label: "Cu 510.6nm (Green)" },
      { wavelengthNM: 521.8, intensity: 0.85, colorHex: "#14b8a6", label: "Cu 521.8nm (Green)" },
      { wavelengthNM: 578.2, intensity: 0.65, colorHex: "#84cc16", label: "Cu 578.2nm (Yellow-Green)" },
    ],
    sampleColorHex: "#0284c7",
    crystalAppearance: "Bright sky-blue hydrated crystals",
  },
  "salt-sr": {
    id: "salt-sr",
    name: "Strontium Chloride",
    formula: "SrCl₂",
    cation: "Strontium",
    cationSymbol: "Sr",
    cationCharge: "Sr²⁺",
    flameColor: "#ef4444", // Deep Crimson / Scarlet
    flameName: "Deep Crimson / Scarlet Red",
    emissionDescription:
      "Intense atomic line at 460.7 nm (blue) accompanied by dominant molecular band emission at 660–680 nm (crimson red).",
    spectralLines: [
      { wavelengthNM: 460.7, intensity: 0.75, colorHex: "#3b82f6", label: "Sr 460.7nm (Blue)" },
      { wavelengthNM: 604.5, intensity: 0.5, colorHex: "#f97316", label: "Sr 604.5nm (Orange)" },
      { wavelengthNM: 662.8, intensity: 0.95, colorHex: "#ef4444", label: "Sr 662.8nm (Crimson)" },
      { wavelengthNM: 681.2, intensity: 0.9, colorHex: "#dc2626", label: "Sr 681.2nm (Deep Red)" },
    ],
    sampleColorHex: "#ffffff",
    crystalAppearance: "White crystalline needles",
  },
  "salt-ba": {
    id: "salt-ba",
    name: "Barium Chloride",
    formula: "BaCl₂",
    cation: "Barium",
    cationSymbol: "Ba",
    cationCharge: "Ba²⁺",
    flameColor: "#84cc16", // Pale Apple Green
    flameName: "Pale Apple Green",
    emissionDescription:
      "Broad molecular band emissions at 515–530 nm and atomic lines at 553.6 nm (yellow-green).",
    spectralLines: [
      { wavelengthNM: 513.7, intensity: 0.7, colorHex: "#22c55e", label: "Ba 513.7nm (Green)" },
      { wavelengthNM: 524.2, intensity: 0.8, colorHex: "#84cc16", label: "Ba 524.2nm (Apple Green)" },
      { wavelengthNM: 553.6, intensity: 0.95, colorHex: "#a3e635", label: "Ba 553.6nm (Yellow-Green)" },
    ],
    sampleColorHex: "#ffffff",
    crystalAppearance: "White monoclinic crystals",
  },
  "salt-ca": {
    id: "salt-ca",
    name: "Calcium Chloride",
    formula: "CaCl₂",
    cation: "Calcium",
    cationSymbol: "Ca",
    cationCharge: "Ca²⁺",
    flameColor: "#f97316", // Brick Red / Orange-Red
    flameName: "Brick Red / Orange-Red",
    emissionDescription:
      "Prominent orange band emission at 622 nm and green band at 554 nm, blending into a transient brick-red flame.",
    spectralLines: [
      { wavelengthNM: 422.7, intensity: 0.65, colorHex: "#6366f1", label: "Ca 422.7nm (Violet)" },
      { wavelengthNM: 554.0, intensity: 0.6, colorHex: "#84cc16", label: "Ca 554.0nm (Green)" },
      { wavelengthNM: 622.0, intensity: 0.9, colorHex: "#f97316", label: "Ca 622.0nm (Orange-Red)" },
    ],
    sampleColorHex: "#f8fafc",
    crystalAppearance: "White deliquescent granules",
  },
  "salt-li": {
    id: "salt-li",
    name: "Lithium Chloride",
    formula: "LiCl",
    cation: "Lithium",
    cationSymbol: "Li",
    cationCharge: "Li⁺",
    flameColor: "#f43f5e", // Carmine / Magenta-Red
    flameName: "Carmine / Magenta Red",
    emissionDescription:
      "Extremely sharp primary resonance doublet line at 670.8 nm, producing an intense vibrant magenta-red hue.",
    spectralLines: [
      { wavelengthNM: 610.4, intensity: 0.45, colorHex: "#f97316", label: "Li 610.4nm (Orange)" },
      { wavelengthNM: 670.8, intensity: 1.0, colorHex: "#f43f5e", label: "Li 670.8nm (Carmine Red)" },
    ],
    sampleColorHex: "#ffffff",
    crystalAppearance: "White hygroscopic crystalline powder",
  },
};

export const FLAME_WORKFLOW_STEPS: FlameWorkflowStep[] = [
  {
    step: "safety_ppe",
    title: "1. Equip Safety PPE Gear",
    instruction:
      "Visit the Laboratory Safety Post [station-safety]. Put on Chemical Splash Goggles, Flame-Retardant Lab Coat, and Nitrile Barrier Gloves before working with high-temperature gas burners and concentrated HCl.",
    hint: "Click the PPE badge or press [E] while facing the Safety Post to equip all personal protective equipment.",
    targetApparatus: "station-safety",
  },
  {
    step: "inspect_apparatus",
    title: "2. Inspect Flame Test Workstation",
    instruction:
      "Approach the central ceramic workbench. Confirm the placement of the Bunsen burner, gas tubing, striker lighter, nichrome wire loop rack, 6M HCl cleaning acid, and watch glasses containing test salts.",
    hint: "Walk up to the workbench using [W, A, S, D]. Notice the different colored metal salt crystals on the ceramic plates.",
    targetApparatus: "station-workbench",
  },
  {
    step: "ignite_burner",
    title: "3. Open Gas Valve & Ignite Burner",
    instruction:
      "Ensure the air collar is initially closed (luminous safety flame mode). Turn on the gas needle valve and strike the flint lighter [striker] above the burner chimney to ignite the gas stream.",
    hint: "Target the Bunsen burner base and press [Space] or [E] to turn on gas and strike the spark lighter.",
    targetApparatus: "apparatus-burner",
  },
  {
    step: "adjust_flame",
    title: "4. Adjust Air Collar to Roaring Blue Cone",
    instruction:
      "Rotate the air collar to open the air intake vents. Observe the flame transform from a waving yellow luminous safety flame (~800°C) to a non-luminous roaring blue oxidizing flame (~1500°C) with an inner blue cone.",
    hint: "Target the burner collar and press [T] (or click 'Toggle Air Collar') to open the air vents.",
    targetApparatus: "apparatus-burner",
  },
  {
    step: "clean_wire_loop",
    title: "5. Clean Nichrome Wire Loop in HCl",
    instruction:
      "Pick up the nichrome wire loop [wire-loop]. Dip it into the 6M HCl cleaning beaker [beaker-hcl], then insert it into the hottest tip of the blue flame cone until the flame burns completely clean without residual yellow flares.",
    hint: "Holding the loop, face the HCl beaker and press [Space] to dip, then face the burner flame to burn off impurities.",
    targetApparatus: "beaker-hcl",
  },
  {
    step: "test_copper",
    title: "6. Test Copper(II) Salt [Cu²⁺]",
    instruction:
      "Dip the clean moist wire loop into the Copper(II) Sulfate crystal dish [dish-cu]. Place the coated wire into the edge of the inner blue flame cone. Observe the brilliant emerald-green flame emission.",
    hint: "Target the blue CuSO₄ dish to coat the loop, then place into the flame.",
    targetApparatus: "dish-cu",
  },
  {
    step: "inspect_spectroscopy",
    title: "7. Inspect Atomic Emission Spectrum",
    instruction:
      "Open the Handheld Optical Spectroscope [S] while the flame is emitting. Observe the discrete atomic spectral emission lines (green at 510.6 nm and 521.8 nm) rather than a continuous rainbow.",
    hint: "Press [S] or click the Spectroscope button on the HUD to align the diffraction grating optical viewer.",
    targetApparatus: "spectroscope",
  },
  {
    step: "test_potassium_cobalt",
    title: "8. Test Potassium [K⁺] & Cobalt Blue Glass",
    instruction:
      "Clean the loop. Dip into Potassium Chloride [dish-k] and insert into flame to observe the pale lilac flame. Toggle the Cobalt Blue Glass filter [C] to observe how the blue filter absorbs interfering yellow sodium wavelengths.",
    hint: "Press [C] on the HUD to hold up the cobalt blue glass filter plate.",
    targetApparatus: "dish-k",
  },
  {
    step: "test_strontium_barium",
    title: "9. Compare Strontium [Sr²⁺] & Barium [Ba²⁺]",
    instruction:
      "Test Strontium Chloride [dish-sr] (deep crimson-red flame, 662.8 nm) and Barium Chloride [dish-ba] (pale apple-green flame, 553.6 nm). Note the distinct wavelengths emitted by different valence electron shell configurations.",
    hint: "Clean the loop in HCl between each test to prevent cross-contamination.",
    targetApparatus: "dish-sr",
  },
  {
    step: "test_unknown_cation",
    title: "10. Identify Unknown Cation 'Sample X'",
    instruction:
      "Obtain the analytical unknown sample from the inspection rack [dish-unknown]. Conduct flame tests and spectroscopy analysis to identify the unknown metal cation.",
    hint: "Compare its flame color and spectroscope emission lines with your earlier observations.",
    targetApparatus: "dish-unknown",
  },
  {
    step: "generate_report",
    title: "11. Submit Analytical Certification Report",
    instruction:
      "Review your recorded flame test results, submit your analytical conclusion for the unknown cation, and receive your Flame Test Laboratory Certification.",
    hint: "Click the 'Submit Report' button on the HUD to open the certification workbench.",
    targetApparatus: "report",
  },
];
