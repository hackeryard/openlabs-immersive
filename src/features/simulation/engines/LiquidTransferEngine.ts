import { LiquidTransferOptions, LiquidTransferResult, SolutionMixture } from "../types";
import { EquipmentEngine } from "./EquipmentEngine";
import { ChemicalStateEngine } from "./ChemicalStateEngine";
import { ObservationEngine } from "./ObservationEngine";

export class LiquidTransferEngine {
  private static instance: LiquidTransferEngine;
  private equipmentEngine: EquipmentEngine;
  private chemicalEngine: ChemicalStateEngine;
  private observationEngine: ObservationEngine;

  private constructor() {
    this.equipmentEngine = EquipmentEngine.getInstance();
    this.chemicalEngine = ChemicalStateEngine.getInstance();
    this.observationEngine = ObservationEngine.getInstance();
  }

  public static getInstance(): LiquidTransferEngine {
    if (!LiquidTransferEngine.instance) {
      LiquidTransferEngine.instance = new LiquidTransferEngine();
    }
    return LiquidTransferEngine.instance;
  }

  /**
   * Transfers a measured volume of liquid between source and destination vessels.
   * Maintains strict mass and mole conservation and updates chemical equilibria.
   */
  public transfer(options: LiquidTransferOptions): LiquidTransferResult {
    const { sourceVesselId, targetVesselId, volume, method } = options;

    if (volume <= 0) {
      return {
        success: false,
        volumeTransferred: 0,
        observations: [],
        error: "Transfer volume must be greater than zero.",
      };
    }

    const sourceVessel = this.equipmentEngine.getVessel(sourceVesselId);
    if (!sourceVessel) {
      return {
        success: false,
        volumeTransferred: 0,
        observations: [],
        error: `Source vessel '${sourceVesselId}' not found.`,
      };
    }

    const targetVessel = this.equipmentEngine.getVessel(targetVesselId);
    if (!targetVessel) {
      return {
        success: false,
        volumeTransferred: 0,
        observations: [],
        error: `Target vessel '${targetVesselId}' not found.`,
      };
    }

    // 1. Check source available liquid
    const sourceLiquid = sourceVessel.mixture;
    if (sourceLiquid.volume <= 0) {
      return {
        success: false,
        volumeTransferred: 0,
        observations: [],
        error: `Source vessel '${sourceVesselId}' is empty.`,
      };
    }

    const actualTransferVolume = Math.min(volume, sourceLiquid.volume);

    // 2. Check destination capacity limits
    const availableCapacity = targetVessel.capacity - targetVessel.mixture.volume;
    if (availableCapacity <= 0) {
      const overflowEvent = this.observationEngine.recordEvent({
        type: "capacity_overflow_prevented",
        message: `Capacity limit reached: ${targetVesselId} is completely full (${targetVessel.capacity} mL).`,
        sourceVesselId,
        targetVesselId,
      });

      return {
        success: false,
        volumeTransferred: 0,
        observations: [overflowEvent],
        error: `Cannot transfer: Target ${targetVesselId} is already at full capacity (${targetVessel.capacity} mL).`,
      };
    }

    const finalVolumeToTransfer = Math.min(actualTransferVolume, availableCapacity);
    const fraction = finalVolumeToTransfer / sourceLiquid.volume;

    // 3. Extract proportional aliquot of dissolved moles from source
    const transferredComponents: Record<string, number> = {};
    const remainingComponents: Record<string, number> = {};

    for (const [species, moles] of Object.entries(sourceLiquid.components)) {
      const molesTransferred = moles * fraction;
      transferredComponents[species] = molesTransferred;
      remainingComponents[species] = Math.max(0, moles - molesTransferred);
    }

    // Indicator transfer
    let transferredIndicator = null;
    let remainingIndicator = sourceLiquid.indicator;
    if (sourceLiquid.indicator) {
      const dropsTransferred = Math.max(1, Math.round(sourceLiquid.indicator.drops * fraction));
      transferredIndicator = {
        type: sourceLiquid.indicator.type,
        drops: dropsTransferred,
      };
      remainingIndicator = {
        type: sourceLiquid.indicator.type,
        drops: Math.max(0, sourceLiquid.indicator.drops - dropsTransferred),
      };
    }

    // Aliquot mixture to be delivered to destination
    const aliquotMixture: SolutionMixture = {
      volume: finalVolumeToTransfer,
      temperature: sourceLiquid.temperature,
      components: transferredComponents,
      pH: sourceLiquid.pH,
      pOH: sourceLiquid.pOH,
      indicator: transferredIndicator,
      color: sourceLiquid.color,
      opacity: sourceLiquid.opacity,
      isEquivalenceReached: false,
    };

    // 4. Update source mixture
    const remainingVolume = sourceLiquid.volume - finalVolumeToTransfer;
    sourceVessel.mixture = this.chemicalEngine.recalculateEquilibrium({
      ...sourceLiquid,
      volume: remainingVolume,
      components: remainingComponents,
      indicator: remainingIndicator,
    });

    // Record initial color of destination before mixing
    const prevColor = targetVessel.mixture.color;
    const prevPH = targetVessel.mixture.pH;

    // 5. Update target mixture
    const updatedTargetMixture = this.chemicalEngine.mixSolutions(targetVessel.mixture, aliquotMixture);
    targetVessel.mixture = updatedTargetMixture;

    // 6. Generate scientific observation events
    const observations = this.observationEngine.generateTransferObservations(
      sourceVesselId,
      targetVesselId,
      finalVolumeToTransfer,
      method,
      prevPH,
      updatedTargetMixture.pH,
      prevColor,
      updatedTargetMixture.color,
      updatedTargetMixture.isEquivalenceReached
    );

    return {
      success: true,
      volumeTransferred: parseFloat(finalVolumeToTransfer.toFixed(3)),
      observations,
    };
  }

