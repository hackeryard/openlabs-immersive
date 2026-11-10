import {
  ElectrochemCalculation,
  ElectrochemReport,
  ElectrodeType,
  MetalElectrode,
} from "../types";
import { STANDARD_ELECTRODES } from "../data/electrochemData";

export class ElectrochemEngine {
  private static instance: ElectrochemEngine;

  private constructor() {}

  public static getInstance(): ElectrochemEngine {
    if (!ElectrochemEngine.instance) {
      ElectrochemEngine.instance = new ElectrochemEngine();
    }
    return ElectrochemEngine.instance;
  }

  /**
   * Determine spontaneous cathode and anode from any two metal electrodes
   */
  public determineSpontaneousRoles(
    electrodeA: MetalElectrode,
    electrodeB: MetalElectrode
  ): { cathode: MetalElectrode; anode: MetalElectrode } {
    if (electrodeA.standardReductionPotential >= electrodeB.standardReductionPotential) {
      return { cathode: electrodeA, anode: electrodeB };
    }
    return { cathode: electrodeB, anode: electrodeA };
  }

  /**
   * Calculate cell parameters using rigorous Nernst equation and thermodynamics
   */
  public calculateCell(
    anodeElectrode: MetalElectrode,
    cathodeElectrode: MetalElectrode,
    anodeConcentrationM: number = 1.0,
    cathodeConcentrationM: number = 1.0,
    temperatureK: number = 298.15
  ): ElectrochemCalculation {
    const eCat = cathodeElectrode.standardReductionPotential;
    const eAn = anodeElectrode.standardReductionPotential;
    const standardCellPotential = parseFloat((eCat - eAn).toFixed(4));

    // Number of transferred electrons: LCM of half-reaction electrons
    const nA = anodeElectrode.nElectrons;
    const nC = cathodeElectrode.nElectrons;
    const nElectrons = this.lcm(nA, nC);

    // Stoichiometric reaction coefficients
    const aAn = nElectrons / nA;
    const cCat = nElectrons / nC;

    // Reaction quotient Q = [AnodeIon]^aAn / [CathodeIon]^cCat
    const safeAnodeConc = Math.max(0.0001, anodeConcentrationM);
    const safeCathodeConc = Math.max(0.0001, cathodeConcentrationM);
    const qNumerator = Math.pow(safeAnodeConc, aAn);
    const qDenominator = Math.pow(safeCathodeConc, cCat);
    const reactionQuotientQ = parseFloat((qNumerator / qDenominator).toFixed(5));

    // Nernst Equation: E = E° - (RT / nF) * ln(Q)
    const R = 8.314462618; // J / (mol*K)
    const F = 96485.33212; // C / mol
    const nernstFactor = (R * temperatureK) / (nElectrons * F);
    const deltaV = nernstFactor * Math.log(reactionQuotientQ);
    const nernstPotential = parseFloat((standardCellPotential - deltaV).toFixed(4));

    // Thermodynamic Gibbs Free Energy ΔG° = -n * F * E°cell (kJ/mol)
    const deltaGkJ = parseFloat(((-nElectrons * F * standardCellPotential) / 1000).toFixed(2));
    const isSpontaneous = standardCellPotential > 0;

    // Standard IUPAC Cell Notation: Anode(s) | AnodeIon(conc) || CathodeIon(conc) | Cathode(s)
    const cellNotation = `${anodeElectrode.symbol}(s) | ${anodeElectrode.cationFormula}(${anodeConcentrationM.toFixed(2)}M) || ${cathodeElectrode.cationFormula}(${cathodeConcentrationM.toFixed(2)}M) | ${cathodeElectrode.symbol}(s)`;

    return {
      anodeElectrode,
      cathodeElectrode,
      standardAnodePotential: eAn,
      standardCathodePotential: eCat,
      standardCellPotential,
      reactionQuotientQ,
      nernstPotential,
      freeEnergyDeltaGkJ: deltaGkJ,
      isSpontaneous,
      nElectronsTransferred: nElectrons,
      cellNotation,
    };
  }

  /**
   * Determine live terminal voltage reading across the multimeter
   * Returns 0.0 if circuit is open, salt bridge missing, or switch open
   */
  public evaluateCircuitEMF(
    isSwitchClosed: boolean,
    isSaltBridgeMounted: boolean,
    isMultimeterOn: boolean,
    leftElectrode: MetalElectrode | null,
    rightElectrode: MetalElectrode | null,
    leftConcentrationM: number,
    rightConcentrationM: number
  ): number {
    if (!isSwitchClosed || !isSaltBridgeMounted || !isMultimeterOn) {
      return 0.0;
    }
    if (!leftElectrode || !rightElectrode) {
      return 0.0;
    }

    // Default configuration: Left Beaker = Anode, Right Beaker = Cathode
    // Measured voltage = E(Right) - E(Left)
    const calc = this.calculateCell(
      leftElectrode,
      rightElectrode,
      leftConcentrationM,
      rightConcentrationM
    );

    return calc.nernstPotential;
  }

  /**
   * Evaluate student performance and generate verifiable certificate
   */
  public evaluateStudentReport(
    studentName: string,
    leftElectrodeType: ElectrodeType,
    rightElectrodeType: ElectrodeType,
    leftConcM: number,
    rightConcM: number,
    measuredVoltage: number
  ): ElectrochemReport {
    const leftEl = STANDARD_ELECTRODES[leftElectrodeType];
    const rightEl = STANDARD_ELECTRODES[rightElectrodeType];
    const theoretical = this.calculateCell(leftEl, rightEl, leftConcM, rightConcM);

    const voltageError = Math.abs(measuredVoltage - theoretical.nernstPotential);
    const score = Math.max(0, Math.min(100, Math.round(100 - voltageError * 150)));

    const certSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
    const certificateId = `OPENLABS-EC-${certSuffix}`;

    return {
      studentName: studentName.trim() || "Independent Investigator",
      anodeSymbol: leftEl.symbol,
      cathodeSymbol: rightEl.symbol,
      measuredEMF: parseFloat(measuredVoltage.toFixed(3)),
      calculatedStandardEMF: theoretical.standardCellPotential,
      reactionQuotientQ: theoretical.reactionQuotientQ,
      deltaGkJ: theoretical.freeEnergyDeltaGkJ,
      accuracyScore: score,
      isSpontaneous: theoretical.isSpontaneous,
      cellNotation: theoretical.cellNotation,
      certificateId,
      timestamp: new Date().toISOString(),
    };
  }

  private gcd(a: number, b: number): number {
    return b === 0 ? a : this.gcd(b, a % b);
  }

  private lcm(a: number, b: number): number {
    return (a * b) / this.gcd(a, b);
  }
}

