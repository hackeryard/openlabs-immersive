import {
  OpticsParameters,
  IntensitySamplePoint,
  FringeAnalysis,
} from "../types";

export class OpticsEngine {
  private static instance: OpticsEngine;

  private constructor() {}

  public static getInstance(): OpticsEngine {
    if (!OpticsEngine.instance) {
      OpticsEngine.instance = new OpticsEngine();
    }
    return OpticsEngine.instance;
  }

  /**
   * Converts optical wavelength (in nm) into an accurate physical RGB color hex string
   */
  public wavelengthToRgb(wavelengthNm: number): { r: number; g: number; b: number; hex: string } {
    let r = 0;
    let g = 0;
    let b = 0;

    const w = Math.max(380, Math.min(750, wavelengthNm));

    if (w >= 380 && w < 440) {
      r = -(w - 440) / (440 - 380);
      g = 0.0;
      b = 1.0;
    } else if (w >= 440 && w < 490) {
      r = 0.0;
      g = (w - 440) / (490 - 440);
      b = 1.0;
    } else if (w >= 490 && w < 510) {
      r = 0.0;
      g = 1.0;
      b = -(w - 510) / (510 - 490);
    } else if (w >= 510 && w < 580) {
      r = (w - 510) / (580 - 510);
      g = 1.0;
      b = 0.0;
    } else if (w >= 580 && w < 645) {
      r = 1.0;
      g = -(w - 645) / (645 - 580);
      b = 0.0;
    } else if (w >= 645 && w <= 750) {
      r = 1.0;
      g = 0.0;
      b = 0.0;
    }

    // Vision intensity fall-off at spectrum extremities (Purkinje/Scotopic curve)
    let factor = 1.0;
    if (w >= 380 && w < 420) {
      factor = 0.3 + (0.7 * (w - 380)) / (420 - 380);
    } else if (w >= 700 && w <= 750) {
      factor = 0.3 + (0.7 * (750 - w)) / (750 - 700);
    }

    const rByte = Math.round(255 * Math.pow(r * factor, 0.8));
    const gByte = Math.round(255 * Math.pow(g * factor, 0.8));
    const bByte = Math.round(255 * Math.pow(b * factor, 0.8));

    const hex = `#${rByte.toString(16).padStart(2, "0")}${gByte
      .toString(16)
      .padStart(2, "0")}${bByte.toString(16).padStart(2, "0")}`;

    return { r: rByte, g: gByte, b: bByte, hex };
  }

  /**
   * Computes normalized sinc(u) = sin(u)/u with high numeric stability
   */
  private sinc(u: number): number {
    if (Math.abs(u) < 1e-7) return 1.0;
    return Math.sin(u) / u;
  }

  /**
   * Computes intensity at a specific transverse coordinate y on the screen
   */
  public computePointIntensity(
    yMm: number,
    params: OpticsParameters
  ): { netIntensity: number; envelope: number; interference: number } {
    if (!params.isLaserOn) {
      return { netIntensity: 0, envelope: 0, interference: 0 };
    }

    const y = yMm * 1e-3; // mm to meters
    const lambda = params.wavelengthNm * 1e-9; // nm to meters
    const a = params.slitWidthMm * 1e-3; // mm to meters
    const D = params.screenDistanceM; // meters

    // Single-slit diffraction parameter beta = pi * a * y / (lambda * D)
    const beta = (Math.PI * a * y) / (lambda * D);
    const envelope = Math.pow(this.sinc(beta), 2);

    let interference = 1.0;

    if (params.apertureMode === "double_slit") {
      const d = params.slitSpacingMm * 1e-3; // mm to meters
      // Double-slit phase alpha = pi * d * y / (lambda * D)
      const alpha = (Math.PI * d * y) / (lambda * D);
      interference = Math.pow(Math.cos(alpha), 2);
    } else if (params.apertureMode === "diffraction_grating") {
      // Grating pitch d = 1mm / N lines/mm
      const d = (1.0 / (params.gratingLinesPerMm * 1000)); // meters
      const alpha = (Math.PI * d * y) / (lambda * D);
      const N_eff = 14; // effective coherent illuminated slits in laser beam spot

      if (Math.abs(Math.sin(alpha)) < 1e-5) {
        interference = 1.0;
      } else {
        const num = Math.sin(N_eff * alpha);
        const den = N_eff * Math.sin(alpha);
        interference = Math.pow(num / den, 2);
      }
    } else {
      // Single slit mode: pure Fraunhofer diffraction
      interference = 1.0;
    }

    const netIntensity = envelope * interference;
    return { netIntensity, envelope, interference };
  }

