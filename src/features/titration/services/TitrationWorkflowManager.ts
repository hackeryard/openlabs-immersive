import {
  TitrationWorkflowStep,
  StepInstruction,
  TitrationTrialData,
  TitrationCalculationInput,
  TitrationEvaluationResult,
  TitrationReport,
} from "../types";
import { SafetyManager } from "@/features/inventory/services/SafetyManager";
import { EquipmentManager } from "@/features/inventory/services/EquipmentManager";
import { EquipmentEngine } from "@/features/simulation/engines/EquipmentEngine";
import { LiquidTransferEngine } from "@/features/simulation/engines/LiquidTransferEngine";
import { ChemicalStateEngine } from "@/features/simulation/engines/ChemicalStateEngine";
import { ScientificValidationEngine } from "@/features/simulation/engines/ScientificValidationEngine";

export const TITRATION_STEPS: StepInstruction[] = [
  {
    step: "safety_ppe",
    title: "1. Equip Laboratory Safety PPE",
    instruction:
      "Visit the Emergency Eyewash & Safety Post [station-safety]. Equip your Laboratory Coat, Chemical Splash Goggles, and Nitrile Barrier Gloves before handling acid and caustic reagents.",
    hint: "Click the PPE badge in the top HUD or press [E] while facing the Safety Post to equip all gear.",
    targetApparatus: "station-safety",
    validationCheck: "Check if Lab Coat, Goggles, and Gloves are all equipped.",
  },
  {
    step: "apparatus_assembly",
    title: "2. Assemble Titration Apparatus",
    instruction:
      "Mount the 50 mL Precision Glass Burette into the Burette Clamp on the Central Workbench. Position the 250 mL Conical Flask onto the ceramic contrast base directly below the burette delivery tip.",
    hint: "Pick up the burette [burette-50], approach the stand [stand-burette], and press [Q] (or [E]) to mount into the clamp.",
    targetApparatus: "stand-burette",
    validationCheck: "Check if burette is clamped to stand and flask is placed on the workbench.",
  },
  {
    step: "pipette_analyte",
    title: "3. Pipette 25.00 mL NaOH Analyte",
    instruction:
      "Take the 25 mL volumetric pipette [pipette-25] and transfer exactly 25.00 mL of unknown NaOH solution from the reagent bottle [bottle-naoh] into the 250 mL conical flask.",
    hint: "Target the conical flask while holding the pipette and press [Space] (or [E]) to deliver the 25.00 mL aliquot.",
    targetApparatus: "flask-conical-250",
    validationCheck: "Flask volume must be at least 25.0 mL of NaOH.",
  },
  {
    step: "add_indicator",
    title: "4. Add Phenolphthalein pH Indicator",
    instruction:
      "Add 2 to 3 drops of phenolphthalein indicator [bottle-phenolphthalein] into the conical flask. The alkaline NaOH solution will turn a vibrant pink color (pH ~13.0).",
    hint: "Target the conical flask while holding the dropper and press [Space] (or [E]) to add 3 drops.",
    targetApparatus: "flask-conical-250",
    validationCheck: "Flask must contain phenolphthalein indicator and display a pink hue.",
  },
  {
    step: "fill_burette",
    title: "5. Fill Burette with Standard Titrant",
    instruction:
      "Pour standardized 0.100 M Hydrochloric Acid [bottle-hcl] into the burette up to the 0.00 mL mark. Ensure the stopcock is closed and no air bubbles are trapped in the jet tip.",
    hint: "Target the mounted burette while carrying the HCl bottle and press [Space] (or [E]) to fill to 0.00 mL.",
    targetApparatus: "burette-50",
    validationCheck: "Burette must contain 50.0 mL of standardized 0.100 M HCl.",
  },
  {
    step: "initial_reading",
    title: "6. Record Initial Meniscus Reading",
    instruction:
      "Open the Parallax Meniscus Reader tool to view the bottom of the curved concave meniscus at eye level. Record the initial volume (typically 0.00 mL).",
    hint: "Click the Meniscus [M] button on the HUD to open the parallax-aligned magnifier.",
    targetApparatus: "burette-50",
    validationCheck: "Initial reading recorded by student.",
  },
  {
    step: "titrate_endpoint",
    title: "7. Perform Dropwise Titration to Endpoint",
    instruction:
      "Carefully dispense titrant drop-by-drop (press [E] or open the stopcock [T]). Swirl the flask continuously. Stop immediately when the solution turns from pink to faint permanent pink / colorless (pH 8.2 - 8.4).",
    hint: "Do not overshoot! As the color fades slower, add single drops [0.05 mL] until one drop discharges the pink color.",
    targetApparatus: "burette-50",
    validationCheck: "Flask pH crosses equivalence threshold (pH <= 8.4).",
  },
  {
    step: "final_reading",
    title: "8. Record Final Meniscus Reading",
    instruction:
      "Observe the final burette meniscus level using the magnifier tool. Record your final reading to two decimal places (e.g. 25.00 mL).",
    hint: "Class A burettes are calibrated with 0.1 mL graduations and read to +-0.02 mL.",
    targetApparatus: "burette-50",
    validationCheck: "Final reading recorded and titer calculated.",
  },
  {
    step: "calculate_concentration",
    title: "9. Stoichiometric Calculation Workbench",
    instruction:
      "Use the neutralization stoichiometry formula C1 * V1 = C2 * V2 to calculate the unknown molarity of the NaOH analyte solution.",
    hint: "C_NaOH = (C_HCl * V_HCl) / V_NaOH. Click the Calculate button or press [C].",
    targetApparatus: "workbench",
    validationCheck: "Student submitted concentration calculation.",
  },
  {
    step: "view_report",
    title: "10. Review Experiment Report & Certification",
    instruction:
      "Review your laboratory certificate, performance score, titration curve graph, and analytical error breakdown.",
    hint: "You can perform another trial for concordance or export your final report.",
    targetApparatus: "report",
    validationCheck: "Report reviewed.",
  },
];

