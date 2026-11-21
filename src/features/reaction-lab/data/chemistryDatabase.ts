import { PeriodicElement, CompoundReagent } from "../types";

// =============================================================================
// 1. COMPLETE 118 PERIODIC TABLE DATABASE
// =============================================================================
export const PERIODIC_ELEMENTS: PeriodicElement[] = [
  // Period 1
  { atomicNumber: 1, symbol: "H", name: "Hydrogen", atomicMass: 1.008, period: 1, group: 1, category: "reactive-nonmetal", valenceElectrons: 1, electronegativity: 2.20, standardState: "gas", colorName: "Colorless", hexColor: "#e2e8f0", description: "Lightest element, highly flammable diatomic gas." },
  { atomicNumber: 2, symbol: "He", name: "Helium", atomicMass: 4.003, period: 1, group: 18, category: "noble-gas", valenceElectrons: 2, electronegativity: 0.0, standardState: "gas", colorName: "Colorless", hexColor: "#f1f5f9", description: "Inert noble gas, lowest boiling point of any element." },
  // Period 2
  { atomicNumber: 3, symbol: "Li", name: "Lithium", atomicMass: 6.94, period: 2, group: 1, category: "alkali-metal", valenceElectrons: 1, electronegativity: 0.98, standardState: "solid", colorName: "Silvery-White", hexColor: "#cbd5e1", description: "Soft, highly reactive alkali metal; floats on water." },
  { atomicNumber: 4, symbol: "Be", name: "Beryllium", atomicMass: 9.012, period: 2, group: 2, category: "alkaline-earth", valenceElectrons: 2, electronegativity: 1.57, standardState: "solid", colorName: "Steel Gray", hexColor: "#94a3b8", description: "Lightweight, brittle alkaline earth metal." },
  { atomicNumber: 5, symbol: "B", name: "Boron", atomicMass: 10.81, period: 2, group: 13, category: "metalloid", valenceElectrons: 3, electronegativity: 2.04, standardState: "solid", colorName: "Black-Brown", hexColor: "#78716c", description: "Semiconductor metalloid forming strong covalent networks." },
  { atomicNumber: 6, symbol: "C", name: "Carbon", atomicMass: 12.011, period: 2, group: 14, category: "reactive-nonmetal", valenceElectrons: 4, electronegativity: 2.55, standardState: "solid", colorName: "Black / Graphite", hexColor: "#334155", description: "Basis of organic chemistry, capable of catenation." },
  { atomicNumber: 7, symbol: "N", name: "Nitrogen", atomicMass: 14.007, period: 2, group: 15, category: "reactive-nonmetal", valenceElectrons: 5, electronegativity: 3.04, standardState: "gas", colorName: "Colorless", hexColor: "#cbd5e1", description: "Diatomic N₂ gas with a stable triple bond, 78% of atmosphere." },
  { atomicNumber: 8, symbol: "O", name: "Oxygen", atomicMass: 15.999, period: 2, group: 16, category: "reactive-nonmetal", valenceElectrons: 6, electronegativity: 3.44, standardState: "gas", colorName: "Colorless (Pale Blue liquid)", hexColor: "#93c5fd", description: "Highly electronegative oxidant essential for aerobic respiration." },
  { atomicNumber: 9, symbol: "F", name: "Fluorine", atomicMass: 18.998, period: 2, group: 17, category: "halogen", valenceElectrons: 7, electronegativity: 3.98, standardState: "gas", colorName: "Pale Yellow", hexColor: "#fef08a", description: "Most electronegative and reactive element in existence." },
  { atomicNumber: 10, symbol: "Ne", name: "Neon", atomicMass: 20.180, period: 2, group: 18, category: "noble-gas", valenceElectrons: 8, electronegativity: 0.0, standardState: "gas", colorName: "Red-Orange Glow", hexColor: "#fed7aa", description: "Noble gas emitting brilliant red-orange glow in discharge tubes." },
  // Period 3
  { atomicNumber: 11, symbol: "Na", name: "Sodium", atomicMass: 22.990, period: 3, group: 1, category: "alkali-metal", valenceElectrons: 1, electronegativity: 0.93, standardState: "solid", colorName: "Silvery-White", hexColor: "#cbd5e1", description: "Vigorously reactive alkali metal, reacts exothermically with water." },
  { atomicNumber: 12, symbol: "Mg", name: "Magnesium", atomicMass: 24.305, period: 3, group: 2, category: "alkaline-earth", valenceElectrons: 2, electronegativity: 1.31, standardState: "solid", colorName: "Silvery Gray", hexColor: "#94a3b8", description: "Burns with an intense, blinding white flame producing MgO." },
  { atomicNumber: 13, symbol: "Al", name: "Aluminum", atomicMass: 26.982, period: 3, group: 13, category: "post-transition", valenceElectrons: 3, electronegativity: 1.61, standardState: "solid", colorName: "Silvery", hexColor: "#cbd5e1", description: "Lightweight, corrosion-resistant passivated metal." },
  { atomicNumber: 14, symbol: "Si", name: "Silicon", atomicMass: 28.085, period: 3, group: 14, category: "metalloid", valenceElectrons: 4, electronegativity: 1.90, standardState: "solid", colorName: "Dark Metallic Gray", hexColor: "#64748b", description: "Primary semiconductor for electronics, forms silicate minerals." },
  { atomicNumber: 15, symbol: "P", name: "Phosphorus", atomicMass: 30.974, period: 3, group: 15, category: "reactive-nonmetal", valenceElectrons: 5, electronegativity: 2.19, standardState: "solid", colorName: "White/Red", hexColor: "#f87171", description: "Exhibits allotropy; white phosphorus is pyrophoric." },
  { atomicNumber: 16, symbol: "S", name: "Sulfur", atomicMass: 32.06, period: 3, group: 16, category: "reactive-nonmetal", valenceElectrons: 6, electronegativity: 2.58, standardState: "solid", colorName: "Bright Yellow", hexColor: "#facc15", description: "Yellow crystalline solid, burns with a striking blue flame to SO₂." },
  { atomicNumber: 17, symbol: "Cl", name: "Chlorine", atomicMass: 35.45, period: 3, group: 17, category: "halogen", valenceElectrons: 7, electronegativity: 3.16, standardState: "gas", colorName: "Yellow-Green", hexColor: "#bef264", description: "Pungent, dense yellowish-green diatomic gas and potent oxidant." },
  { atomicNumber: 18, symbol: "Ar", name: "Argon", atomicMass: 39.948, period: 3, group: 18, category: "noble-gas", valenceElectrons: 8, electronegativity: 0.0, standardState: "gas", colorName: "Colorless", hexColor: "#e2e8f0", description: "Most abundant noble gas in atmosphere (~0.93%), inert shield gas." },
  // Period 4 (Key Representative & Transition Metals)
  { atomicNumber: 19, symbol: "K", name: "Potassium", atomicMass: 39.098, period: 4, group: 1, category: "alkali-metal", valenceElectrons: 1, electronegativity: 0.82, standardState: "solid", colorName: "Silvery", hexColor: "#cbd5e1", description: "Violently water-reactive metal, lilac flame emission." },
  { atomicNumber: 20, symbol: "Ca", name: "Calcium", atomicMass: 40.078, period: 4, group: 2, category: "alkaline-earth", valenceElectrons: 2, electronegativity: 1.00, standardState: "solid", colorName: "Silvery Dull", hexColor: "#94a3b8", description: "Essential biological structural metal, forms limestone & bones." },
  { atomicNumber: 21, symbol: "Sc", name: "Scandium", atomicMass: 44.956, period: 4, group: 3, category: "transition-metal", valenceElectrons: 3, electronegativity: 1.36, standardState: "solid", colorName: "Silvery White", hexColor: "#cbd5e1", description: "Light transition metal used in aerospace alloys." },
  { atomicNumber: 22, symbol: "Ti", name: "Titanium", atomicMass: 47.867, period: 4, group: 4, category: "transition-metal", valenceElectrons: 4, electronegativity: 1.54, standardState: "solid", colorName: "Silvery Metallic", hexColor: "#94a3b8", description: "Highest strength-to-weight ratio of any pure transition metal." },
  { atomicNumber: 23, symbol: "V", name: "Vanadium", atomicMass: 50.942, period: 4, group: 5, category: "transition-metal", valenceElectrons: 5, electronegativity: 1.63, standardState: "solid", colorName: "Steel Gray", hexColor: "#94a3b8", description: "Famous for colorful oxidation states (+2 purple, +3 green, +4 blue, +5 yellow)." },
  { atomicNumber: 24, symbol: "Cr", name: "Chromium", atomicMass: 51.996, period: 4, group: 6, category: "transition-metal", valenceElectrons: 6, electronegativity: 1.66, standardState: "solid", colorName: "Silver Luster", hexColor: "#e2e8f0", description: "Known for deep colorful compounds (dichromate orange, chromate yellow)." },
  { atomicNumber: 25, symbol: "Mn", name: "Manganese", atomicMass: 54.938, period: 4, group: 7, category: "transition-metal", valenceElectrons: 7, electronegativity: 1.55, standardState: "solid", colorName: "Silvery Gray", hexColor: "#94a3b8", description: "Forms purple permanganate MnO₄⁻ and catalyzes H₂O₂ decomposition." },
  { atomicNumber: 26, symbol: "Fe", name: "Iron", atomicMass: 55.845, period: 4, group: 8, category: "transition-metal", valenceElectrons: 2, electronegativity: 1.83, standardState: "solid", colorName: "Metallic Gray", hexColor: "#64748b", description: "Most common ferromagnetic metal on Earth; forms Fe²⁺ (green) and Fe³⁺ (rust)." },
  { atomicNumber: 27, symbol: "Co", name: "Cobalt", atomicMass: 58.933, period: 4, group: 9, category: "transition-metal", valenceElectrons: 2, electronegativity: 1.88, standardState: "solid", colorName: "Lustrous Blue-Gray", hexColor: "#3b82f6", description: "Cobalt complexes form vivid deep blue pigments." },
  { atomicNumber: 28, symbol: "Ni", name: "Nickel", atomicMass: 58.693, period: 4, group: 10, category: "transition-metal", valenceElectrons: 2, electronegativity: 1.91, standardState: "solid", colorName: "Silvery Golden", hexColor: "#94a3b8", description: "Hard, ductile ferromagnetic metal; Ni²⁺ solutions are emerald green." },
  { atomicNumber: 29, symbol: "Cu", name: "Copper", atomicMass: 63.546, period: 4, group: 11, category: "transition-metal", valenceElectrons: 1, electronegativity: 1.90, standardState: "solid", colorName: "Reddish-Orange", hexColor: "#ea580c", description: "High electrical conductivity; forms striking sky-blue hydrated Cu²⁺ complexes." },
  { atomicNumber: 30, symbol: "Zn", name: "Zinc", atomicMass: 65.38, period: 4, group: 12, category: "transition-metal", valenceElectrons: 2, electronegativity: 1.65, standardState: "solid", colorName: "Bluish-Pale Gray", hexColor: "#94a3b8", description: "Reacts vigorously with mineral acids liberating rapid hydrogen bubbles." },
  { atomicNumber: 31, symbol: "Ga", name: "Gallium", atomicMass: 69.723, period: 4, group: 13, category: "post-transition", valenceElectrons: 3, electronegativity: 1.81, standardState: "solid", colorName: "Silvery", hexColor: "#cbd5e1", description: "Melts in the human hand (m.p. 29.76 °C)." },
  { atomicNumber: 32, symbol: "Ge", name: "Germanium", atomicMass: 72.630, period: 4, group: 14, category: "metalloid", valenceElectrons: 4, electronegativity: 2.01, standardState: "solid", colorName: "Grayish-White", hexColor: "#64748b", description: "Semiconducting metalloid discovered by Clemens Winkler." },
  { atomicNumber: 33, symbol: "As", name: "Arsenic", atomicMass: 74.922, period: 4, group: 15, category: "metalloid", valenceElectrons: 5, electronegativity: 2.18, standardState: "solid", colorName: "Metallic Gray", hexColor: "#78716c", description: "Classic historical poisonous metalloid." },
  { atomicNumber: 34, symbol: "Se", name: "Selenium", atomicMass: 78.971, period: 4, group: 16, category: "reactive-nonmetal", valenceElectrons: 6, electronegativity: 2.55, standardState: "solid", colorName: "Black / Red", hexColor: "#ef4444", description: "Photoconductive nonmetal used in photocells." },
  { atomicNumber: 35, symbol: "Br", name: "Bromine", atomicMass: 79.904, period: 4, group: 17, category: "halogen", valenceElectrons: 7, electronegativity: 2.96, standardState: "liquid", colorName: "Red-Brown Fuming", hexColor: "#991b1b", description: "Only nonmetallic element liquid at room temperature; dense red-brown vapor." },
  { atomicNumber: 36, symbol: "Kr", name: "Krypton", atomicMass: 83.798, period: 4, group: 18, category: "noble-gas", valenceElectrons: 8, electronegativity: 3.00, standardState: "gas", colorName: "Colorless", hexColor: "#f1f5f9", description: "Noble gas with whitish-violet discharge emission." },
  // Period 5 Heavy Elements
  { atomicNumber: 47, symbol: "Ag", name: "Silver", atomicMass: 107.868, period: 5, group: 11, category: "transition-metal", valenceElectrons: 1, electronegativity: 1.93, standardState: "solid", colorName: "Lustrous Silver", hexColor: "#f8fafc", description: "Highest thermal and electrical conductivity of all metals; forms AgCl precipitate." },
  { atomicNumber: 50, symbol: "Sn", name: "Tin", atomicMass: 118.710, period: 5, group: 14, category: "post-transition", valenceElectrons: 4, electronegativity: 1.96, standardState: "solid", colorName: "Silvery-White", hexColor: "#cbd5e1", description: "Malleable post-transition metal; bronze alloy component." },
  { atomicNumber: 53, symbol: "I", name: "Iodine", atomicMass: 126.904, period: 5, group: 17, category: "halogen", valenceElectrons: 7, electronegativity: 2.66, standardState: "solid", colorName: "Deep Purple-Black", hexColor: "#581c87", description: "Sublimes directly into deep violet gas; forms yellow PbI₂ golden rain." },
  { atomicNumber: 56, symbol: "Ba", name: "Barium", atomicMass: 137.327, period: 6, group: 2, category: "alkaline-earth", valenceElectrons: 2, electronegativity: 0.89, standardState: "solid", colorName: "Silvery", hexColor: "#94a3b8", description: "Heavy alkaline earth metal; forms insoluble BaSO₄ white precipitate." },
  { atomicNumber: 79, symbol: "Au", name: "Gold", atomicMass: 196.967, period: 6, group: 11, category: "transition-metal", valenceElectrons: 1, electronegativity: 2.54, standardState: "solid", colorName: "Yellow Gold", hexColor: "#eab308", description: "Extremely noble unreactive metal; dissolves only in aqua regia." },
  { atomicNumber: 80, symbol: "Hg", name: "Mercury", atomicMass: 200.592, period: 6, group: 12, category: "transition-metal", valenceElectrons: 2, electronegativity: 2.00, standardState: "liquid", colorName: "Silvery Mirror", hexColor: "#94a3b8", description: "Only pure metallic element liquid at standard temperature and pressure." },
  { atomicNumber: 82, symbol: "Pb", name: "Lead", atomicMass: 207.2, period: 6, group: 14, category: "post-transition", valenceElectrons: 4, electronegativity: 2.33, standardState: "solid", colorName: "Bluish-Gray", hexColor: "#475569", description: "Dense, malleable heavy metal; Pb²⁺ forms iconic golden yellow PbI₂ crystals." },
  { atomicNumber: 92, symbol: "U", name: "Uranium", atomicMass: 238.029, period: 7, group: 3, category: "actinide", valenceElectrons: 6, electronegativity: 1.38, standardState: "solid", colorName: "Silvery", hexColor: "#64748b", description: "Radioactive actinide metal, primary nuclear fission fuel." }
];

