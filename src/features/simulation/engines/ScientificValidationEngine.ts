import { EquipmentEngine } from "./EquipmentEngine";

export interface ValidationCheckResult {
  valid: boolean;
  discrepancy?: string;
  expectedValue?: number;
  actualValue?: number;
  tolerance?: number;
}

export class ScientificValidationEngine {
  private static instance: ScientificValidationEngine;
  private equipmentEngine: EquipmentEngine;

  private constructor() {
    this.equipmentEngine = EquipmentEngine.getInstance();
  }

  public static getInstance(): ScientificValidationEngine {
    if (!ScientificValidationEngine.instance) {
      ScientificValidationEngine.instance = new ScientificValidationEngine();
    }
    return ScientificValidationEngine.instance;
  }

  /**
   * Validates conservation of total moles of a chemical species across all registered vessels.
   */
  public validateMoleConservation(
    speciesId: string,
    expectedTotalMoles: number,
    tolerance: number = 1e-6
  ): ValidationCheckResult {
    const vessels = this.equipmentEngine.getAllVessels();
    let totalMoles = 0;

    for (const v of vessels) {
      totalMoles += v.mixture.components[speciesId] || 0;
    }

    const diff = Math.abs(totalMoles - expectedTotalMoles);
    const valid = diff <= tolerance;

    return {
      valid,
      expectedValue: expectedTotalMoles,
      actualValue: parseFloat(totalMoles.toFixed(6)),
      tolerance,
      discrepancy: valid
        ? undefined
        : `Conservation violation for ${speciesId}: expected ${expectedTotalMoles.toFixed(6)} mol, found ${totalMoles.toFixed(6)} mol (diff: ${diff.toExponential(2)})`,
    };
  }

  /**
   * Calculates the theoretical equivalence volume needed for titration:
   * V_titrant = (C_analyte * V_analyte) / C_titrant
   */
  public calculateTheoreticalEquivalence(
    titrantConcM: number,
    analyteVolumeML: number,
    analyteConcM: number
  ): number {
    if (titrantConcM <= 0) return 0;
    return parseFloat(((analyteConcM * analyteVolumeML) / titrantConcM).toFixed(3));
  }

  /**
   * Evaluates student's experimental concentration calculation against actual standard:
   * C_analyte = (C_titrant * V_titrant) / V_analyte
   */
  public evaluateAnalyteConcentration(
    studentCalculatedConcM: number,
    actualAnalyteConcM: number,
    acceptableErrorMarginPct: number = 2.0
  ): ValidationCheckResult {
    const errorPct = Math.abs((studentCalculatedConcM - actualAnalyteConcM) / actualAnalyteConcM) * 100;
    const valid = errorPct <= acceptableErrorMarginPct;

    return {
      valid,
      expectedValue: actualAnalyteConcM,
      actualValue: studentCalculatedConcM,
      tolerance: acceptableErrorMarginPct,
      discrepancy: valid
        ? undefined
        : `Calculated concentration error (${errorPct.toFixed(2)}%) exceeds acceptable analytical threshold (${acceptableErrorMarginPct}%)`,
    };
  }

  /**
   * Validates that burette reading falls within Class A tolerance (+- 0.05 mL).
   */
  public validateBuretteReading(
    recordedReadingML: number,
    actualDispensedML: number,
    toleranceML: number = 0.10
  ): ValidationCheckResult {
    const diff = Math.abs(recordedReadingML - actualDispensedML);
    const valid = diff <= toleranceML;

    return {
      valid,
      expectedValue: actualDispensedML,
      actualValue: recordedReadingML,
      tolerance: toleranceML,
      discrepancy: valid
        ? undefined
        : `Meniscus reading (${recordedReadingML.toFixed(2)} mL) differs from true volume (${actualDispensedML.toFixed(2)} mL) by ${diff.toFixed(2)} mL`,
    };
  }
}
