import {
  MicroscopyParameters,
  MicroscopyTelemetry,
  SpecimenSlide,
} from "../types";
import { OBJECTIVE_LENSES, SPECIMEN_SLIDES } from "../data/microscopyData";

export class MicroscopyEngine {
  public computeTelemetry(params: MicroscopyParameters): MicroscopyTelemetry {
    const objective = OBJECTIVE_LENSES.find((o) => o.power === params.objective) || OBJECTIVE_LENSES[1];
    const specimen = SPECIMEN_SLIDES.find((s) => s.id === params.specimenId) || SPECIMEN_SLIDES[0];

    // Total Magnification: 10x Eyepiece * Objective Power
    const totalMagnification = params.objective * 10;

    // Field of View (FOV) in microns: FN = 20mm (20,000 um)
    const fieldOfViewUm = Math.round(20000 / params.objective);

    // Effective Numerical Aperture (NA)
    // At 100x, immersion oil (n = 1.515) is required to exceed NA = 1.00
    let effectiveNA = objective.na;
    if (params.objective === 100 && !params.hasImmersionOil) {
      effectiveNA = 0.85; // Severe diffraction degradation across air gap
    }

    // Abbe Optical Resolution Limit: delta = (0.61 * lambda) / NA
    // Reference wavelength lambda = 0.55 um (550 nm green light)
    const lambdaUm = 0.55;
    const resolutionLimitUm = Number(((0.61 * lambdaUm) / effectiveNA).toFixed(3));

    // Depth of Field (DOF) in microns: DOF = lambda / (NA^2) + e / (M * NA)
    // with e = 140 um eye resolution limit
    const dofTerm1 = lambdaUm / (effectiveNA * effectiveNA);
    const dofTerm2 = 140 / (totalMagnification * effectiveNA);
    const depthOfFieldUm = Number((dofTerm1 + dofTerm2).toFixed(2));

    // Current focal position and error
    const currentZUm = params.coarseFocusUm + params.fineFocusUm;
    const focalErrorUm = Number(Math.abs(currentZUm - specimen.optimalFocusZUm).toFixed(1));

    // Blur score: 0.0 = sharpest focus, 1.0 = completely out of focus
    // Blur sensitivity scales inversely with depth of field
    const normalizedFocalDistance = focalErrorUm / Math.max(0.5, depthOfFieldUm * 2.5);
    let focusBlurScore = Math.min(1.0, normalizedFocalDistance);
    if (params.objective === 100 && !params.hasImmersionOil) {
      // Lack of oil introduces spherical aberration blur floor
      focusBlurScore = Math.max(0.45, focusBlurScore);
    }
    focusBlurScore = Number(focusBlurScore.toFixed(3));

    // Illumination score (high power requires higher light lux)
    const minRequiredLight = params.objective === 100 ? 60 : params.objective === 40 ? 40 : 25;
    let illuminationScore = 1.0;
    if (params.lightIntensityPercent < minRequiredLight) {
      illuminationScore = params.lightIntensityPercent / minRequiredLight;
    } else if (params.lightIntensityPercent > 95 && params.objective <= 10) {
      illuminationScore = 0.75; // Glare washout at low power with excessive light
    }
    illuminationScore = Number(Math.max(0.05, Math.min(1.0, illuminationScore)).toFixed(2));

    // Contrast score: Abbe condenser and iris diaphragm
    // Optimal iris aperture is between 60% and 80%
    const irisDiff = Math.abs(params.irisAperturePercent - 70);
    const condenserDiff = Math.abs(params.condenserHeightPercent - 85);
    const contrastScore = Number(
      Math.max(0.2, 1.0 - (irisDiff * 0.008 + condenserDiff * 0.005)).toFixed(2)
    );

    // Is image considered optimal for recording/cytological analysis
    const isOptimalImage =
      focusBlurScore <= 0.22 &&
      illuminationScore >= 0.6 &&
      contrastScore >= 0.6 &&
      (params.objective !== 100 || params.hasImmersionOil);

    // Visible features based on magnification and blur
    const activeFeaturesVisible: string[] = [];
    if (focusBlurScore < 0.6) {
      specimen.features.forEach((feature, idx) => {
        // Low power reveals macro features, high power reveals sub-cellular organelles
        if (params.objective <= 10 && idx < 2) {
          activeFeaturesVisible.push(feature);
        } else if (params.objective >= 40 && idx >= 1) {
          activeFeaturesVisible.push(feature);
        } else if (params.objective === 100 && isOptimalImage) {
          activeFeaturesVisible.push(feature);
        }
      });
    }

    return {
      totalMagnification,
      effectiveNA,
      resolutionLimitUm,
      fieldOfViewUm,
      depthOfFieldUm,
      focalErrorUm,
      focusBlurScore,
      contrastScore,
      illuminationScore,
      isOptimalImage,
      activeFeaturesVisible,
    };
  }

