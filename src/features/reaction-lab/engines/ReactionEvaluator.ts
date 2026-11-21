import { VesselSubstance, ReactionEvaluation, PrecipitateInfo, GasEvolvedInfo } from "../types";
import { ELEMENT_BY_SYMBOL, REAGENT_BY_FORMULA } from "../data/chemistryDatabase";

/**
 * Universal Chemical Reaction & Stoichiometry Engine
 * Evaluates chemical reactions, stoichiometry, thermodynamics, precipitates, and gas evolution.
 */
export class ReactionEvaluator {
  /**
   * Evaluates the current contents of the reaction vessel.
   * @param substances Current contents of the vessel
   * @param temperatureC Current temperature of the vessel
   * @param hasHeatSource Whether Bunsen burner flame is actively heating the vessel
   */
  public static evaluate(
    substances: VesselSubstance[],
    temperatureC: number = 25,
    hasHeatSource: boolean = false
  ): ReactionEvaluation {
    if (substances.length === 0) {
      return this.noReactionResult();
    }

    const formulas = new Set(substances.map((s) => s.formula));

    // 1. SPECIFIC HIGH-FIDELITY CHEMICAL SYSTEM RULES
    // -------------------------------------------------------------------------

    // A. Alkali Metal in Water (e.g. Na + H2O)
    if (formulas.has("Na") && formulas.has("H2O")) {
      const na = substances.find((s) => s.formula === "Na")!;
      const h2o = substances.find((s) => s.formula === "H2O")!;
      
      const molesNa = na.moles;
      const molesH2O = h2o.moles;
      const limitingMoles = Math.min(molesNa, molesH2O);

      const deltaH = -282 * limitingMoles; // kJ
      const h2VolLiters = (limitingMoles / 2) * 24.45; // RT/P at 298K
      const heatFactor = Math.min(limitingMoles * 25, 80);

      return {
        occurred: true,
        reactionType: "vigorous",
        name: "Alkali Metal Redox with Water",
        equation: "2 Na (s) + 2 H₂O (l) → 2 NaOH (aq) + H₂ (g) ↑ + ΔH",
        deltaH_kJ: deltaH,
        tempChangeC: heatFactor,
        finalColor: "#f8fafc",
        precipitate: null,
        gasEvolved: {
          formula: "H2",
          name: "Hydrogen Gas",
          volumeLiters: h2VolLiters,
          bubblesRate: 0.95,
        },
        smokeIntensity: 0.8,
        flameIntensity: 0.85,
        soundCue: "fizz",
        description:
          "Elemental sodium skates frantically across the water surface, melting into a spherical droplet, liberating hydrogen gas with brilliant yellow flashes.",
        safetyNote: "Extremely exothermic; hazard of hydrogen ignition.",
        products: [
          { formula: "NaOH", name: "Sodium Hydroxide", amount: limitingMoles * 39.997, unit: "g", state: "aqueous", hexColor: "#f8fafc" },
          { formula: "H2", name: "Hydrogen Gas", amount: h2VolLiters, unit: "L", state: "gas", hexColor: "#e2e8f0" }
        ],
        consumedSubstanceIds: [na.id]
      };
    }

    // B. Lead(II) Nitrate + Potassium Iodide (Golden Rain)
    if (formulas.has("Pb(NO3)2") && formulas.has("KI")) {
      const pb = substances.find((s) => s.formula === "Pb(NO3)2")!;
      const ki = substances.find((s) => s.formula === "KI")!;
      
      const molesPb = pb.moles;
      const molesKI = ki.moles;
      const limitingMols = Math.min(molesPb, molesKI / 2);
      const pbI2Grams = limitingMols * 461.0;

      return {
        occurred: true,
        reactionType: "precipitation",
        name: "Lead(II) Iodide Precipitation (Golden Rain)",
        equation: "Pb(NO₃)₂ (aq) + 2 KI (aq) → PbI₂ (s) ↓ + 2 KNO₃ (aq)",
        deltaH_kJ: -62.3 * limitingMols,
        tempChangeC: 0.5,
        finalColor: "#fef08a",
        precipitate: {
          formula: "PbI2",
          name: "Lead(II) Iodide",
          colorName: "Golden Yellow",
          hexColor: "#eab308",
          massGrams: Number(pbI2Grams.toFixed(2)),
        },
        gasEvolved: null,
        smokeIntensity: 0,
        flameIntensity: 0,
        soundCue: "splash",
        description:
          "Instantaneous double displacement yields dazzling, insoluble hexagonal golden-yellow PbI₂ crystal flakes that settle through the solution.",
        safetyNote: "Lead salts are toxic; handle with barrier gloves.",
        products: [
          { formula: "PbI2", name: "Lead(II) Iodide (s)", amount: pbI2Grams, unit: "g", state: "solid", hexColor: "#eab308" },
          { formula: "KNO3", name: "Potassium Nitrate (aq)", amount: limitingMols * 2 * 101.1, unit: "g", state: "aqueous", hexColor: "#f8fafc" }
        ],
        consumedSubstanceIds: [pb.id, ki.id]
      };
    }

    // C. Strong Acid + Strong Base Neutralization (HCl + NaOH)
    if (formulas.has("HCl") && formulas.has("NaOH")) {
      const hcl = substances.find((s) => s.formula === "HCl")!;
      const naoh = substances.find((s) => s.formula === "NaOH")!;

      const molesAcid = hcl.moles;
      const molesBase = naoh.moles;
      const reactedMoles = Math.min(molesAcid, molesBase);

      const deltaH = -57.3 * reactedMoles; // kJ
      const tempRise = (reactedMoles * 57300) / (200 * 4.184); // Delta T = q / (m * cp)

      return {
        occurred: true,
        reactionType: "neutralization",
        name: "Acid-Base Neutralization",
        equation: "HCl (aq) + NaOH (aq) → NaCl (aq) + H₂O (l) + 57.3 kJ/mol",
        deltaH_kJ: deltaH,
        tempChangeC: Number(tempRise.toFixed(1)),
        finalColor: "#f8fafc",
        precipitate: null,
        gasEvolved: null,
        smokeIntensity: tempRise > 15 ? 0.2 : 0,
        flameIntensity: 0,
        soundCue: "hiss",
        description:
          "Hydronium and hydroxide ions neutralize instantaneously into water molecules and table salt, releasing heat.",
        safetyNote: "Exothermic neutralization; can produce thermal shock in thin glassware.",
        products: [
          { formula: "NaCl", name: "Sodium Chloride", amount: reactedMoles * 58.44, unit: "g", state: "aqueous", hexColor: "#ffffff" },
          { formula: "H2O", name: "Water", amount: reactedMoles * 18.015, unit: "mL", state: "liquid", hexColor: "#f0f9ff" }
        ],
        consumedSubstanceIds: [hcl.id, naoh.id]
      };
    }

    // D. Metal in Acid (Zn + HCl)
    if (formulas.has("Zn") && formulas.has("HCl")) {
      const zn = substances.find((s) => s.formula === "Zn")!;
      const hcl = substances.find((s) => s.formula === "HCl")!;

      const molesZn = zn.moles;
      const molesAcid = hcl.moles;
      const limitingMoles = Math.min(molesZn, molesAcid / 2);
      const h2Liters = limitingMoles * 24.45;

      return {
        occurred: true,
        reactionType: "single_replacement",
        name: "Single Replacement Effervescence (Zn + HCl)",
        equation: "Zn (s) + 2 HCl (aq) → ZnCl₂ (aq) + H₂ (g) ↑",
        deltaH_kJ: -153.9 * limitingMoles,
        tempChangeC: Math.min(limitingMoles * 12, 35),
        finalColor: "#f1f5f9",
        precipitate: null,
        gasEvolved: {
          formula: "H2",
          name: "Hydrogen Gas",
          volumeLiters: Number(h2Liters.toFixed(2)),
          bubblesRate: 0.8,
        },
        smokeIntensity: 0.1,
        flameIntensity: 0,
        soundCue: "fizz",
        description:
          "Zinc metal rapidly oxidizes in hydrochloric acid, producing effervescent streams of bubbling hydrogen gas and soluble zinc chloride.",
        safetyNote: "Liberates flammable hydrogen gas.",
        products: [
          { formula: "ZnCl2", name: "Zinc Chloride", amount: limitingMoles * 136.3, unit: "g", state: "aqueous", hexColor: "#f8fafc" },
          { formula: "H2", name: "Hydrogen Gas", amount: h2Liters, unit: "L", state: "gas", hexColor: "#e2e8f0" }
        ],
        consumedSubstanceIds: [zn.id]
      };
    }

    // E. Iron Filings in Copper(II) Sulfate (Fe + CuSO4)
    if (formulas.has("Fe") && formulas.has("CuSO4")) {
      const fe = substances.find((s) => s.formula === "Fe")!;
      const cuso4 = substances.find((s) => s.formula === "CuSO4")!;

      const limitingMoles = Math.min(fe.moles, cuso4.moles);
      const cuGrams = limitingMoles * 63.546;

      return {
        occurred: true,
        reactionType: "single_replacement",
        name: "Iron Displacement of Copper",
        equation: "Fe (s) + CuSO₄ (aq) → FeSO₄ (aq) + Cu (s) ↓",
        deltaH_kJ: -152.0 * limitingMoles,
        tempChangeC: 4.5,
        finalColor: "#86efac", // Pale green FeSO4
        precipitate: {
          formula: "Cu",
          name: "Copper Metal (Precipitated)",
          colorName: "Reddish Brown",
          hexColor: "#ea580c",
          massGrams: Number(cuGrams.toFixed(2)),
        },
        gasEvolved: null,
        smokeIntensity: 0,
        flameIntensity: 0,
        soundCue: "clink",
        description:
          "Iron replaces copper ions according to the electrochemical activity series. The vibrant blue solution shifts to pale green FeSO₄ as metallic copper plates out.",
        safetyNote: "Low hazard; handle with standard lab safety PPE.",
        products: [
          { formula: "FeSO4", name: "Iron(II) Sulfate (aq)", amount: limitingMoles * 151.9, unit: "g", state: "aqueous", hexColor: "#86efac" },
          { formula: "Cu", name: "Copper Metal", amount: cuGrams, unit: "g", state: "solid", hexColor: "#ea580c" }
        ],
        consumedSubstanceIds: [fe.id, cuso4.id]
      };
    }

    // F. Silver Nitrate + Sodium Chloride (AgNO3 + NaCl)
    if (formulas.has("AgNO3") && (formulas.has("NaCl") || formulas.has("HCl"))) {
      const ag = substances.find((s) => s.formula === "AgNO3")!;
      const cl = substances.find((s) => s.formula === "NaCl" || s.formula === "HCl")!;

      const limitingMoles = Math.min(ag.moles, cl.moles);
      const agClGrams = limitingMoles * 143.32;

      return {
        occurred: true,
        reactionType: "precipitation",
        name: "Silver Chloride Precipitation",
        equation: "AgNO₃ (aq) + NaCl (aq) → AgCl (s) ↓ + NaNO₃ (aq)",
        deltaH_kJ: -65.5 * limitingMoles,
        tempChangeC: 0.8,
        finalColor: "#ffffff",
        precipitate: {
          formula: "AgCl",
          name: "Silver Chloride",
          colorName: "Curdy White",
          hexColor: "#ffffff",
          massGrams: Number(agClGrams.toFixed(2)),
        },
        gasEvolved: null,
        smokeIntensity: 0,
        flameIntensity: 0,
        soundCue: "splash",
        description:
          "Silver cations and chloride anions combine into insoluble curdy white silver chloride precipitate (Ksp = 1.77 × 10⁻¹⁰).",
        safetyNote: "Silver nitrate stains skin and clothing upon light exposure.",
        products: [
          { formula: "AgCl", name: "Silver Chloride (s)", amount: agClGrams, unit: "g", state: "solid", hexColor: "#ffffff" },
          { formula: "NaNO3", name: "Sodium Nitrate (aq)", amount: limitingMoles * 85.0, unit: "g", state: "aqueous", hexColor: "#f8fafc" }
        ],
        consumedSubstanceIds: [ag.id, cl.id]
      };
    }

    // G. Carbonate + Acid Effervescence (NaHCO3 + HCl / CH3COOH, or CaCO3 + HCl)
    if ((formulas.has("NaHCO3") || formulas.has("CaCO3")) && (formulas.has("HCl") || formulas.has("CH3COOH") || formulas.has("H2SO4"))) {
      const carbonate = substances.find((s) => s.formula === "NaHCO3" || s.formula === "CaCO3")!;
      const acid = substances.find((s) => s.formula === "HCl" || s.formula === "CH3COOH" || s.formula === "H2SO4")!;

      const limitingMoles = Math.min(carbonate.moles, acid.moles);
      const co2Liters = limitingMoles * 24.45;

      return {
        occurred: true,
        reactionType: "double_replacement",
        name: "Carbonate Acid Neutralization & CO₂ Gas",
        equation: "NaHCO₃ (s) + HCl (aq) → NaCl (aq) + H₂O (l) + CO₂ (g) ↑",
        deltaH_kJ: 12.0 * limitingMoles, // slightly endothermic
        tempChangeC: -1.5,
        finalColor: "#f8fafc",
        precipitate: null,
        gasEvolved: {
          formula: "CO2",
          name: "Carbon Dioxide Gas",
          volumeLiters: Number(co2Liters.toFixed(2)),
          bubblesRate: 0.9,
        },
        smokeIntensity: 0.1,
        flameIntensity: 0,
        soundCue: "fizz",
        description:
          "Carbonate reacts with hydronium ions forming unstable carbonic acid H₂CO₃ which rapidly decomposes into bubbling carbon dioxide gas and water.",
        safetyNote: "Rapid gas expansion; ensure vessel is unsealed.",
        products: [
          { formula: "CO2", name: "Carbon Dioxide Gas", amount: co2Liters, unit: "L", state: "gas", hexColor: "#e2e8f0" },
          { formula: "NaCl", name: "Sodium Salt Solution", amount: limitingMoles * 58.44, unit: "g", state: "aqueous", hexColor: "#ffffff" }
        ],
        consumedSubstanceIds: [carbonate.id]
      };
    }

    // H. Catalyzed Peroxide Decomposition (H2O2 + KI) - Elephant Toothpaste
    if (formulas.has("H2O2") && formulas.has("KI")) {
      const h2o2 = substances.find((s) => s.formula === "H2O2")!;
      const ki = substances.find((s) => s.formula === "KI")!;

      const o2Liters = (h2o2.moles / 2) * 24.45;

      return {
        occurred: true,
        reactionType: "decomposition",
        name: "Catalyzed Hydrogen Peroxide Decomposition",
        equation: "2 H₂O₂ (aq) —[KI catalyst]→ 2 H₂O (l) + O₂ (g) ↑ + 196 kJ",
        deltaH_kJ: -98.2 * h2o2.moles,
        tempChangeC: 45.0,
        finalColor: "#fef08a",
        precipitate: null,
        gasEvolved: {
          formula: "O2",
          name: "Oxygen Gas",
          volumeLiters: Number(o2Liters.toFixed(2)),
          bubblesRate: 1.0,
        },
        smokeIntensity: 0.6,
        flameIntensity: 0,
        soundCue: "hiss",
        description:
          "Iodide ions catalyze rapid disproportionation of hydrogen peroxide into steam and bubbling oxygen gas with intense exothermic heat.",
        safetyNote: "High thermal energy and rapid oxygen evolution.",
        products: [
          { formula: "O2", name: "Oxygen Gas", amount: o2Liters, unit: "L", state: "gas", hexColor: "#93c5fd" },
          { formula: "H2O", name: "Water (Steam)", amount: h2o2.moles * 18.0, unit: "mL", state: "liquid", hexColor: "#f0f9ff" }
        ],
        consumedSubstanceIds: [h2o2.id]
      };
    }

    // I. Magnesium Combustion with Heat (Mg + O2 in air)
    if (formulas.has("Mg") && hasHeatSource && temperatureC > 300) {
      const mg = substances.find((s) => s.formula === "Mg")!;
      const mgOGrams = mg.moles * 40.304;

      return {
        occurred: true,
        reactionType: "synthesis",
        name: "Magnesium Combustion (Synthesis)",
        equation: "2 Mg (s) + O₂ (g) → 2 MgO (s) + 1204 kJ/mol",
        deltaH_kJ: -602 * mg.moles,
        tempChangeC: 150.0,
        finalColor: "#f8fafc",
        precipitate: {
          formula: "MgO",
          name: "Magnesium Oxide Ash",
          colorName: "White Ash",
          hexColor: "#f1f5f9",
          massGrams: Number(mgOGrams.toFixed(2)),
        },
        gasEvolved: null,
        smokeIntensity: 0.9,
        flameIntensity: 1.0,
        soundCue: "boom",
        description:
          "Magnesium ribbon ignites with blinding white incandescence, reacting violently with atmospheric oxygen to form fine white magnesium oxide powder.",
        safetyNote: "Extreme ultraviolet and white light emission. Do not look directly into flame.",
        products: [
          { formula: "MgO", name: "Magnesium Oxide (s)", amount: mgOGrams, unit: "g", state: "solid", hexColor: "#f1f5f9" }
        ],
        consumedSubstanceIds: [mg.id]
      };
    }

    // J. Iron + Sulfur Synthesis with Heat (Fe + S)
    if (formulas.has("Fe") && formulas.has("S") && hasHeatSource && temperatureC > 200) {
      const fe = substances.find((s) => s.formula === "Fe")!;
      const s = substances.find((s) => s.formula === "S")!;

      const limitingMoles = Math.min(fe.moles, s.moles);
      const feSGrams = limitingMoles * 87.91;

      return {
        occurred: true,
        reactionType: "synthesis",
        name: "Synthesis of Iron(II) Sulfide",
        equation: "Fe (s) + S (s) —[Δ]→ FeS (s) + 100 kJ/mol",
        deltaH_kJ: -100 * limitingMoles,
        tempChangeC: 35.0,
        finalColor: "#334155",
        precipitate: {
          formula: "FeS",
          name: "Iron(II) Sulfide",
          colorName: "Dark Gray Solid",
          hexColor: "#334155",
          massGrams: Number(feSGrams.toFixed(2)),
        },
        gasEvolved: null,
        smokeIntensity: 0.4,
        flameIntensity: 0.3,
        soundCue: "clink",
        description:
          "The mixture of iron filings and yellow sulfur glows red-hot upon heating, reacting exothermically into non-magnetic black iron(II) sulfide FeS.",
        safetyNote: "Conduct in fume hood; trace sulfur dioxide gas fumes produced.",
        products: [
          { formula: "FeS", name: "Iron(II) Sulfide (s)", amount: feSGrams, unit: "g", state: "solid", hexColor: "#334155" }
        ],
        consumedSubstanceIds: [fe.id, s.id]
      };
    }

    // K. Copper(II) Sulfate + Sodium Hydroxide (CuSO4 + NaOH)
    if (formulas.has("CuSO4") && formulas.has("NaOH")) {
      const cu = substances.find((s) => s.formula === "CuSO4")!;
      const naoh = substances.find((s) => s.formula === "NaOH")!;

      const limitingMoles = Math.min(cu.moles, naoh.moles / 2);
      const cuOh2Grams = limitingMoles * 97.56;

      return {
        occurred: true,
        reactionType: "precipitation",
        name: "Copper(II) Hydroxide Gelatinous Precipitation",
        equation: "CuSO₄ (aq) + 2 NaOH (aq) → Cu(OH)₂ (s) ↓ + Na₂SO₄ (aq)",
        deltaH_kJ: -42.0 * limitingMoles,
        tempChangeC: 2.0,
        finalColor: "#38bdf8",
        precipitate: {
          formula: "Cu(OH)2",
          name: "Copper(II) Hydroxide",
          colorName: "Gelatinous Sky Blue",
          hexColor: "#0284c7",
          massGrams: Number(cuOh2Grams.toFixed(2)),
        },
        gasEvolved: null,
        smokeIntensity: 0,
        flameIntensity: 0,
        soundCue: "splash",
        description:
          "Immediate formation of a striking, gelatinous pale blue precipitate of Cu(OH)₂. Turns black CuO if heated.",
        safetyNote: "Caustic base involved; wear protective goggles.",
        products: [
          { formula: "Cu(OH)2", name: "Copper(II) Hydroxide (s)", amount: cuOh2Grams, unit: "g", state: "solid", hexColor: "#0284c7" },
          { formula: "Na2SO4", name: "Sodium Sulfate (aq)", amount: limitingMoles * 142.0, unit: "g", state: "aqueous", hexColor: "#f8fafc" }
        ],
        consumedSubstanceIds: [cu.id, naoh.id]
      };
    }

    // 2. UNIVERSAL PERIODIC TABLE ARBITRARY BINARY ELEMENT REACTION PREDICTOR
    // -------------------------------------------------------------------------
    // If the student places two arbitrary elements from the 118-element periodic table
    const elementalSubstances = substances.filter((s) => ELEMENT_BY_SYMBOL.has(s.formula));
    if (elementalSubstances.length >= 2) {
      const elA = ELEMENT_BY_SYMBOL.get(elementalSubstances[0].formula)!;
      const elB = ELEMENT_BY_SYMBOL.get(elementalSubstances[1].formula)!;

      const subA = elementalSubstances[0];
      const subB = elementalSubstances[1];

      // Predict formula unit & bonding type based on Pauling electronegativity
      const deltaEN = Math.abs(elA.electronegativity - elB.electronegativity);
      const isIonic = deltaEN >= 1.7;
      const isPolarCovalent = deltaEN >= 0.4 && deltaEN < 1.7;

      // Estimate valence states
      const valA = elA.valenceElectrons <= 4 ? elA.valenceElectrons : 8 - elA.valenceElectrons;
      const valB = elB.valenceElectrons <= 4 ? elB.valenceElectrons : 8 - elB.valenceElectrons;

      // Simplest stoichiometric ratio
      const ratioA = valB === 0 ? 1 : valB;
      const ratioB = valA === 0 ? 1 : valA;

      const gcd = (x: number, y: number): number => (!y ? x : gcd(y, x % y));
      const div = gcd(ratioA, ratioB);

      const subNumA = ratioA / div;
      const subNumB = ratioB / div;

      const formulaStr = `${elA.symbol}${subNumA > 1 ? subNumA : ""}${elB.symbol}${subNumB > 1 ? subNumB : ""}`;
      const bondType = isIonic ? "Ionic Crystal Lattice" : isPolarCovalent ? "Polar Covalent Molecule" : "Covalent Network / Alloy";

      const limitingMols = Math.min(subA.moles / subNumA, subB.moles / subNumB);
      const productMass = limitingMols * (subNumA * elA.atomicMass + subNumB * elB.atomicMass);

      return {
        occurred: true,
        reactionType: "synthesis",
        name: `Universal Binary Synthesis: ${elA.name} & ${elB.name}`,
        equation: `${subNumA} ${elA.symbol} + ${subNumB} ${elB.symbol} → ${formulaStr} (${isIonic ? "s" : "g/l"})`,
        deltaH_kJ: -deltaEN * 120 * limitingMols,
        tempChangeC: Math.min(deltaEN * 15, 60),
        finalColor: isIonic ? "#e2e8f0" : "#cbd5e1",
        precipitate: isIonic ? {
          formula: formulaStr,
          name: `${elA.name} ${elB.name}ide`,
          colorName: "Crystalline Solid",
          hexColor: isIonic ? "#e2e8f0" : "#64748b",
          massGrams: Number(productMass.toFixed(2)),
        } : null,
        gasEvolved: null,
        smokeIntensity: deltaEN > 1.5 ? 0.3 : 0,
        flameIntensity: deltaEN > 2.0 ? 0.4 : 0,
        soundCue: deltaEN > 1.5 ? "hiss" : "clink",
        description: `Electronegativity difference ΔEN = ${deltaEN.toFixed(2)} drives spontaneous ${bondType.toLowerCase()} formation. Predicted stoichiometric product: ${formulaStr}.`,
        products: [
          {
            formula: formulaStr,
            name: `${elA.name} ${elB.name} compound`,
            amount: Number(productMass.toFixed(2)),
            unit: "g",
            state: isIonic ? "solid" : "liquid",
            hexColor: isIonic ? "#e2e8f0" : "#94a3b8",
          }
        ],
        consumedSubstanceIds: [subA.id, subB.id],
      };
    }

    return this.noReactionResult();
  }

