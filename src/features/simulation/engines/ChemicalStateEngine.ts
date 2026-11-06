import { SolutionMixture, IndicatorType } from "../types";

export class ChemicalStateEngine {
  private static instance: ChemicalStateEngine;

  private constructor() {}

  public static getInstance(): ChemicalStateEngine {
    if (!ChemicalStateEngine.instance) {
      ChemicalStateEngine.instance = new ChemicalStateEngine();
    }
    return ChemicalStateEngine.instance;
  }

  /**
   * Creates an empty solution mixture (0 mL, neutral pH 7.0).
   */
  public createEmptyMixture(): SolutionMixture {
    return {
      volume: 0,
      temperature: 25.0,
      components: {},
      pH: 7.0,
      pOH: 7.0,
      indicator: null,
      color: "#e2e8f0",
      opacity: 0.1,
      isEquivalenceReached: false,
    };
  }

  /**
   * Creates a pure aqueous solution with a single solute.
   */
  public createPureSolution(
    speciesId: "HCl" | "NaOH" | "H2O" | "phenolphthalein" | "methyl-orange",
    volumeML: number,
    concentrationM: number,
    temperatureC: number = 25.0
  ): SolutionMixture {
    if (volumeML <= 0) return this.createEmptyMixture();

    const volumeL = volumeML / 1000;
    const moles = concentrationM * volumeL;

    const components: Record<string, number> = {};
    if (speciesId !== "H2O") {
      components[speciesId] = moles;
    }

    let indicator: { type: IndicatorType; drops: number } | null = null;
    if (speciesId === "phenolphthalein") {
      indicator = { type: "phenolphthalein", drops: 20 };
    } else if (speciesId === "methyl-orange") {
      indicator = { type: "methyl-orange", drops: 20 };
    }

    return this.recalculateEquilibrium({
      volume: volumeML,
      temperature: temperatureC,
      components,
      pH: 7.0,
      pOH: 7.0,
      indicator,
      color: "#e2e8f0",
      opacity: 0.6,
      isEquivalenceReached: false,
    });
  }

  /**
   * Combines two solution mixtures maintaining strict mass/mole balance and calculating stoichiometric equilibrium.
   */
  public mixSolutions(solA: SolutionMixture, solB: SolutionMixture): SolutionMixture {
    const totalVolume = solA.volume + solB.volume;
    if (totalVolume <= 0) return this.createEmptyMixture();

    // 1. Conservation of moles for all dissolved species
    const combinedComponents: Record<string, number> = {};

    for (const [species, moles] of Object.entries(solA.components)) {
      combinedComponents[species] = (combinedComponents[species] || 0) + moles;
    }
    for (const [species, moles] of Object.entries(solB.components)) {
      combinedComponents[species] = (combinedComponents[species] || 0) + moles;
    }

    // 2. Combine indicators if present
    let combinedIndicator = solA.indicator;
    if (!combinedIndicator && solB.indicator) {
      combinedIndicator = solB.indicator;
    } else if (combinedIndicator && solB.indicator && combinedIndicator.type === solB.indicator.type) {
      combinedIndicator = {
        type: combinedIndicator.type,
        drops: combinedIndicator.drops + solB.indicator.drops,
      };
    }

    // 3. Temperature is volume-weighted average
    const tempA = solA.temperature || 25.0;
    const tempB = solB.temperature || 25.0;
    const mixedTemp = (tempA * solA.volume + tempB * solB.volume) / totalVolume;

    return this.recalculateEquilibrium({
      volume: totalVolume,
      temperature: mixedTemp,
      components: combinedComponents,
      pH: 7.0,
      pOH: 7.0,
      indicator: combinedIndicator,
      color: "#e2e8f0",
      opacity: Math.max(solA.opacity, solB.opacity),
      isEquivalenceReached: false,
    });
  }

