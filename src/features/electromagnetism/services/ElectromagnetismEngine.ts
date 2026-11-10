import {
  ElectromagnetismParameters,
  InductionTelemetry,
} from "../types";

export class ElectromagnetismEngine {
  private static instance: ElectromagnetismEngine;

  private constructor() {}

  public static getInstance(): ElectromagnetismEngine {
    if (!ElectromagnetismEngine.instance) {
      ElectromagnetismEngine.instance = new ElectromagnetismEngine();
    }
    return ElectromagnetismEngine.instance;
  }

  /**
   * Calculates instantaneous induction telemetry for a given state
   */
  public computeTelemetry(
    params: ElectromagnetismParameters,
    tSeconds: number,
    manualPos?: number,
    manualVel?: number
  ): InductionTelemetry {
    const {
      mode,
      coil,
      magnetStrengthTesla,
      magnetPolarity,
      magnetVelocityMs,
      hasIronCore,
      ironCorePermeability,
      dynamoRpm,
      loadResistanceOhm,
      isOscillating,
    } = params;

    const muR = hasIronCore ? ironCorePermeability : 1.0;
    const polaritySign = magnetPolarity === "north_first" ? 1.0 : -1.0;
    const N = coil.turns;
    const R = coil.radiusM;
    const coilArea = Math.PI * R * R;
    const rTotal = coil.resistanceOhm + loadResistanceOhm;

    let magnetPosZ = 0;
    let fluxWb = 0;
    let dFluxDt = 0;
    let inducedEmfV = 0;
    let frequencyHz = 0;
    let peakEmfV = 0;

    if (mode === "bar_magnet") {
      // Transit or oscillation position
      if (manualPos !== undefined) {
        magnetPosZ = manualPos;
        const v = manualVel !== undefined ? manualVel : 0;
        // z-derivative of flux
        const denominator = Math.pow(magnetPosZ * magnetPosZ + R * R, 2.5);
        const dPhiDz = -3 * Math.PI * magnetStrengthTesla * muR * Math.pow(R, 5) * (magnetPosZ / (denominator || 0.001));
        dFluxDt = polaritySign * dPhiDz * v;
      } else if (isOscillating) {
        // Sinusoidal oscillation in and out of coil
        const amplitude = 0.16; // +/- 16cm
        const freq = (magnetVelocityMs / (4 * amplitude)); // Hz
        const omega = 2 * Math.PI * freq;
        frequencyHz = Number(freq.toFixed(2));

        magnetPosZ = amplitude * Math.sin(omega * tSeconds);
        const v = amplitude * omega * Math.cos(omega * tSeconds);

        const denominator = Math.pow(magnetPosZ * magnetPosZ + R * R, 2.5);
        const dPhiDz = -3 * Math.PI * magnetStrengthTesla * muR * Math.pow(R, 5) * (magnetPosZ / (denominator || 0.001));
        dFluxDt = polaritySign * dPhiDz * v;
      } else {
        // Static position at center
        magnetPosZ = 0;
        dFluxDt = 0;
      }

      // Magnetic flux through coil: Phi = pi * B0 * mu_r * R^5 / (z^2 + R^2)^1.5
      const fluxDenom = Math.pow(magnetPosZ * magnetPosZ + R * R, 1.5);
      fluxWb = polaritySign * Math.PI * magnetStrengthTesla * muR * Math.pow(R, 5) / (fluxDenom || 0.001);

      // Faraday's Law: EMF = -N * dFlux/dt
      inducedEmfV = -N * dFluxDt;
      peakEmfV = Math.abs(inducedEmfV);
    } else {
      // AC Dynamo Mode
      const rpm = dynamoRpm;
      const omega = (2 * Math.PI * rpm) / 60;
      frequencyHz = Number((rpm / 60).toFixed(1));

      // Peak EMF: E_peak = N * muR * B * A * omega
      peakEmfV = Number((N * muR * magnetStrengthTesla * coilArea * omega * 0.15).toFixed(3));
      fluxWb = Number((muR * magnetStrengthTesla * coilArea * Math.cos(omega * tSeconds)).toFixed(4));
      inducedEmfV = Number((peakEmfV * Math.sin(omega * tSeconds)).toFixed(3));
      dFluxDt = -inducedEmfV / (N || 1);
    }

    // Circuit quantities
    const inducedCurrentA = Number((inducedEmfV / (rTotal || 1)).toFixed(4));
    const electricalPowerW = Number((Math.pow(inducedCurrentA, 2) * loadResistanceOhm).toFixed(4));

    // Galvanometer deflection: map current to degrees (-45° to +45°)
    const galvoSensitivity = 180; // deg per Ampere
    const deflectionRaw = inducedCurrentA * galvoSensitivity;
    const galvanometerDeflectionDeg = Math.max(-45, Math.min(45, Number(deflectionRaw.toFixed(1))));

    // Bulb luminosity: thermal glow scales with power
    const ratedPowerW = 2.5;
    const bulbLuminosity = Number(Math.min(1.0, Math.pow(electricalPowerW / ratedPowerW, 0.65)).toFixed(3));

    // Generate waveform sample history for oscilloscope
    const waveformSamples: Array<{ tMs: number; emf: number; flux: number }> = [];
    const sampleCount = 60;
    const windowMs = mode === "ac_dynamo" ? (frequencyHz > 0 ? (1000 / frequencyHz) * 2 : 200) : 300;
    const dtMs = windowMs / sampleCount;

    for (let i = 0; i < sampleCount; i++) {
      const sampleT = tSeconds - ((sampleCount - i) * dtMs) / 1000;
      if (mode === "ac_dynamo") {
        const omega = (2 * Math.PI * dynamoRpm) / 60;
        const sEmf = peakEmfV * Math.sin(omega * sampleT);
        const sFlux = muR * magnetStrengthTesla * coilArea * Math.cos(omega * sampleT);
        waveformSamples.push({
          tMs: Number((i * dtMs).toFixed(1)),
          emf: Number(sEmf.toFixed(3)),
          flux: Number((sFlux * 1e3).toFixed(3)),
        });
      } else {
        // Simulated gaussian transit pulse
        const pulseWidth = 0.08;
        const tau = sampleT % 1.5 - 0.75;
        const sEmf = peakEmfV * (-tau / pulseWidth) * Math.exp(-Math.pow(tau / pulseWidth, 2));
        waveformSamples.push({
          tMs: Number((i * dtMs).toFixed(1)),
          emf: Number(sEmf.toFixed(3)),
          flux: Number((fluxWb * 1e3).toFixed(3)),
        });
      }
    }

    return {
      magnetPositionZ: Number(magnetPosZ.toFixed(3)),
      magneticFluxWb: Number(fluxWb.toFixed(5)),
      dFluxDt: Number(dFluxDt.toFixed(4)),
      inducedEmfV: Number(inducedEmfV.toFixed(3)),
      inducedCurrentA,
      galvanometerDeflectionDeg,
      electricalPowerW,
      bulbLuminosity,
      peakEmfV: Number(peakEmfV.toFixed(3)),
      frequencyHz,
      waveformSamples,
    };
  }
}