  private static noReactionResult(): ReactionEvaluation {
    return {
      occurred: false,
      reactionType: "no_reaction",
      equation: "No spontaneous reaction detected under current thermodynamic conditions.",
      name: "Mixture Stable",
      deltaH_kJ: 0,
      tempChangeC: 0,
      finalColor: "#f0f9ff",
      precipitate: null,
      gasEvolved: null,
      smokeIntensity: 0,
      flameIntensity: 0,
      description: "Substances coexist in physical mixture without chemical transformation.",
      products: [],
      consumedSubstanceIds: [],
    };
  }

  /**
   * Computes the dynamic liquid color based on active dissolved ions and dyes.
   */
  public static computeSolutionColor(substances: VesselSubstance[]): string {
    if (substances.length === 0) return "#f0f9ff";

    // Check for distinct chromophores
    const hasCu = substances.some((s) => s.formula === "CuSO4");
    if (hasCu) return "#2563eb"; // Azure blue

    const hasKMnO4 = substances.some((s) => s.formula === "KMnO4");
    if (hasKMnO4) return "#7e22ce"; // Deep purple

    const hasFe3 = substances.some((s) => s.formula === "FeCl3");
    if (hasFe3) return "#d97706"; // Amber-orange

    const hasFe2 = substances.some((s) => s.formula === "FeSO4");
    if (hasFe2) return "#86efac"; // Pale green

    const hasPbI2 = substances.some((s) => s.formula === "PbI2");
    if (hasPbI2) return "#fef08a"; // Yellow

    return "#f0f9ff"; // Standard clear/aqueous
  }