export class TitrationWorkflowManager {
  private static instance: TitrationWorkflowManager;
  private currentStepIndex: number = 0;
  private trials: TitrationTrialData[] = [];
  private initialReadingML: number = 0.0;
  private finalReadingML: number = 0.0;
  private phCurveHistory: { volumeAdded: number; pH: number }[] = [];
  private finalReport: TitrationReport | null = null;

  // Ground truth experimental parameters
  public readonly standardTitrantConcentrationM: number = 0.100;
  public readonly actualAnalyteConcentrationM: number = 0.100; // Unknown to student (~0.100 M)
  public readonly aliquotVolumeML: number = 25.00;

  private constructor() {
    this.reset();
  }

  public static getInstance(): TitrationWorkflowManager {
    if (!TitrationWorkflowManager.instance) {
      TitrationWorkflowManager.instance = new TitrationWorkflowManager();
    }
    return TitrationWorkflowManager.instance;
  }

  public reset(): void {
    this.currentStepIndex = 0;
    this.trials = [];
    this.initialReadingML = 0.0;
    this.finalReadingML = 0.0;
    this.phCurveHistory = [{ volumeAdded: 0, pH: 13.0 }];
    this.finalReport = null;
  }

  public getCurrentStep(): StepInstruction {
    return TITRATION_STEPS[this.currentStepIndex];
  }

  public getCurrentStepIndex(): number {
    return this.currentStepIndex;
  }

  public getAllSteps(): StepInstruction[] {
    return [...TITRATION_STEPS];
  }

  public getTrials(): TitrationTrialData[] {
    return [...this.trials];
  }

  public getPHCurve(): { volumeAdded: number; pH: number }[] {
    return [...this.phCurveHistory];
  }

  public getFinalReport(): TitrationReport | null {
    return this.finalReport;
  }

  public logPHPoint(volumeAdded: number, pH: number): void {
    this.phCurveHistory.push({
      volumeAdded: parseFloat(volumeAdded.toFixed(2)),
      pH: parseFloat(pH.toFixed(2)),
    });
  }

