import { EquipmentEngine } from "./EquipmentEngine";
import { ChemicalStateEngine } from "./ChemicalStateEngine";
import { LiquidTransferEngine } from "./LiquidTransferEngine";
import { ObservationEngine } from "./ObservationEngine";
import { ScientificValidationEngine } from "./ScientificValidationEngine";

export type TitrationStep =
  | "equip_ppe"
  | "setup_apparatus"
  | "pipette_analyte"
  | "add_indicator"
  | "fill_burette"
  | "perform_titration"
  | "record_readings"
  | "calculate_concentration"
  | "completed";

export interface TitrationExperimentState {
  currentStep: TitrationStep;
  analyteVolumeML: number;
  initialBuretteReadingML: number;
  finalBuretteReadingML: number;
  titrantDispensedML: number;
  indicatorAdded: boolean;
  endpointObserved: boolean;
  calculatedAnalyteConcentrationM?: number;
  actualAnalyteConcentrationM: number;
  titrantStandardConcentrationM: number;
  score?: number;
}

export class ExperimentEngine {
  private static instance: ExperimentEngine;
  private equipmentEngine: EquipmentEngine;
  private chemicalEngine: ChemicalStateEngine;
  private transferEngine: LiquidTransferEngine;
  private observationEngine: ObservationEngine;
  private validationEngine: ScientificValidationEngine;

  private state: TitrationExperimentState;

  private constructor() {
    this.equipmentEngine = EquipmentEngine.getInstance();
    this.chemicalEngine = ChemicalStateEngine.getInstance();
    this.transferEngine = LiquidTransferEngine.getInstance();
    this.observationEngine = ObservationEngine.getInstance();
    this.validationEngine = ScientificValidationEngine.getInstance();

    this.state = this.getInitialExperimentState();
  }

  public static getInstance(): ExperimentEngine {
    if (!ExperimentEngine.instance) {
      ExperimentEngine.instance = new ExperimentEngine();
    }
    return ExperimentEngine.instance;
  }

  private getInitialExperimentState(): TitrationExperimentState {
    return {
      currentStep: "equip_ppe",
      analyteVolumeML: 25.0,
      initialBuretteReadingML: 0.0,
      finalBuretteReadingML: 0.0,
      titrantDispensedML: 0.0,
      indicatorAdded: false,
      endpointObserved: false,
      actualAnalyteConcentrationM: 0.100, // Standard standardized NaOH
      titrantStandardConcentrationM: 0.100, // Standardized 0.100 M HCl titrant
    };
  }

  public reset(): void {
    this.equipmentEngine.reset();
    this.observationEngine.reset();
    this.state = this.getInitialExperimentState();
  }

  public getState(): TitrationExperimentState {
    return { ...this.state };
  }

  /**
   * Advances the experiment stage if conditions are met.
   */
  public advanceStep(step: TitrationStep): void {
    this.state.currentStep = step;
  }

  /**
   * Action 1: Pipettes 25.00 mL of NaOH into the conical flask.
   */
  public pipetteAnalyte(): { success: boolean; message: string } {
    const res = this.transferEngine.pipetteToFlask("bottle-naoh", "flask-conical-250", 25.0);
    if (res.success) {
      this.state.currentStep = "add_indicator";
      return { success: true, message: "Pipetted 25.00 mL of NaOH analyte into conical flask." };
    }
    return { success: false, message: res.error || "Failed to pipette analyte." };
  }

  /**
   * Action 2: Adds 3 drops of phenolphthalein indicator to the conical flask.
   */
  public addIndicator(type: "phenolphthalein" | "methyl-orange" = "phenolphthalein"): { success: boolean; message: string } {
    const res = this.transferEngine.addIndicator("flask-conical-250", type, 3);
    if (res.success) {
      this.state.indicatorAdded = true;
      this.state.currentStep = "fill_burette";
      return { success: true, message: `Added 3 drops of ${type} indicator into conical flask.` };
    }
    return { success: false, message: res.error || "Failed to add indicator." };
  }

  /**
   * Action 3: Fills the burette to the 0.00 mL mark with standard titrant.
   */
  public fillBurette(): { success: boolean; message: string } {
    const res = this.transferEngine.fillBurette("bottle-hcl", 50.0);
    if (res.success) {
      this.state.initialBuretteReadingML = 0.0;
      this.state.currentStep = "perform_titration";
      return { success: true, message: "Burette filled to 0.00 mL mark with standardized 0.100 M HCl." };
    }
    return { success: false, message: res.error || "Failed to fill burette." };
  }

  /**
   * Action 4: Dispenses titrant from burette into the reaction flask.
   */
  public dispenseTitrant(volumeML: number = 0.05): { success: boolean; dispensed: number; newPH: number; color: string } {
    const res = this.transferEngine.dispenseFromBurette(volumeML, "flask-conical-250");
    if (!res.success) {
      return { success: false, dispensed: 0, newPH: 7.0, color: "#e2e8f0" };
    }

    this.state.titrantDispensedML += res.volumeTransferred;
    this.state.finalBuretteReadingML = parseFloat(this.state.titrantDispensedML.toFixed(3));

    const flaskMixture = this.equipmentEngine.getMixture("flask-conical-250");

    // Endpoint reached when phenolphthalein turns from pink to faint pink / colorless (pH drops below 8.2)
    if (flaskMixture.pH <= 8.2 && !this.state.endpointObserved) {
      this.state.endpointObserved = true;
      this.state.currentStep = "record_readings";
    }

    return {
      success: true,
      dispensed: res.volumeTransferred,
      newPH: flaskMixture.pH,
      color: flaskMixture.color,
    };
  }

  /**
   * Action 5: Submits student's calculation of unknown concentration.
   */
  public submitCalculation(calculatedConcentrationM: number): {
    success: boolean;
    accuracyPct: number;
    errorMarginPct: number;
    score: number;
  } {
    this.state.calculatedAnalyteConcentrationM = calculatedConcentrationM;

    const validation = this.validationEngine.evaluateAnalyteConcentration(
      calculatedConcentrationM,
      this.state.actualAnalyteConcentrationM,
      5.0 // 5% max tolerance for full credit
    );

    const errorMarginPct = Math.abs(
      (calculatedConcentrationM - this.state.actualAnalyteConcentrationM) /
        this.state.actualAnalyteConcentrationM
    ) * 100;

    const accuracyPct = Math.max(0, parseFloat((100 - errorMarginPct).toFixed(2)));
    const score = validation.valid ? Math.round(accuracyPct) : Math.max(20, Math.round(accuracyPct * 0.5));

    this.state.score = score;
    this.state.currentStep = "completed";

    return {
      success: validation.valid,
      accuracyPct,
      errorMarginPct: parseFloat(errorMarginPct.toFixed(2)),
      score,
    };
  }
}