  /**
   * Computes the dynamic pH based on hydronium and hydroxide contributions.
   */
  public static computePH(substances: VesselSubstance[], totalVolumeMl: number): number {
    if (substances.length === 0 || totalVolumeMl <= 0) return 7.0;

    let netAcidMoles = 0;
    let netBaseMoles = 0;

    substances.forEach((s) => {
      if (s.formula === "HCl" || s.formula === "HNO3") {
        netAcidMoles += s.moles;
      } else if (s.formula === "H2SO4") {
        netAcidMoles += s.moles * 2;
      } else if (s.formula === "CH3COOH") {
        netAcidMoles += s.moles * 0.05; // weak acid ionization
      } else if (s.formula === "NaOH" || s.formula === "KOH") {
        netBaseMoles += s.moles;
      } else if (s.formula === "NH4OH") {
        netBaseMoles += s.moles * 0.04;
      }
    });

    const netHPlus = netAcidMoles - netBaseMoles;
    const volLiters = Math.max(totalVolumeMl / 1000, 0.05);

    if (Math.abs(netHPlus) < 1e-6) {
      return 7.0;
    } else if (netHPlus > 0) {
      const concH = netHPlus / volLiters;
      return Math.max(0.1, Math.min(6.9, Number((-Math.log10(concH)).toFixed(2))));
    } else {
      const concOH = -netHPlus / volLiters;
      const pOH = -Math.log10(concOH);
      return Math.max(7.1, Math.min(14.0, Number((14.0 - pOH).toFixed(2))));
    }
  }
}