  /**
   * Validates whether the student can advance to the next step.
   */
  public canAdvance(): { allowed: boolean; reason?: string } {
    const current = this.getCurrentStep();
    const safety = SafetyManager.getInstance();
    const equipment = EquipmentManager.getInstance();
    const simEquipment = EquipmentEngine.getInstance();

    switch (current.step) {
      case "safety_ppe":
        if (!safety.isEquipped("lab_coat") || !safety.isEquipped("safety_goggles") || !safety.isEquipped("nitrile_gloves")) {
          return { allowed: false, reason: "You must equip all 3 PPE items: Lab Coat, Goggles, and Gloves!" };
        }
        return { allowed: true };

      case "apparatus_assembly":
        const burette = equipment.get("burette-50");
        if (!burette?.isMounted) {
          return { allowed: false, reason: "Burette must be mounted to the retort stand clamp!" };
        }
        return { allowed: true };

      case "pipette_analyte":
        const flaskMix = simEquipment.getMixture("flask-conical-250");
        if (flaskMix.volume < 24.5) {
          return { allowed: false, reason: `Conical flask must contain 25.00 mL NaOH (current: ${flaskMix.volume.toFixed(1)} mL).` };
        }
        return { allowed: true };

      case "add_indicator":
        const flaskWithInd = simEquipment.getMixture("flask-conical-250");
        if (!flaskWithInd.indicator || flaskWithInd.indicator.drops < 1) {
          return { allowed: false, reason: "Add 2-3 drops of Phenolphthalein indicator into the conical flask!" };
        }
        return { allowed: true };

      case "fill_burette":
        const buretteMix = simEquipment.getMixture("burette-50");
        if (buretteMix.volume < 45.0) {
          return { allowed: false, reason: `Fill the burette with 0.100 M HCl titrant up to the 0.00 mL mark (current: ${buretteMix.volume.toFixed(1)} mL).` };
        }
        return { allowed: true };

      case "initial_reading":
        return { allowed: true };

      case "titrate_endpoint":
        const flaskEnd = simEquipment.getMixture("flask-conical-250");
        if (flaskEnd.pH > 8.5) {
          return { allowed: false, reason: `Endpoint not reached yet (pH: ${flaskEnd.pH.toFixed(2)}, solution still pink). Add titrant until faint pink/colorless!` };
        }
        return { allowed: true };

      case "final_reading":
        if (this.finalReadingML <= this.initialReadingML) {
          return { allowed: false, reason: "Final reading must be greater than initial reading!" };
        }
        return { allowed: true };

      case "calculate_concentration":
        if (!this.finalReport) {
          return { allowed: false, reason: "Submit your concentration calculation first!" };
        }
        return { allowed: true };

      default:
        return { allowed: true };
    }
  }

  public advanceStep(): boolean {
    const check = this.canAdvance();
    if (!check.allowed) return false;

    if (this.currentStepIndex < TITRATION_STEPS.length - 1) {
      this.currentStepIndex++;
      return true;
    }
    return false;
  }

  public recordInitialReading(readingML: number): { success: boolean; message: string } {
    this.initialReadingML = parseFloat(readingML.toFixed(2));
    this.advanceStep();
    return { success: true, message: `Initial burette reading recorded: ${this.initialReadingML.toFixed(2)} mL.` };
  }

  public recordFinalReading(readingML: number): { success: boolean; message: string; titerML: number } {
    this.finalReadingML = parseFloat(readingML.toFixed(2));
    const titerML = parseFloat((this.finalReadingML - this.initialReadingML).toFixed(2));

    const simEquipment = EquipmentEngine.getInstance();
    const flaskMix = simEquipment.getMixture("flask-conical-250");
    const overshot = flaskMix.pH < 4.5;

    const trial: TitrationTrialData = {
      trialNumber: this.trials.length + 1,
      initialReading: this.initialReadingML,
      finalReading: this.finalReadingML,
      titerVolume: titerML,
      isConcordant: true,
      endpointPH: flaskMix.pH,
      overshot,
    };

    this.trials.push(trial);
    this.advanceStep();

    return {
      success: true,
      message: `Final reading: ${this.finalReadingML.toFixed(2)} mL. Titer consumed: ${titerML.toFixed(2)} mL.`,
      titerML,
    };
  }