  /**
   * Helper: Adds 2 drops of indicator directly into a reaction flask.
   */
  public addIndicator(
    flaskId: string,
    indicatorType: "phenolphthalein" | "methyl-orange",
    drops: number = 3
  ): LiquidTransferResult {
    return this.transfer({
      sourceVesselId: `bottle-${indicatorType}`,
      targetVesselId: flaskId,
      volume: drops * 0.05, // 1 drop ~= 0.05 mL
      method: "dropwise",
    });
  }

  /**
   * Helper: Fills burette with standard titrant (0.100 M HCl or NaOH) up to 50.0 mL mark.
   */
  public fillBurette(titrantSourceId: string = "bottle-hcl", volumeML: number = 50.0): LiquidTransferResult {
    return this.transfer({
      sourceVesselId: titrantSourceId,
      targetVesselId: "burette-50",
      volume: volumeML,
      method: "pour",
    });
  }

  /**
   * Helper: Uses pipette to draw 25.00 mL analyte and deliver into conical flask.
   */
  public pipetteToFlask(
    analyteSourceId: string = "bottle-naoh",
    flaskId: string = "flask-conical-250",
    volumeML: number = 25.00
  ): LiquidTransferResult {
    // Step 1: Draw from source into pipette
    const drawRes = this.transfer({
      sourceVesselId: analyteSourceId,
      targetVesselId: "pipette-25",
      volume: volumeML,
      method: "pipette",
    });

    if (!drawRes.success) return drawRes;

    // Step 2: Deliver from pipette into conical flask
    const deliverRes = this.transfer({
      sourceVesselId: "pipette-25",
      targetVesselId: flaskId,
      volume: drawRes.volumeTransferred,
      method: "pipette",
    });

    return {
      success: deliverRes.success,
      volumeTransferred: deliverRes.volumeTransferred,
      observations: [...drawRes.observations, ...deliverRes.observations],
      error: deliverRes.error,
    };
  }

  /**
   * Helper: Dispense controlled dropwise volume from mounted burette into conical flask.
   */
  public dispenseFromBurette(volumeML: number = 0.05, flaskId: string = "flask-conical-250"): LiquidTransferResult {
    return this.transfer({
      sourceVesselId: "burette-50",
      targetVesselId: flaskId,
      volume: volumeML,
      method: "dropwise",
    });
  }
}