// Helper to fill remaining elements for full 118-element periodic access
const POPULAR_SYMBOLS = new Set(PERIODIC_ELEMENTS.map(e => e.symbol));
const ALL_118_METADATA: { [num: number]: { s: string; n: string; m: number; g: number; p: number; c: any } } = {
  37: { s: "Rb", n: "Rubidium", m: 85.468, g: 1, p: 5, c: "alkali-metal" },
  38: { s: "Sr", n: "Strontium", m: 87.62, g: 2, p: 5, c: "alkaline-earth" },
  39: { s: "Y", n: "Yttrium", m: 88.906, g: 3, p: 5, c: "transition-metal" },
  40: { s: "Zr", n: "Zirconium", m: 91.224, g: 4, p: 5, c: "transition-metal" },
  41: { s: "Nb", n: "Niobium", m: 92.906, g: 5, p: 5, c: "transition-metal" },
  42: { s: "Mo", n: "Molybdenum", m: 95.95, g: 6, p: 5, c: "transition-metal" },
  43: { s: "Tc", n: "Technetium", m: 98, g: 7, p: 5, c: "transition-metal" },
  44: { s: "Ru", n: "Ruthenium", m: 101.07, g: 8, p: 5, c: "transition-metal" },
  45: { s: "Rh", n: "Rhodium", m: 102.906, g: 9, p: 5, c: "transition-metal" },
  46: { s: "Pd", n: "Palladium", m: 106.42, g: 10, p: 5, c: "transition-metal" },
  48: { s: "Cd", n: "Cadmium", m: 112.414, g: 12, p: 5, c: "transition-metal" },
  49: { s: "In", n: "Indium", m: 114.818, g: 13, p: 5, c: "post-transition" },
  51: { s: "Sb", n: "Antimony", m: 121.760, g: 15, p: 5, c: "metalloid" },
  52: { s: "Te", n: "Tellurium", m: 127.60, g: 16, p: 5, c: "metalloid" },
  54: { s: "Xe", n: "Xenon", m: 131.293, g: 18, p: 5, c: "noble-gas" },
  55: { s: "Cs", n: "Cesium", m: 132.905, g: 1, p: 6, c: "alkali-metal" },
  57: { s: "La", n: "Lanthanum", m: 138.905, g: 3, p: 6, c: "lanthanide" },
  58: { s: "Ce", n: "Cerium", m: 140.116, g: 3, p: 6, c: "lanthanide" },
  59: { s: "Pr", n: "Praseodymium", m: 140.908, g: 3, p: 6, c: "lanthanide" },
  60: { s: "Nd", n: "Neodymium", m: 144.242, g: 3, p: 6, c: "lanthanide" },
  61: { s: "Pm", n: "Promethium", m: 145, g: 3, p: 6, c: "lanthanide" },
  62: { s: "Sm", n: "Samarium", m: 150.36, g: 3, p: 6, c: "lanthanide" },
  63: { s: "Eu", n: "Europium", m: 151.964, g: 3, p: 6, c: "lanthanide" },
  64: { s: "Gd", n: "Gadolinium", m: 157.25, g: 3, p: 6, c: "lanthanide" },
  65: { s: "Tb", n: "Terbium", m: 158.925, g: 3, p: 6, c: "lanthanide" },
  66: { s: "Dy", n: "Dysprosium", m: 162.500, g: 3, p: 6, c: "lanthanide" },
  67: { s: "Ho", n: "Holmium", m: 164.930, g: 3, p: 6, c: "lanthanide" },
  68: { s: "Er", n: "Erbium", m: 167.259, g: 3, p: 6, c: "lanthanide" },
  69: { s: "Tm", n: "Thulium", m: 168.934, g: 3, p: 6, c: "lanthanide" },
  70: { s: "Yb", n: "Ytterbium", m: 173.054, g: 3, p: 6, c: "lanthanide" },
  71: { s: "Lu", n: "Lutetium", m: 174.967, g: 3, p: 6, c: "lanthanide" },
  72: { s: "Hf", n: "Hafnium", m: 178.49, g: 4, p: 6, c: "transition-metal" },
  73: { s: "Ta", n: "Tantalum", m: 180.948, g: 5, p: 6, c: "transition-metal" },
  74: { s: "W", n: "Tungsten", m: 183.84, g: 6, p: 6, c: "transition-metal" },
  75: { s: "Re", n: "Rhenium", m: 186.207, g: 7, p: 6, c: "transition-metal" },
  76: { s: "Os", n: "Osmium", m: 190.23, g: 8, p: 6, c: "transition-metal" },
  77: { s: "Ir", n: "Iridium", m: 192.217, g: 9, p: 6, c: "transition-metal" },
  78: { s: "Pt", n: "Platinum", m: 195.084, g: 10, p: 6, c: "transition-metal" },
  81: { s: "Tl", n: "Thallium", m: 204.38, g: 13, p: 6, c: "post-transition" },
  83: { s: "Bi", n: "Bismuth", m: 208.980, g: 15, p: 6, c: "post-transition" },
  84: { s: "Po", n: "Polonium", m: 209, g: 16, p: 6, c: "post-transition" },
  85: { s: "At", n: "Astatine", m: 210, g: 17, p: 6, c: "halogen" },
  86: { s: "Rn", n: "Radon", m: 222, g: 18, p: 6, c: "noble-gas" },
  87: { s: "Fr", n: "Francium", m: 223, g: 1, p: 7, c: "alkali-metal" },
  88: { s: "Ra", n: "Radium", m: 226, g: 2, p: 7, c: "alkaline-earth" },
  89: { s: "Ac", n: "Actinium", m: 227, g: 3, p: 7, c: "actinide" },
  90: { s: "Th", n: "Thorium", m: 232.038, g: 3, p: 7, c: "actinide" },
  91: { s: "Pa", n: "Protactinium", m: 231.036, g: 3, p: 7, c: "actinide" },
  93: { s: "Np", n: "Neptunium", m: 237, g: 3, p: 7, c: "actinide" },
  94: { s: "Pu", n: "Plutonium", m: 244, g: 3, p: 7, c: "actinide" },
  95: { s: "Am", n: "Americium", m: 243, g: 3, p: 7, c: "actinide" },
  96: { s: "Cm", n: "Curium", m: 247, g: 3, p: 7, c: "actinide" },
  97: { s: "Bk", n: "Berkelium", m: 247, g: 3, p: 7, c: "actinide" },
  98: { s: "Cf", n: "Californium", m: 251, g: 3, p: 7, c: "actinide" },
  99: { s: "Es", n: "Einsteinium", m: 252, g: 3, p: 7, c: "actinide" },
  100: { s: "Fm", n: "Fermium", m: 257, g: 3, p: 7, c: "actinide" },
  101: { s: "Md", n: "Mendelevium", m: 258, g: 3, p: 7, c: "actinide" },
  102: { s: "No", n: "Nobelium", m: 259, g: 3, p: 7, c: "actinide" },
  103: { s: "Lr", n: "Lawrencium", m: 266, g: 3, p: 7, c: "actinide" },
  104: { s: "Rf", n: "Rutherfordium", m: 267, g: 4, p: 7, c: "transition-metal" },
  105: { s: "Db", n: "Dubnium", m: 268, g: 5, p: 7, c: "transition-metal" },
  106: { s: "Sg", n: "Seaborgium", m: 269, g: 6, p: 7, c: "transition-metal" },
  107: { s: "Bh", n: "Bohrium", m: 270, g: 7, p: 7, c: "transition-metal" },
  108: { s: "Hs", n: "Hassium", m: 269, g: 8, p: 7, c: "transition-metal" },
  109: { s: "Mt", n: "Meitnerium", m: 278, g: 9, p: 7, c: "transition-metal" },
  110: { s: "Ds", n: "Darmstadtium", m: 281, g: 10, p: 7, c: "transition-metal" },
  111: { s: "Rg", n: "Roentgenium", m: 282, g: 11, p: 7, c: "transition-metal" },
  112: { s: "Cn", n: "Copernicium", m: 285, g: 12, p: 7, c: "transition-metal" },
  113: { s: "Nh", n: "Nihonium", m: 286, g: 13, p: 7, c: "post-transition" },
  114: { s: "Fl", n: "Flerovium", m: 289, g: 14, p: 7, c: "post-transition" },
  115: { s: "Mc", n: "Moscovium", m: 290, g: 15, p: 7, c: "post-transition" },
  116: { s: "Lv", n: "Livermorium", m: 293, g: 16, p: 7, c: "post-transition" },
  117: { s: "Ts", n: "Tennessine", m: 294, g: 17, p: 7, c: "halogen" },
  118: { s: "Og", n: "Oganesson", m: 294, g: 18, p: 7, c: "noble-gas" },
};

