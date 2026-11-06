import { ObservationEvent, ObservationType } from "../types";

export class ObservationEngine {
  private static instance: ObservationEngine;
  private history: ObservationEvent[] = [];

  private constructor() {}

  public static getInstance(): ObservationEngine {
    if (!ObservationEngine.instance) {
      ObservationEngine.instance = new ObservationEngine();
    }
    return ObservationEngine.instance;
  }

  public reset(): void {
    this.history = [];
  }

  public getHistory(): ObservationEvent[] {
    return [...this.history];
  }

  public recordEvent(event: Omit<ObservationEvent, "id" | "timestamp">): ObservationEvent {
    const fullEvent: ObservationEvent = {
      ...event,
      id: `obs-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
    };
    this.history.unshift(fullEvent);
    if (this.history.length > 50) {
      this.history.pop();
    }
    return fullEvent;
  }

  public generateTransferObservations(
    sourceVesselId: string,
    targetVesselId: string,
    volumeML: number,
    method: string,
    prevPH: number,
    newPH: number,
    prevColor: string,
    newColor: string,
    isEquivalence: boolean
  ): ObservationEvent[] {
    const events: ObservationEvent[] = [];

    // 1. Transfer event
    events.push(
      this.recordEvent({
        type: "liquid_transferred",
        message: `Transferred ${volumeML.toFixed(2)} mL from ${sourceVesselId} to ${targetVesselId} via ${method}.`,
        sourceVesselId,
        targetVesselId,
        details: { volumeML, method },
      })
    );

    // 2. Color transition check
    if (prevColor !== newColor) {
      events.push(
        this.recordEvent({
          type: "color_change",
          message: `Liquid coloration shifted in ${targetVesselId} (pH ${prevPH.toFixed(2)} → ${newPH.toFixed(2)}).`,
          targetVesselId,
          details: { prevColor, newColor, prevPH, newPH },
        })
      );
    }

    // 3. Equivalence point detection
    if (isEquivalence) {
      events.push(
        this.recordEvent({
          type: "equivalence_point",
          message: `Stoichiometric Equivalence reached in ${targetVesselId} (pH 7.00, perfect neutralization).`,
          targetVesselId,
          details: { pH: newPH },
        })
      );
    }

    return events;
  }
}
