import {
  FlameWorkflowStep,
  SaltSample,
  FlameTestRecord,
  FlameTestReport,
} from "../types";
import { FLAME_WORKFLOW_STEPS, SALT_SAMPLES } from "../data/flameTestData";

export class FlameTestWorkflowManager {
  private static instance: FlameTestWorkflowManager;
  private currentStepIndex: number = 0;
  private records: FlameTestRecord[] = [];
  private unknownSampleId: string = "salt-cu"; // Default unknown can be randomized
  private startTime: number = Date.now();

  private constructor() {
    this.reset();
  }

  public static getInstance(): FlameTestWorkflowManager {
    if (!FlameTestWorkflowManager.instance) {
      FlameTestWorkflowManager.instance = new FlameTestWorkflowManager();
    }
    return FlameTestWorkflowManager.instance;
  }

  public reset(): void {
    this.currentStepIndex = 0;
    this.records = [];
    this.startTime = Date.now();

    // Select a deterministic unknown sample for student discovery
    const sampleKeys = ["salt-cu", "salt-sr", "salt-ba", "salt-k", "salt-na", "salt-ca", "salt-li"];
    const randomIndex = Math.floor(Math.random() * sampleKeys.length);
    this.unknownSampleId = sampleKeys[randomIndex] || "salt-cu";
  }

  public getCurrentStep(): FlameWorkflowStep {
    return FLAME_WORKFLOW_STEPS[this.currentStepIndex] || FLAME_WORKFLOW_STEPS[0];
  }

  public getCurrentStepIndex(): number {
    return this.currentStepIndex;
  }

  public getTotalSteps(): number {
    return FLAME_WORKFLOW_STEPS.length;
  }

  public advanceStep(): boolean {
    if (this.currentStepIndex < FLAME_WORKFLOW_STEPS.length - 1) {
      this.currentStepIndex++;
      return true;
    }
    return false;
  }

  public setStepIndex(index: number): void {
    if (index >= 0 && index < FLAME_WORKFLOW_STEPS.length) {
      this.currentStepIndex = index;
    }
  }

  public getUnknownSample(): SaltSample {
    return SALT_SAMPLES[this.unknownSampleId] || SALT_SAMPLES["salt-cu"];
  }

  public recordTest(record: FlameTestRecord): void {
    this.records.push(record);
  }

  public getRecords(): FlameTestRecord[] {
    return [...this.records];
  }

  public evaluateReport(
    studentName: string,
    hypothesizedCationSymbol: string
  ): FlameTestReport {
    const unknown = this.getUnknownSample();
    const isCorrect =
      hypothesizedCationSymbol.trim().toUpperCase() ===
        unknown.cationSymbol.toUpperCase() ||
      hypothesizedCationSymbol.trim().toLowerCase() ===
        unknown.cation.toLowerCase();

    // Calculate score based on accuracy, number of tests conducted, and spectroscopy usage
    let score = isCorrect ? 70 : 30;
    if (this.records.length >= 3) score += 15;
    const usedSpectroscopy = this.records.some(
      (r) => r.spectroscopyLinesObserved.length > 0
    );
    if (usedSpectroscopy) score += 15;

    score = Math.min(100, Math.max(0, score));

    const report: FlameTestReport = {
      studentName: studentName.trim() || "OpenLabs Chemistry Scholar",
      experimentDate: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      unknownSampleId: this.unknownSampleId,
      identifiedCation: hypothesizedCationSymbol,
      isIdentificationCorrect: isCorrect,
      testedCount: this.records.length,
      testsRecorded: [...this.records],
      accuracyScore: score,
      completionTimeSec: Math.round((Date.now() - this.startTime) / 1000),
      certificateId: `FLAME-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
    };

    return report;
  }
}
