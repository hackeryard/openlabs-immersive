import { describe, it, expect } from "vitest";
import {
  MAIN_LOBBY_GATES,
  BIOLOGY_EXPERIMENT_DOORS,
  DEPARTMENT_WINGS,
} from "@/features/lobby/data/buildingDirectory";

describe("Biology Department Corridor & Workstation Directory", () => {
  it("should have an active Biology Gate in Main Lobby pointing to /biology", () => {
    const bioGate = MAIN_LOBBY_GATES.find((g) => g.id === "gate-biology");
    expect(bioGate).toBeDefined();
    expect(bioGate?.isAvailable).toBe(true);
    expect(bioGate?.status).toBe("active");
    expect(bioGate?.destinationUrl).toBe("/biology");
    expect(bioGate?.accentColor).toBe("#10b981");
  });

  it("should contain active Lab 301 Cellular Microscopy in Biology doors", () => {
    const lab301 = BIOLOGY_EXPERIMENT_DOORS.find((d) => d.id === "door-bio-301");
    expect(lab301).toBeDefined();
    expect(lab301?.isAvailable).toBe(true);
    expect(lab301?.destinationUrl).toBe("/biology/microscopy");
    expect(lab301?.code).toBe("Lab 301");
  });

  it("should contain planned future biology workstations", () => {
    const lab302 = BIOLOGY_EXPERIMENT_DOORS.find((d) => d.id === "door-bio-302");
    expect(lab302).toBeDefined();
    expect(lab302?.isAvailable).toBe(false);

    const lab303 = BIOLOGY_EXPERIMENT_DOORS.find((d) => d.id === "door-bio-303");
    expect(lab303).toBeDefined();
    expect(lab303?.isAvailable).toBe(false);
  });

  it("should provide an Exit door returning to Grand Atrium", () => {
    const exitDoor = BIOLOGY_EXPERIMENT_DOORS.find((d) => d.id === "door-bio-exit");
    expect(exitDoor).toBeDefined();
    expect(exitDoor?.isAvailable).toBe(true);
    expect(exitDoor?.destinationUrl).toBe("/");
  });

  it("should include Biology wing in DEPARTMENT_WINGS catalog", () => {
    const bioWing = DEPARTMENT_WINGS.find((w) => w.id === "biology");
    expect(bioWing).toBeDefined();
    expect(bioWing?.accentColor).toBe("#10b981");
  });
});