  /**
   * Recalculates chemical equilibrium, pH, pOH, and indicator coloration.
   */
  public recalculateEquilibrium(mixture: SolutionMixture): SolutionMixture {
    if (mixture.volume <= 0) {
      return this.createEmptyMixture();
    }

    const volumeL = mixture.volume / 1000;
    let molesHCl = mixture.components["HCl"] || 0;
    let molesNaOH = mixture.components["NaOH"] || 0;
    let molesNaCl = mixture.components["NaCl"] || 0;

    let pH = 7.0;
    let isEquivalence = false;

    // Execute Neutralization: HCl + NaOH -> NaCl + H2O
    if (molesHCl > 0 && molesNaOH > 0) {
      const reacted = Math.min(molesHCl, molesNaOH);
      molesHCl -= reacted;
      molesNaOH -= reacted;
      molesNaCl += reacted;

      mixture.components["HCl"] = molesHCl;
      mixture.components["NaOH"] = molesNaOH;
      mixture.components["NaCl"] = molesNaCl;
    }

    // Calculate pH based on limiting reagent
    if (molesHCl > 1e-9) {
      // Acid excess
      const concH = molesHCl / volumeL;
      pH = -Math.log10(concH);
      if (pH < 0) pH = 0;
    } else if (molesNaOH > 1e-9) {
      // Base excess
      const concOH = molesNaOH / volumeL;
      const pOH = -Math.log10(concOH);
      pH = 14.0 - pOH;
      if (pH > 14) pH = 14;
    } else {
      // Perfect stoichiometric neutralization
      pH = 7.0;
      if (molesNaCl > 0) {
        isEquivalence = true;
      }
    }

    const pOH = 14.0 - pH;

    // Determine visual liquid color based on pH and active indicator
    const { color, opacity } = this.calculateVisualAppearance(pH, mixture.indicator);

    return {
      ...mixture,
      pH: parseFloat(pH.toFixed(3)),
      pOH: parseFloat(pOH.toFixed(3)),
      color,
      opacity,
      isEquivalenceReached: isEquivalence,
    };
  }

  /**
   * Evaluates the scientific color of the solution given its pH and added indicator.
   */
  public calculateVisualAppearance(
    pH: number,
    indicator: { type: IndicatorType; drops: number } | null
  ): { color: string; opacity: number } {
    if (!indicator || indicator.type === "none" || indicator.drops <= 0) {
      // Clear aqueous water/buffer solution
      return { color: "#e0f2fe", opacity: 0.35 };
    }

    if (indicator.type === "phenolphthalein") {
      if (pH < 8.2) {
        // Acidic or neutral: colorless
        return { color: "#e0f2fe", opacity: 0.35 };
      } else if (pH < 8.5) {
        // Faint endpoint transition pink (equivalence detection!)
        return { color: "#fbcfe8", opacity: 0.65 };
      } else if (pH < 10.0) {
        // Moderate pink
        return { color: "#f472b6", opacity: 0.75 };
      } else {
        // Strong alkaline: intense magenta/fuchsia
        return { color: "#ec4899", opacity: 0.85 };
      }
    }

    if (indicator.type === "methyl-orange") {
      if (pH < 3.1) {
        return { color: "#ef4444", opacity: 0.8 }; // Red
      } else if (pH < 4.4) {
        return { color: "#f97316", opacity: 0.8 }; // Orange
      } else {
        return { color: "#eab308", opacity: 0.8 }; // Yellow
      }
    }

    if (indicator.type === "universal") {
      if (pH < 3) return { color: "#ef4444", opacity: 0.8 };
      if (pH < 6) return { color: "#f97316", opacity: 0.8 };
      if (pH < 8) return { color: "#22c55e", opacity: 0.8 };
      if (pH < 11) return { color: "#06b6d4", opacity: 0.8 };
      return { color: "#a855f7", opacity: 0.8 };
    }

    return { color: "#e0f2fe", opacity: 0.35 };
  }
}