  /**
   * Procedural Cytology Renderer for Eyepiece Viewfinder and 3D Monitor
   */
  public renderEyepieceCanvas(
    canvas: HTMLCanvasElement,
    params: MicroscopyParameters,
    telemetry: MicroscopyTelemetry
  ): void {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = width * 0.46;

    ctx.save();

    // 1. Clear background
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    // 2. Circular Eyepiece Aperture Clip
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.clip();

    // 3. Field Illumination Background based on Filter Mode & Light
    const lux = (params.lightIntensityPercent / 100) * telemetry.illuminationScore;
    if (params.filterMode === "darkfield") {
      ctx.fillStyle = "#030712";
    } else if (params.filterMode === "fluorescence_gfp") {
      ctx.fillStyle = "#021c11";
    } else if (params.filterMode === "fluorescence_dapi") {
      ctx.fillStyle = "#050b1e";
    } else {
      // Standard brightfield
      const r = Math.round(245 * lux);
      const g = Math.round(242 * lux);
      const b = Math.round(230 * lux);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    }
    ctx.fillRect(0, 0, width, height);

    // 4. Specimen Rendering (translated by stage X/Y)
    ctx.save();
    // Blur simulation
    const blurPx = Math.round(telemetry.focusBlurScore * 18);
    if (blurPx > 0) {
      ctx.filter = `blur(${blurPx}px)`;
    }

    const scaleFactor = params.objective / 10;
    const offsetX = (params.stageXUm / 500) * 80;
    const offsetY = (params.stageYUm / 500) * 80;

    ctx.translate(centerX + offsetX, centerY + offsetY);
    ctx.scale(scaleFactor, scaleFactor);

    // Render biological cells
    switch (params.specimenId) {
      case "onion_epidermis":
        this.drawOnionCells(ctx, params.filterMode);
        break;
      case "cheek_epithelial":
        this.drawCheekCells(ctx, params.filterMode);
        break;
      case "elodea_leaf":
        this.drawElodeaCells(ctx, params.filterMode);
        break;
      case "blood_smear":
        this.drawBloodSmear(ctx, params.filterMode);
        break;
    }

    ctx.restore();

    // 5. Optical Vignetting & Chromatic Aberration around lens perimeter
    const grad = ctx.createRadialGradient(
      centerX,
      centerY,
      radius * 0.75,
      centerX,
      centerY,
      radius
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.85, "rgba(0,0,0,0.3)");
    grad.addColorStop(1, "rgba(0,0,0,0.85)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 6. Calibrated Reticle Micrometer Scale (if enabled)
    if (params.reticleScaleEnabled && params.filterMode !== "darkfield") {
      this.drawReticleMicrometer(ctx, centerX, centerY, radius, telemetry.fieldOfViewUm);
    }

    ctx.restore();

    // 7. Outer Black Field Stop Ring with Bevel
    ctx.save();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = width * 0.08;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + width * 0.04, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawOnionCells(ctx: CanvasRenderingContext2D, mode: string) {
    const cellWidth = 140;
    const cellHeight = 50;

    for (let row = -5; row <= 5; row++) {
      const stagger = (row % 2) * (cellWidth * 0.5);
      for (let col = -4; col <= 4; col++) {
        const x = col * cellWidth + stagger;
        const y = row * cellHeight;

        // Cell Wall
        ctx.strokeStyle = mode === "fluorescence_gfp" ? "#22c55e" : "#854d0e";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, cellWidth - 4, cellHeight - 4);

        // Vacuole shading
        ctx.fillStyle =
          mode === "fluorescence_gfp"
            ? "rgba(34, 197, 94, 0.08)"
            : "rgba(254, 240, 138, 0.25)";
        ctx.fillRect(x + 2, y + 2, cellWidth - 8, cellHeight - 8);

        // Nucleus
        const nucX = x + cellWidth * 0.7;
        const nucY = y + cellHeight * 0.5;
        ctx.beginPath();
        ctx.arc(nucX, nucY, 9, 0, Math.PI * 2);
        ctx.fillStyle =
          mode === "fluorescence_dapi"
            ? "#38bdf8"
            : mode === "fluorescence_gfp"
            ? "#16a34a"
            : "#1e3a8a";
        ctx.fill();

        // Nucleolus inside nucleus
        ctx.beginPath();
        ctx.arc(nucX + 2, nucY - 1, 3, 0, Math.PI * 2);
        ctx.fillStyle = mode === "fluorescence_dapi" ? "#ffffff" : "#0f172a";
        ctx.fill();
      }
    }
  }

  private drawCheekCells(ctx: CanvasRenderingContext2D, mode: string) {
    const cells = [
      { x: -35, y: -25, r: 42, rot: 0.3 },
      { x: 45, y: 30, r: 48, rot: -0.4 },
      { x: -50, y: 70, r: 38, rot: 0.8 },
      { x: 60, y: -75, r: 44, rot: 1.2 },
      { x: 0, y: 110, r: 40, rot: -0.6 },
    ];

    cells.forEach((cell) => {
      ctx.save();
      ctx.translate(cell.x, cell.y);
      ctx.rotate(cell.rot);

      // Irregular polygonal plasma membrane
      ctx.beginPath();
      const points = 8;
      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const radiusJitter = cell.r * (0.85 + Math.sin(i * 3 + cell.rot) * 0.15);
        const px = Math.cos(angle) * radiusJitter;
        const py = Math.sin(angle) * radiusJitter * 0.8;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Cytoplasm
      ctx.fillStyle =
        mode === "fluorescence_gfp"
          ? "rgba(34, 197, 94, 0.25)"
          : mode === "fluorescence_dapi"
          ? "rgba(56, 189, 248, 0.1)"
          : "rgba(147, 197, 253, 0.4)";
      ctx.fill();

      ctx.strokeStyle =
        mode === "fluorescence_gfp"
          ? "#4ade80"
          : mode === "fluorescence_dapi"
          ? "#38bdf8"
          : "#2563eb";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Granular cytoplasm micro-dots
      for (let d = 0; d < 18; d++) {
        const dotAngle = (d / 18) * Math.PI * 2;
        const dotR = (d % 3 + 1) * 8;
        const dx = Math.cos(dotAngle) * dotR;
        const dy = Math.sin(dotAngle) * dotR * 0.7;
        ctx.fillStyle = "rgba(30, 64, 175, 0.35)";
        ctx.fillRect(dx, dy, 1.5, 1.5);
      }

      // Central Stained Nucleus
      ctx.beginPath();
      ctx.arc(3, -2, 7.5, 0, Math.PI * 2);
      ctx.fillStyle =
        mode === "fluorescence_dapi"
          ? "#60a5fa"
          : mode === "fluorescence_gfp"
          ? "#15803d"
          : "#1e3a8a";
      ctx.fill();

      ctx.restore();
    });
  }

  private drawElodeaCells(ctx: CanvasRenderingContext2D, mode: string) {
    const colWidth = 65;
    const rowHeight = 120;

    for (let c = -4; c <= 4; c++) {
      for (let r = -3; r <= 3; r++) {
        const x = c * colWidth;
        const y = r * rowHeight;

        // Rigid Plant Cell Wall
        ctx.strokeStyle = mode === "fluorescence_gfp" ? "#4ade80" : "#166534";
        ctx.lineWidth = 3.5;
        ctx.strokeRect(x, y, colWidth - 4, rowHeight - 4);

        // Cytoplasm vacuolar pocket
        ctx.fillStyle =
          mode === "fluorescence_gfp"
            ? "rgba(34, 197, 94, 0.15)"
            : "rgba(220, 252, 231, 0.45)";
        ctx.fillRect(x + 3, y + 3, colWidth - 10, rowHeight - 10);

        // Chloroplasts circulating around cell periphery (Cyclosis)
        const chloroCount = 12;
        for (let k = 0; k < chloroCount; k++) {
          const t = (k / chloroCount) * Math.PI * 2;
          const cx = x + (colWidth - 4) / 2 + Math.cos(t) * (colWidth * 0.35);
          const cy = y + (rowHeight - 4) / 2 + Math.sin(t) * (rowHeight * 0.4);

          ctx.beginPath();
          ctx.ellipse(cx, cy, 5.5, 3.8, t, 0, Math.PI * 2);
          ctx.fillStyle =
            mode === "fluorescence_gfp"
              ? "#22c55e"
              : mode === "darkfield"
              ? "#86efac"
              : "#15803d";
          ctx.fill();
        }
      }
    }
  }

  private drawBloodSmear(ctx: CanvasRenderingContext2D, mode: string) {
    // 1. Erythrocytes (Red Blood Cells)
    const rbcRadius = 10;
    const count = 45;
    for (let i = 0; i < count; i++) {
      const angle = i * 2.399; // Golden angle
      const dist = Math.sqrt(i) * 28;
      const x = Math.cos(angle) * dist;
      const y = Math.sin(angle) * dist;

      // RBC outer disc
      ctx.beginPath();
      ctx.arc(x, y, rbcRadius, 0, Math.PI * 2);
      ctx.fillStyle =
        mode === "fluorescence_gfp"
          ? "rgba(34, 197, 94, 0.3)"
          : mode === "darkfield"
          ? "rgba(244, 63, 94, 0.6)"
          : "#fda4af";
      ctx.fill();
      ctx.strokeStyle = mode === "darkfield" ? "#ffffff" : "#f43f5e";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Central Pallor (thinned biconcave center)
      ctx.beginPath();
      ctx.arc(x, y, rbcRadius * 0.42, 0, Math.PI * 2);
      ctx.fillStyle =
        mode === "darkfield" ? "rgba(0,0,0,0.5)" : "#ffe4e6";
      ctx.fill();
    }

    // 2. Multilobed Neutrophil Granulocyte
    ctx.save();
    ctx.translate(35, -45);
    // Outer cell body
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle =
      mode === "fluorescence_dapi" ? "rgba(96, 165, 250, 0.2)" : "#f3e8ff";
    ctx.fill();
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3 Lobed segmented nucleus
    const lobes = [
      { x: -5, y: -5, r: 6 },
      { x: 6, y: -3, r: 5.5 },
      { x: 1, y: 7, r: 6.2 },
    ];
    lobes.forEach((l) => {
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fillStyle =
        mode === "fluorescence_dapi" ? "#60a5fa" : "#6b21a8";
      ctx.fill();
    });
    // Chromatin bridges connecting lobes
    ctx.strokeStyle = mode === "fluorescence_dapi" ? "#60a5fa" : "#6b21a8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(6, -3);
    ctx.lineTo(1, 7);
    ctx.stroke();
    ctx.restore();

    // 3. Compact Lymphocyte
    ctx.save();
    ctx.translate(-55, 30);
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#e0e7ff";
    ctx.fill();
    // Large round nucleus taking up almost whole cell
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle =
      mode === "fluorescence_dapi" ? "#3b82f6" : "#4338ca";
    ctx.fill();
    ctx.restore();
  }

  private drawReticleMicrometer(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    fieldOfViewUm: number
  ) {
    ctx.save();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
    ctx.lineWidth = 1;

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.85, cy);
    ctx.lineTo(cx + radius * 0.85, cy);
    ctx.moveTo(cx, cy - radius * 0.85);
    ctx.lineTo(cx, cy + radius * 0.85);
    ctx.stroke();

    // Horizontal Scale Ticks (10 subdivisions)
    const tickSpan = radius * 1.4;
    const tickStartX = cx - tickSpan / 2;
    const ticks = 20;
    const tickStep = tickSpan / ticks;

    for (let i = 0; i <= ticks; i++) {
      const tx = tickStartX + i * tickStep;
      const isMajor = i % 5 === 0;
      const tickH = isMajor ? 12 : 6;

      ctx.beginPath();
      ctx.moveTo(tx, cy - tickH);
      ctx.lineTo(tx, cy + tickH);
      ctx.stroke();
    }

    // Scale Label in Bottom Left
    const barUm = fieldOfViewUm >= 1000 ? 500 : fieldOfViewUm >= 400 ? 100 : 50;
    const barPx = (barUm / fieldOfViewUm) * (radius * 2);

    const barX = cx - radius * 0.65;
    const barY = cy + radius * 0.72;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(barX, barY, barPx, 4);

    ctx.font = "bold 12px monospace";
    ctx.fillStyle = "#0f172a";
    ctx.fillText(`${barUm} µm`, barX, barY - 6);

    ctx.restore();
  }
}