  /**
   * Analyzes the interference pattern and calculates theoretical values
   */
  public analyzePattern(params: OpticsParameters): FringeAnalysis {
    const lambda = params.wavelengthNm * 1e-9;
    const a = params.slitWidthMm * 1e-3;
    const D = params.screenDistanceM;

    // Slit separation d (in meters)
    let d = params.slitSpacingMm * 1e-3;
    if (params.apertureMode === "diffraction_grating") {
      d = 1.0 / (params.gratingLinesPerMm * 1000);
    }

    // Fringe width beta = lambda * D / d (in mm)
    const fringeWidthMm = (lambda * D / d) * 1e3;

    // Central diffraction max width W0 = 2 * lambda * D / a (in mm)
    const centralMaxWidthMm = (2 * lambda * D / a) * 1e3;
    const firstDarkFringeMm = (lambda * D / a) * 1e3;

    // Missing orders: m = d / a
    const missingOrders: number[] = [];
    if (params.apertureMode === "double_slit" && a > 0) {
      const ratio = d / a;
      const nearestInt = Math.round(ratio);
      if (Math.abs(ratio - nearestInt) < 0.05 && nearestInt >= 1 && nearestInt <= 12) {
        missingOrders.push(nearestInt, nearestInt * 2);
      }
    }

    // Irradiance at photodetector position
    const pt = this.computePointIntensity(params.photodetectorPositionMm, params);
    const maxPowerDensity = (params.laserPowerMw / 1.5); // approximate peak irradiance
    const irradianceAtDetector = Number((pt.netIntensity * maxPowerDensity).toFixed(3));

    // Sample across screen range [-30 mm, +30 mm] for graphs
    const samples: IntensitySamplePoint[] = [];
    const spanMm = 30.0;
    const stepMm = 0.2; // 301 points

    for (let yMm = -spanMm; yMm <= spanMm; yMm += stepMm) {
      const res = this.computePointIntensity(yMm, params);
      samples.push({
        yMm: Number(yMm.toFixed(2)),
        intensity: Number(res.netIntensity.toFixed(4)),
        envelopeIntensity: Number(res.envelope.toFixed(4)),
        interferenceIntensity: Number(res.interference.toFixed(4)),
      });
    }

    return {
      fringeWidthMm: Number(fringeWidthMm.toFixed(3)),
      centralMaxWidthMm: Number(centralMaxWidthMm.toFixed(3)),
      firstDarkFringeMm: Number(firstDarkFringeMm.toFixed(3)),
      missingOrders,
      irradianceAtDetector,
      samples,
    };
  }

  /**
   * Renders realistic photographic interference fringes onto an HTML Canvas texture
   */
  public renderScreenCanvas(canvas: HTMLCanvasElement, params: OpticsParameters): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Screen backdrop (matte white laboratory projection surface)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Subtle brushed screen texture
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(8, 8, width - 16, height - 16);

    // Metric millimeter scale ticks across the bottom
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";

    const spanMm = 30.0; // -30mm to +30mm
    const screenCenterY = height / 2;

    for (let mm = -30; mm <= 30; mm += 1) {
      const x = ((mm + spanMm) / (spanMm * 2)) * width;
      const isMajor = mm % 5 === 0;
      const tickHeight = isMajor ? 18 : 8;

      ctx.beginPath();
      ctx.moveTo(x, height - 24);
      ctx.lineTo(x, height - 24 - tickHeight);
      ctx.stroke();

      if (isMajor) {
        ctx.fillText(`${mm}mm`, x, height - 8);
      }
    }

    // If laser is OFF, show blank screen with scale
    if (!params.isLaserOn) {
      ctx.fillStyle = "#64748b";
      ctx.font = "italic 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("LASER POWER OFF — PRESS POWER BUTTON TO EMIT BEAM", width / 2, screenCenterY);
      return;
    }

    // Monochromatic Laser Color
    const rgb = this.wavelengthToRgb(params.wavelengthNm);

    // Draw horizontal laser fringe pattern
    // Compute column by column intensity along X
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Vertical fringe band height (~140px tall band in center of screen)
    const bandHalfHeight = 70;

    for (let px = 0; px < width; px++) {
      // Map pixel x to millimeter coordinate
      const yMm = ((px / width) * 2 - 1) * spanMm;
      const pt = this.computePointIntensity(yMm, params);
      const intensity = pt.netIntensity;

      for (let py = screenCenterY - bandHalfHeight; py <= screenCenterY + bandHalfHeight; py++) {
        if (py < 0 || py >= height) continue;

        // Gaussian vertical beam profile
        const dy = (py - screenCenterY) / (bandHalfHeight * 0.65);
        const verticalFade = Math.exp(-dy * dy);
        const finalIntensity = Math.min(1.0, intensity * verticalFade * 1.35);

        if (finalIntensity > 0.005) {
          const index = (py * width + px) * 4;
          // Additive / blend laser light onto white screen
          data[index] = Math.round(data[index] * (1 - finalIntensity) + rgb.r * finalIntensity);
          data[index + 1] = Math.round(data[index + 1] * (1 - finalIntensity) + rgb.g * finalIntensity);
          data[index + 2] = Math.round(data[index + 2] * (1 - finalIntensity) + rgb.b * finalIntensity);
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Overlay Crosshair at photodetector micrometer position
    const detectorX = ((params.photodetectorPositionMm + spanMm) / (spanMm * 2)) * width;
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(detectorX, 20);
    ctx.lineTo(detectorX, height - 40);
    ctx.stroke();
    ctx.setLineDash([]);

    // Detector badge
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(detectorX - 40, 6, 80, 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px monospace";
    ctx.fillText(`${params.photodetectorPositionMm.toFixed(1)}mm`, detectorX, 20);
  }
}

