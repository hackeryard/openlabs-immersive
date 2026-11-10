import { describe, it, expect, beforeEach } from "vitest";
import { OpticsEngine } from "@/features/optics/services/OpticsEngine";
import {
  DEFAULT_OPTICS_PARAMS,
  LASER_PRESETS,
} from "@/features/optics/data/opticsData";
import { useOpticsStore } from "@/features/optics/store/useOpticsStore";
import { OpticsParameters } from "@/features/optics/types";

describe("Laser Wave Optics & Diffraction Interference Feature", () => {
  let engine: OpticsEngine;

  beforeEach(() => {
    engine = OpticsEngine.getInstance();
    useOpticsStore.getState().resetExperiment();
  });

  describe("Physical Wavelength-to-Color (CIE 1931 Spectrum Conversion)", () => {
    it("should produce vibrant red RGB for Helium-Neon laser (632.8 nm)", () => {
      const rgb = engine.wavelengthToRgb(632.8);
      expect(rgb.r).toBeGreaterThan(200);
      expect(rgb.g).toBeLessThan(80);
      expect(rgb.b).toBeLessThan(80);
      expect(rgb.hex.toLowerCase()).toMatch(/^#[a-f0-9]{6}$/);
    });

    it("should produce bright green RGB for frequency-doubled Nd:YAG laser (532 nm)", () => {
      const rgb = engine.wavelengthToRgb(532.0);
      expect(rgb.g).toBeGreaterThan(200);
      expect(rgb.b).toBeLessThan(50);
    });

    it("should produce royal blue RGB for InGaN diode laser (450 nm)", () => {
      const rgb = engine.wavelengthToRgb(450.0);
      expect(rgb.b).toBeGreaterThan(200);
      expect(rgb.r).toBeLessThan(50);
    });

    it("should produce violet RGB for near-UV GaN laser (405 nm)", () => {
      const rgb = engine.wavelengthToRgb(405.0);
      expect(rgb.b).toBeGreaterThan(100);
      expect(rgb.r).toBeGreaterThan(80);
    });
  });

  describe("Young's Double-Slit Interference Theory (β = λD / d)", () => {
    it("should compute exact theoretical fringe width for standard parameters", () => {
      // lambda = 632.8 nm, D = 1.5 m, d = 0.20 mm
      // beta = (632.8e-9 * 1.5 / 0.20e-3) * 1e3 = 4.746 mm
      const analysis = engine.analyzePattern(DEFAULT_OPTICS_PARAMS);
      expect(analysis.fringeWidthMm).toBeCloseTo(4.746, 2);
    });

    it("should verify chromatic fringe width proportionality (β ∝ λ)", () => {
      const redParams: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        wavelengthNm: 632.8,
      };
      const blueParams: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        wavelengthNm: 450.0,
      };

      const redAnalysis = engine.analyzePattern(redParams);
      const blueAnalysis = engine.analyzePattern(blueParams);

      const observedRatio = redAnalysis.fringeWidthMm / blueAnalysis.fringeWidthMm;
      const theoreticalRatio = 632.8 / 450.0; // ~1.406

      expect(observedRatio).toBeCloseTo(theoreticalRatio, 2);
      expect(redAnalysis.fringeWidthMm).toBeGreaterThan(blueAnalysis.fringeWidthMm);
    });

    it("should demonstrate linear scaling with screen distance D (β ∝ D)", () => {
      const dist1Params: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        screenDistanceM: 1.0,
      };
      const dist2Params: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        screenDistanceM: 2.0,
      };

      const analysis1 = engine.analyzePattern(dist1Params);
      const analysis2 = engine.analyzePattern(dist2Params);

      expect(analysis2.fringeWidthMm).toBeCloseTo(analysis1.fringeWidthMm * 2, 2);
    });

    it("should demonstrate inverse scaling with slit separation d (β ∝ 1/d)", () => {
      const narrowSepParams: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        slitSpacingMm: 0.10,
      };
      const wideSepParams: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        slitSpacingMm: 0.20,
      };

      const narrowAnalysis = engine.analyzePattern(narrowSepParams);
      const wideAnalysis = engine.analyzePattern(wideSepParams);

      expect(narrowAnalysis.fringeWidthMm).toBeCloseTo(wideAnalysis.fringeWidthMm * 2, 2);
    });
  });

  describe("Single-Slit Fraunhofer Diffraction Envelope (W₀ = 2λD / a)", () => {
    it("should compute central maximum width twice as wide as secondary fringes", () => {
      const params: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        apertureMode: "single_slit",
        slitWidthMm: 0.04, // 40 um
        screenDistanceM: 1.5,
        wavelengthNm: 632.8,
      };

      const analysis = engine.analyzePattern(params);
      // W0 = 2 * lambda * D / a = 2 * 632.8e-9 * 1.5 / 0.04e-3 * 1e3 = 47.46 mm
      expect(analysis.centralMaxWidthMm).toBeCloseTo(47.46, 2);
      expect(analysis.firstDarkFringeMm).toBeCloseTo(23.73, 2);
    });

    it("should confirm narrowing the slit width broadens the diffraction pattern", () => {
      const wideSlitParams: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        apertureMode: "single_slit",
        slitWidthMm: 0.08,
      };
      const narrowSlitParams: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        apertureMode: "single_slit",
        slitWidthMm: 0.04,
      };

      const wideAnalysis = engine.analyzePattern(wideSlitParams);
      const narrowAnalysis = engine.analyzePattern(narrowSlitParams);

      expect(narrowAnalysis.centralMaxWidthMm).toBeCloseTo(wideAnalysis.centralMaxWidthMm * 2, 2);
    });
  });

  describe("Missing Orders Phenomenon (d = m · a)", () => {
    it("should correctly identify missing interference orders when d is an integer multiple of a", () => {
      // d = 0.20 mm, a = 0.05 mm -> d / a = 4.0
      // 4th and 8th order interference fringes must vanish
      const params: OpticsParameters = {
        ...DEFAULT_OPTICS_PARAMS,
        apertureMode: "double_slit",
        slitSpacingMm: 0.20,
        slitWidthMm: 0.05,
      };

      const analysis = engine.analyzePattern(params);
      expect(analysis.missingOrders).toContain(4);
      expect(analysis.missingOrders).toContain(8);
    });
  });

  describe("Zustand Store Reactive State Management", () => {
    it("should update wavelength and trigger texture version increment", () => {
      const store = useOpticsStore.getState();
      const initialVer = store.canvasVersion;

      store.setWavelength(532.0);
      expect(useOpticsStore.getState().params.wavelengthNm).toBe(532.0);
      expect(useOpticsStore.getState().canvasVersion).toBeGreaterThan(initialVer);
    });

    it("should switch aperture modes between double slit, single slit, and grating", () => {
      const store = useOpticsStore.getState();
      store.setApertureMode("single_slit");
      expect(useOpticsStore.getState().params.apertureMode).toBe("single_slit");

      store.setApertureMode("diffraction_grating");
      expect(useOpticsStore.getState().params.apertureMode).toBe("diffraction_grating");
    });

    it("should toggle laser state and calculate irradiance at detector", () => {
      const store = useOpticsStore.getState();
      expect(store.params.isLaserOn).toBe(true);
      expect(store.activeAnalysis.irradianceAtDetector).toBeGreaterThan(0);

      store.toggleLaser();
      expect(useOpticsStore.getState().params.isLaserOn).toBe(false);
      expect(useOpticsStore.getState().activeAnalysis.irradianceAtDetector).toBe(0);
    });

    it("should log experimental trials and complete protocol steps", () => {
      const store = useOpticsStore.getState();
      expect(store.trials.length).toBe(0);

      store.recordTrial("Test trial");
      expect(useOpticsStore.getState().trials.length).toBe(1);
      expect(useOpticsStore.getState().workflowSteps[0].isCompleted).toBe(true);
    });

    it("should reset experiment to baseline defaults", () => {
      const store = useOpticsStore.getState();
      store.setWavelength(405.0);
      store.recordTrial();

      expect(useOpticsStore.getState().params.wavelengthNm).toBe(405.0);
      expect(useOpticsStore.getState().trials.length).toBe(1);

      store.resetExperiment();
      expect(useOpticsStore.getState().params.wavelengthNm).toBe(632.8);
      expect(useOpticsStore.getState().trials.length).toBe(0);
    });
  });
});