Object.entries(ALL_118_METADATA).forEach(([numStr, meta]) => {
  const num = Number(numStr);
  if (!POPULAR_SYMBOLS.has(meta.s)) {
    PERIODIC_ELEMENTS.push({
      atomicNumber: num,
      symbol: meta.s,
      name: meta.n,
      atomicMass: meta.m,
      period: meta.p,
      group: meta.g,
      category: meta.c,
      valenceElectrons: meta.g <= 2 ? meta.g : meta.g >= 13 ? meta.g - 10 : 2,
      electronegativity: 1.5,
      standardState: "solid",
      colorName: "Silvery Metallic",
      hexColor: "#cbd5e1",
      description: `${meta.n} (${meta.s}) element in group ${meta.g}, period ${meta.p}.`
    });
  }
});

// Sort array by atomic number
PERIODIC_ELEMENTS.sort((a, b) => a.atomicNumber - b.atomicNumber);

// Map for quick symbol lookup
export const ELEMENT_BY_SYMBOL = new Map<string, PeriodicElement>();
PERIODIC_ELEMENTS.forEach(el => ELEMENT_BY_SYMBOL.set(el.symbol, el));

// =============================================================================
// 2. CHEMICAL REAGENTS & COMPOUNDS CATALOG
// =============================================================================
export const COMPOUND_REAGENTS: CompoundReagent[] = [
  // Solvents
  {
    id: "solvent-h2o",
    formula: "H2O",
    name: "Deionized Water",
    category: "solvent",
    molarMass: 18.015,
    standardState: "liquid",
    defaultConcentration: 55.5,
    colorName: "Crystal Clear",
    hexColor: "#f0f9ff",
    density: 1.0,
    pH: 7.0,
    hazards: ["Safe"],
    description: "Universal polar solvent for chemical reactions."
  },
  {
    id: "solvent-ethanol",
    formula: "C2H5OH",
    name: "Ethanol (99%)",
    category: "solvent",
    molarMass: 46.07,
    standardState: "liquid",
    defaultConcentration: 17.1,
    colorName: "Colorless",
    hexColor: "#f8fafc",
    density: 0.789,
    pH: 7.3,
    hazards: ["Flammable"],
    description: "Volatile organic solvent."
  },
  // Acids
  {
    id: "acid-hcl",
    formula: "HCl",
    name: "Hydrochloric Acid",
    category: "acid",
    molarMass: 36.46,
    standardState: "aqueous",
    defaultConcentration: 2.0,
    colorName: "Clear Aqueous",
    hexColor: "#f1f5f9",
    density: 1.18,
    pH: 0.3,
    hazards: ["Corrosive", "Pungent Fumes"],
    description: "Strong monoprotic mineral acid, fully dissociates in water."
  },
  {
    id: "acid-h2so4",
    formula: "H2SO4",
    name: "Sulfuric Acid",
    category: "acid",
    molarMass: 98.079,
    standardState: "aqueous",
    defaultConcentration: 3.0,
    colorName: "Dense Clear Liquid",
    hexColor: "#e2e8f0",
    density: 1.84,
    pH: 0.1,
    hazards: ["Severely Corrosive", "Exothermic Dissolution"],
    description: "Strong diprotic dehydrating acid."
  },
  {
    id: "acid-hno3",
    formula: "HNO3",
    name: "Nitric Acid",
    category: "acid",
    molarMass: 63.01,
    standardState: "aqueous",
    defaultConcentration: 2.0,
    colorName: "Clear to Pale Yellow",
    hexColor: "#fef08a",
    density: 1.42,
    pH: 0.2,
    hazards: ["Strong Oxidizer", "Corrosive"],
    description: "Potent oxidizing mineral acid."
  },
  {
    id: "acid-ch3cooh",
    formula: "CH3COOH",
    name: "Acetic Acid (Vinegar)",
    category: "acid",
    molarMass: 60.052,
    standardState: "aqueous",
    defaultConcentration: 1.0,
    colorName: "Clear",
    hexColor: "#f8fafc",
    density: 1.05,
    pH: 2.4,
    hazards: ["Irritant"],
    description: "Weak organic acid, reacts with bicarbonates releasing CO₂."
  },
  // Bases
  {
    id: "base-naoh",
    formula: "NaOH",
    name: "Sodium Hydroxide",
    category: "base",
    molarMass: 39.997,
    standardState: "aqueous",
    defaultConcentration: 2.0,
    colorName: "Clear Slippery",
    hexColor: "#f8fafc",
    density: 1.08,
    pH: 13.8,
    hazards: ["Caustic", "Corrosive to Skin"],
    description: "Strong alkali base, produces exothermic neutralizations."
  },
  {
    id: "base-koh",
    formula: "KOH",
    name: "Potassium Hydroxide",
    category: "base",
    molarMass: 56.105,
    standardState: "aqueous",
    defaultConcentration: 1.0,
    colorName: "Clear",
    hexColor: "#f8fafc",
    density: 1.09,
    pH: 14.0,
    hazards: ["Caustic"],
    description: "Strong base with high solubility."
  },
  {
    id: "base-nh3",
    formula: "NH4OH",
    name: "Ammonium Hydroxide",
    category: "base",
    molarMass: 35.04,
    standardState: "aqueous",
    defaultConcentration: 1.0,
    colorName: "Clear Fuming",
    hexColor: "#f8fafc",
    density: 0.91,
    pH: 11.6,
    hazards: ["Pungent", "Irritant"],
    description: "Weak base forming soluble complex ions with copper."
  },
  // Active Salts & Reagents
  {
    id: "salt-nacl",
    formula: "NaCl",
    name: "Sodium Chloride",
    category: "salt",
    molarMass: 58.44,
    standardState: "solid",
    colorName: "White Crystals",
    hexColor: "#ffffff",
    density: 2.16,
    pH: 7.0,
    hazards: ["Safe"],
    description: "Table salt; standard electrolyte."
  },
  {
    id: "salt-agno3",
    formula: "AgNO3",
    name: "Silver Nitrate",
    category: "salt",
    molarMass: 169.87,
    standardState: "aqueous",
    defaultConcentration: 0.5,
    colorName: "Clear (Stains Skin Brown)",
    hexColor: "#f8fafc",
    density: 4.35,
    pH: 6.0,
    hazards: ["Oxidizer", "Light Sensitive", "Staining"],
    description: "Precipitates curdy white AgCl with chloride ions."
  },
  {
    id: "salt-ki",
    formula: "KI",
    name: "Potassium Iodide",
    category: "salt",
    molarMass: 166.00,
    standardState: "aqueous",
    defaultConcentration: 0.5,
    colorName: "Clear",
    hexColor: "#f8fafc",
    density: 3.12,
    pH: 7.0,
    hazards: ["Mild Irritant"],
    description: "Reacts with lead nitrate to form golden rain (PbI₂)."
  },
  {
    id: "salt-pbno3",
    formula: "Pb(NO3)2",
    name: "Lead(II) Nitrate",
    category: "salt",
    molarMass: 331.2,
    standardState: "aqueous",
    defaultConcentration: 0.5,
    colorName: "Clear",
    hexColor: "#f8fafc",
    density: 4.53,
    pH: 4.5,
    hazards: ["Toxic", "Heavy Metal"],
    description: "Forms brilliant yellow PbI₂ precipitate with iodide."
  },
  {
    id: "salt-cuso4",
    formula: "CuSO4",
    name: "Copper(II) Sulfate",
    category: "salt",
    molarMass: 159.609,
    standardState: "aqueous",
    defaultConcentration: 1.0,
    colorName: "Vivid Sky Blue",
    hexColor: "#2563eb",
    density: 2.28,
    pH: 4.0,
    hazards: ["Harmful if Swallowed", "Aquatic Toxicity"],
    description: "Deep azure blue solution; single displacement with iron or zinc."
  },
  {
    id: "salt-fecl3",
    formula: "FeCl3",
    name: "Iron(III) Chloride",
    category: "salt",
    molarMass: 162.2,
    standardState: "aqueous",
    defaultConcentration: 0.5,
    colorName: "Orange-Brown",
    hexColor: "#d97706",
    density: 2.9,
    pH: 2.0,
    hazards: ["Corrosive", "Staining"],
    description: "Forms rust-brown gelatinous Fe(OH)₃ precipitate with NaOH."
  },
  {
    id: "salt-bacl2",
    formula: "BaCl2",
    name: "Barium Chloride",
    category: "salt",
    molarMass: 208.23,
    standardState: "aqueous",
    defaultConcentration: 0.5,
    colorName: "Clear",
    hexColor: "#f8fafc",
    density: 3.86,
    pH: 6.5,
    hazards: ["Toxic if Ingested"],
    description: "Qualitative sulfate detector, yields insoluble BaSO₄."
  },
  {
    id: "salt-na2so4",
    formula: "Na2SO4",
    name: "Sodium Sulfate",
    category: "salt",
    molarMass: 142.04,
    standardState: "aqueous",
    defaultConcentration: 0.5,
    colorName: "Clear",
    hexColor: "#f8fafc",
    density: 2.66,
    pH: 7.0,
    hazards: ["Safe"],
    description: "Soluble neutral sulfate."
  },
  {
    id: "salt-kmno4",
    formula: "KMnO4",
    name: "Potassium Permanganate",
    category: "salt",
    molarMass: 158.034,
    standardState: "aqueous",
    defaultConcentration: 0.1,
    colorName: "Deep Purple / Violet",
    hexColor: "#7e22ce",
    density: 2.70,
    pH: 7.2,
    hazards: ["Potent Oxidizer", "Staining"],
    description: "Iconic intense violet redox indicator."
  },
  {
    id: "salt-nahco3",
    formula: "NaHCO3",
    name: "Sodium Bicarbonate",
    category: "salt",
    molarMass: 84.007,
    standardState: "solid",
    colorName: "White Powder",
    hexColor: "#ffffff",
    density: 2.20,
    pH: 8.3,
    hazards: ["Safe"],
    description: "Baking soda; reacts violently with acid producing CO₂ fizz."
  },
  {
    id: "salt-caco3",
    formula: "CaCO3",
    name: "Calcium Carbonate",
    category: "salt",
    molarMass: 100.086,
    standardState: "solid",
    colorName: "White Chalk Powder",
    hexColor: "#f1f5f9",
    density: 2.71,
    pH: 9.0,
    hazards: ["Safe"],
    description: "Marble chips/chalk; effervesces in HCl liberating CO₂."
  },
  // Active Metals & Solids
  {
    id: "metal-na",
    formula: "Na",
    name: "Sodium Metal",
    category: "metal",
    molarMass: 22.99,
    standardState: "solid",
    colorName: "Silvery Metallic",
    hexColor: "#cbd5e1",
    density: 0.97,
    hazards: ["Flammable Solid", "Water-Reactive"],
    description: "Vigorously skitters on water, ignites with yellow flame."
  },
  {
    id: "metal-mg",
    formula: "Mg",
    name: "Magnesium Ribbon",
    category: "metal",
    molarMass: 24.305,
    standardState: "solid",
    colorName: "Silvery Ribbon",
    hexColor: "#94a3b8",
    density: 1.74,
    hazards: ["Flammable Solid", "Blinding Light"],
    description: "Burns with blinding white flare or reacts with HCl."
  },
  {
    id: "metal-zn",
    formula: "Zn",
    name: "Zinc Granules",
    category: "metal",
    molarMass: 65.38,
    standardState: "solid",
    colorName: "Gray Granules",
    hexColor: "#64748b",
    density: 7.14,
    hazards: ["Mild"],
    description: "Generates continuous stream of H₂ gas when added to acid."
  },
  {
    id: "metal-fe",
    formula: "Fe",
    name: "Iron Filings",
    category: "metal",
    molarMass: 55.845,
    standardState: "solid",
    colorName: "Dark Gray Filings",
    hexColor: "#475569",
    density: 7.87,
    hazards: ["Safe"],
    description: "Displaces copper from CuSO₄, turning blue solution green."
  },
  {
    id: "metal-cu",
    formula: "Cu",
    name: "Copper Turnings",
    category: "metal",
    molarMass: 63.546,
    standardState: "solid",
    colorName: "Reddish Wire",
    hexColor: "#ea580c",
    density: 8.96,
    hazards: ["Safe"],
    description: "Reduces AgNO₃ into needle-like crystalline silver."
  },
  {
    id: "nonmetal-s",
    formula: "S",
    name: "Sulfur Powder",
    category: "nonmetal",
    molarMass: 32.06,
    standardState: "solid",
    colorName: "Canary Yellow",
    hexColor: "#facc15",
    density: 2.07,
    hazards: ["Irritant"],
    description: "Heats with iron powder to synthesize iron sulfide FeS."
  },
  {
    id: "reagent-h2o2",
    formula: "H2O2",
    name: "Hydrogen Peroxide (30%)",
    category: "oxide",
    molarMass: 34.014,
    standardState: "liquid",
    defaultConcentration: 9.8,
    colorName: "Clear",
    hexColor: "#f0f9ff",
    density: 1.11,
    pH: 4.5,
    hazards: ["Strong Oxidizer", "Bleaching"],
    description: "Decomposes into O₂ and H₂O with catalysts (Elephant Toothpaste)."
  }
];