  /**
   * Evaluates student's submitted calculations, grades the experiment, and builds the final laboratory report.
   */
  public submitCalculation(input: TitrationCalculationInput): TitrationReport {
    const { titrantMolarity, analyteVolume, meanTiterVolume, calculatedAnalyteMolarity } = input;

    const validation = ScientificValidationEngine.getInstance();
    const safety = SafetyManager.getInstance();
    const simEquipment = EquipmentEngine.getInstance();
    const flaskMix = simEquipment.getMixture("flask-conical-250");

    // Theoretical titer volume: (0.100 * 25.0) / 0.100 = 25.00 mL
    const theoreticalTiter = (this.actualAnalyteConcentrationM * this.aliquotVolumeML) / this.standardTitrantConcentrationM;

    // Titer error percentage
    const titerErrorPct = Math.abs((meanTiterVolume - theoreticalTiter) / theoreticalTiter) * 100;

    // Concentration calculation error percentage
    const concErrorPct = Math.abs((calculatedAnalyteMolarity - this.actualAnalyteConcentrationM) / this.actualAnalyteConcentrationM) * 100;

    const ppeCompliance = safety.isEquipped("lab_coat") && safety.isEquipped("safety_goggles") && safety.isEquipped("nitrile_gloves");

    let endpointQuality: "sharp_perfect" | "acceptable" | "overshot" = "acceptable";
    if (flaskMix.pH >= 7.8 && flaskMix.pH <= 8.5) {
      endpointQuality = "sharp_perfect";
    } else if (flaskMix.pH < 5.0) {
      endpointQuality = "overshot";
    }

    // Score deduction breakdown
    let score = 100;
    const feedback: string[] = [];

    if (!ppeCompliance) {
      score -= 20;
      feedback.push("Safety deduction (-20): PPE was not fully equipped throughout chemical handling.");
    } else {
      feedback.push("Safety protocol: Excellent. Full PPE compliance verified.");
    }

    if (endpointQuality === "sharp_perfect") {
      feedback.push("Endpoint observation: Exceptional precision. Faint pink endpoint captured at equivalence.");
    } else if (endpointQuality === "overshot") {
      score -= 15;
      feedback.push("Endpoint deduction (-15): Solution overshot into acidic domain (pH < 5.0).");
    } else {
      feedback.push("Endpoint observation: Acceptable neutralization achieved.");
    }

    // Deduct for calculation errors
    if (concErrorPct > 5.0) {
      const deduction = Math.min(30, Math.round(concErrorPct * 2));
      score -= deduction;
      feedback.push(`Calculation deduction (-${deduction}): Computed molarity deviates by ${concErrorPct.toFixed(1)}% from theoretical standard.`);
    } else {
      feedback.push(`Stoichiometric calculation: Highly accurate (${(100 - concErrorPct).toFixed(1)}% accuracy).`);
    }

    score = Math.max(10, Math.min(100, score));

    let grade: "A+" | "A" | "B" | "C" | "Repeat Required" = "A";
    if (score >= 95) grade = "A+";
    else if (score >= 85) grade = "A";
    else if (score >= 75) grade = "B";
    else if (score >= 60) grade = "C";
    else grade = "Repeat Required";

    const evaluation: TitrationEvaluationResult = {
      score,
      grade,
      accuracyPct: parseFloat((100 - concErrorPct).toFixed(2)),
      actualAnalyteMolarity: this.actualAnalyteConcentrationM,
      studentCalculatedMolarity: calculatedAnalyteMolarity,
      titrationErrorPct: parseFloat(titerErrorPct.toFixed(2)),
      meniscusReadingAccuracy: Math.max(0, 100 - titerErrorPct),
      ppeCompliance,
      endpointQuality,
      feedback,
    };

    const report: TitrationReport = {
      id: `rep-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      experimentTitle: "Quantitative Acid-Base Standardization of Sodium Hydroxide with 0.100 M HCl",
      timestamp: new Date().toISOString(),
      studentName: "OpenLabs Student Scientist",
      trials: [...this.trials],
      meanTiterML: meanTiterVolume,
      evaluation,
      reactionEquation: "HCl (aq) + NaOH (aq) ──> NaCl (aq) + H2O (l)",
      phCurvePoints: this.getPHCurve(),
    };

    this.finalReport = report;
    this.currentStepIndex = TITRATION_STEPS.length - 1; // view_report

    return report;
  }
}