export const REAGENT_BY_ID = new Map<string, CompoundReagent>();
COMPOUND_REAGENTS.forEach(r => REAGENT_BY_ID.set(r.id, r));
export const REAGENT_BY_FORMULA = new Map<string, CompoundReagent>();
COMPOUND_REAGENTS.forEach(r => REAGENT_BY_FORMULA.set(r.formula, r));

// =============================================================================
// 3. STUDENT EXPERIMENT PRESETS (1-Click Guided Discovery)
// =============================================================================
export interface ExperimentPreset {
  id: string;
  title: string;
  category: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  description: string;
  expectedEquation: string;
  reagents: { formula: string; amount: number; unit: "g" | "mL"; concentration?: number }[];
  heatRequired?: boolean;
  learningOutcome: string;
}

export const EXPERIMENT_PRESETS: ExperimentPreset[] = [
  {
    id: "preset-golden-rain",
    title: "Golden Rain (Lead Iodide Precipitation)",
    category: "Precipitation",
    difficulty: "intermediate",
    description: "Mix clear Lead(II) Nitrate and Potassium Iodide solutions to produce dazzling golden-yellow hexagonal crystal flakes.",
    expectedEquation: "Pb(NO₃)₂ (aq) + 2 KI (aq) → PbI₂ (s) ↓ + 2 KNO₃ (aq)",
    reagents: [
      { formula: "H2O", amount: 150, unit: "mL" },
      { formula: "Pb(NO3)2", amount: 25, unit: "mL", concentration: 0.5 },
      { formula: "KI", amount: 25, unit: "mL", concentration: 0.5 },
    ],
    learningOutcome: "Demonstrates selective ionic precipitation and crystallographic morphology of heavy metal halides."
  },
  {
    id: "preset-sodium-water",
    title: "Alkali Metal in Water (Sodium Blast)",
    category: "Vigorous Redox",
    difficulty: "advanced",
    description: "Drop elemental sodium metal into water. Observe violent skating, melting into a silver sphere, rapid hydrogen evolution, and yellow flame.",
    expectedEquation: "2 Na (s) + 2 H₂O (l) → 2 NaOH (aq) + H₂ (g) ↑ + ΔH",
    reagents: [
      { formula: "H2O", amount: 200, unit: "mL" },
      { formula: "Na", amount: 2.5, unit: "g" },
    ],
    learningOutcome: "Exhibits extreme alkali metal reactivity, hydrogen gas liberation, and high exothermic heat generation."
  },
  {
    id: "preset-neutralization",
    title: "Strong Acid - Strong Base Neutralization",
    category: "Neutralization",
    difficulty: "beginner",
    description: "Combine hydrochloric acid (pH 0.3) with sodium hydroxide (pH 13.8) and watch the beaker warm as temperature spikes and pH hits 7.0.",
    expectedEquation: "HCl (aq) + NaOH (aq) → NaCl (aq) + H₂O (l) + 57.3 kJ/mol",
    reagents: [
      { formula: "HCl", amount: 50, unit: "mL", concentration: 2.0 },
      { formula: "NaOH", amount: 50, unit: "mL", concentration: 2.0 },
    ],
    learningOutcome: "Quantifies standard enthalpy of neutralization and proton transfer kinetics."
  },
  {
    id: "preset-zinc-acid",
    title: "Hydrogen Gas Effervescence (Zinc in Acid)",
    category: "Single Replacement",
    difficulty: "beginner",
    description: "Add granular zinc to hydrochloric acid. Watch vigorous fizzing, bubbling hydrogen gas streams, and zinc dissolution.",
    expectedEquation: "Zn (s) + 2 HCl (aq) → ZnCl₂ (aq) + H₂ (g) ↑",
    reagents: [
      { formula: "HCl", amount: 100, unit: "mL", concentration: 2.0 },
      { formula: "Zn", amount: 6.5, unit: "g" },
    ],
    learningOutcome: "Proves electrochemical activity series: zinc is more active than hydrogen and oxidizes spontaneously."
  },
  {
    id: "preset-iron-copper",
    title: "Iron Displacing Copper Sulfate",
    category: "Single Replacement",
    difficulty: "intermediate",
    description: "Drop dark gray iron filings into vivid azure blue copper sulfate. The solution turns pale green while reddish metallic copper plates out.",
    expectedEquation: "Fe (s) + CuSO₄ (aq) → FeSO₄ (aq) + Cu (s) ↓",
    reagents: [
      { formula: "CuSO4", amount: 100, unit: "mL", concentration: 1.0 },
      { formula: "Fe", amount: 5.6, unit: "g" },
    ],
    learningOutcome: "Validates standard reduction potentials (Fe²⁺/Fe = -0.44 V vs Cu²⁺/Cu = +0.34 V)."
  },
  {
    id: "preset-silver-chloride",
    title: "Curdy Silver Chloride Precipitation",
    category: "Precipitation",
    difficulty: "beginner",
    description: "Mix silver nitrate with sodium chloride to yield an immediate dense curdy white silver chloride precipitate.",
    expectedEquation: "AgNO₃ (aq) + NaCl (aq) → AgCl (s) ↓ + NaNO₃ (aq)",
    reagents: [
      { formula: "H2O", amount: 100, unit: "mL" },
      { formula: "AgNO3", amount: 20, unit: "mL", concentration: 0.5 },
      { formula: "NaCl", amount: 2.0, unit: "g" },
    ],
    learningOutcome: "Illustrates low solubility product (Ksp = 1.77 × 10⁻¹⁰) of silver halides."
  },
  {
    id: "preset-magnesium-burn",
    title: "Synthesis of Magnesium Oxide",
    category: "Synthesis",
    difficulty: "intermediate",
    description: "Heat magnesium ribbon in air with the Bunsen burner. Initiates a blinding white light reaction forming magnesium oxide ash.",
    expectedEquation: "2 Mg (s) + O₂ (g) → 2 MgO (s) + 1204 kJ/mol",
    reagents: [
      { formula: "Mg", amount: 4.0, unit: "g" },
    ],
    heatRequired: true,
    learningOutcome: "Demonstrates activation energy threshold and high exothermic ionic lattice formation."
  },
  {
    id: "preset-elephant-toothpaste",
    title: "Catalyzed Peroxide Decomposition (Elephant Toothpaste)",
    category: "Decomposition",
    difficulty: "advanced",
    description: "Catalyze concentrated hydrogen peroxide with potassium iodide. Oxygen gas rapidly expands into steam and foam.",
    expectedEquation: "2 H₂O₂ (aq) —[KI catalyst]→ 2 H₂O (l) + O₂ (g) ↑ + ΔH",
    reagents: [
      { formula: "H2O2", amount: 80, unit: "mL", concentration: 9.8 },
      { formula: "KI", amount: 5.0, unit: "g" },
    ],
    learningOutcome: "Explores heterogeneous/homogeneous catalysis lowering activation energy without being consumed."
  }
];

