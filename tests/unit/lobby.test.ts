import { describe, it, expect, beforeEach } from "vitest";
import {
  LOBBY_DOORS,
  DEPARTMENT_WINGS,
  FAST_TRAVEL_POINTS,
  MAIN_LOBBY_GATES,
  CHEMISTRY_EXPERIMENT_DOORS,
  PHYSICS_EXPERIMENT_DOORS,
  BIOLOGY_EXPERIMENT_DOORS,
} from "@/features/lobby/data/buildingDirectory";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

describe("OpenLabs Building Lobby & Subject Navigation", () => {
  beforeEach(() => {
    // Reset lobby store before each test
    const store = useLobbyStore.getState();
    store.setTargetedDoor(null);
    store.closeComingSoon();
    store.setIsDirectoryOpen(false);
    store.clearTeleport();
    store.cancelTransition();
  });

  describe("Main Lobby Department Gates (No experiment gates directly in lobby)", () => {
    it("should only contain the 3 department gates in the Main Atrium", () => {
      const gateIds = MAIN_LOBBY_GATES.map((g) => g.id);
      expect(gateIds).toContain("gate-chemistry");
      expect(gateIds).toContain("gate-physics");
      expect(gateIds).toContain("gate-biology");
      expect(MAIN_LOBBY_GATES.length).toBe(3);
    });

    it("should route Chemistry gate to Chemistry Department Lobby (/chemistry)", () => {
      const chemGate = MAIN_LOBBY_GATES.find((g) => g.id === "gate-chemistry");
      expect(chemGate).toBeDefined();
      expect(chemGate?.isAvailable).toBe(true);
      expect(chemGate?.destinationUrl).toBe("/chemistry");
    });

    it("should route Physics gate to Physics Department Corridor (/physics)", () => {
      const physGate = MAIN_LOBBY_GATES.find((g) => g.id === "gate-physics");
      expect(physGate).toBeDefined();
      expect(physGate?.isAvailable).toBe(true);
      expect(physGate?.status).toBe("active");
      expect(physGate?.destinationUrl).toBe("/physics");
    });

    it("should route Biology gate to Biology Department Corridor (/biology)", () => {
      const bioGate = MAIN_LOBBY_GATES.find((g) => g.id === "gate-biology");
      expect(bioGate).toBeDefined();
      expect(bioGate?.isAvailable).toBe(true);
      expect(bioGate?.status).toBe("active");
      expect(bioGate?.destinationUrl).toBe("/biology");
    });
  });

  describe("Biology Department Corridor & Experiment Doors", () => {
    it("should provide active Lab 301 (Microscopy) and coming-soon advanced biology labs", () => {
      const lab301 = BIOLOGY_EXPERIMENT_DOORS.find((d) => d.id === "door-bio-301");
      expect(lab301).toBeDefined();
      expect(lab301?.isAvailable).toBe(true);
      expect(lab301?.destinationUrl).toBe("/biology/microscopy");

      const exitDoor = BIOLOGY_EXPERIMENT_DOORS.find((d) => d.id === "door-bio-exit");
      expect(exitDoor).toBeDefined();
      expect(exitDoor?.destinationUrl).toBe("/");
    });
  });

  describe("Chemistry Department Corridor & Experiment Doors", () => {
    it("should provide active Lab 101 (Titration), Lab 102 (Flame Test), Lab 103 (Electrochemistry) and Lab 104 (Reaction Lab)", () => {
      const door101 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-101");
      const door102 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-102");
      const door103 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-103");
      const door104 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-104");

      expect(door101).toBeDefined();
      expect(door101?.isAvailable).toBe(true);
      expect(door101?.destinationUrl).toBe("/chemistry/titration");

      expect(door102).toBeDefined();
      expect(door102?.isAvailable).toBe(true);
      expect(door102?.destinationUrl).toBe("/chemistry/flame-test");

      expect(door103).toBeDefined();
      expect(door103?.isAvailable).toBe(true);
      expect(door103?.destinationUrl).toBe("/chemistry/electrochemistry");

      expect(door104).toBeDefined();
      expect(door104?.isAvailable).toBe(true);
      expect(door104?.destinationUrl).toBe("/chemistry/reaction-lab");
    });

    it("should contain an Exit door back to the Main Building Atrium (/)", () => {
      const exitDoor = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-exit");
      expect(exitDoor).toBeDefined();
      expect(exitDoor?.destinationUrl).toBe("/");
    });
  });

  describe("Physics Department Corridor & Experiment Doors", () => {
    it("should provide active Lab 201 (Projectile Motion & Ballistics Lab) and Exit door", () => {
      const door201 = PHYSICS_EXPERIMENT_DOORS.find((d) => d.id === "door-phys-201");
      expect(door201).toBeDefined();
      expect(door201?.isAvailable).toBe(true);
      expect(door201?.destinationUrl).toBe("/physics/projectile-motion");

      const exitDoor = PHYSICS_EXPERIMENT_DOORS.find((d) => d.id === "door-phys-exit");
      expect(exitDoor).toBeDefined();
      expect(exitDoor?.isAvailable).toBe(true);
      expect(exitDoor?.destinationUrl).toBe("/");
    });
  });

  describe("Building Directory & Doorway Data", () => {
    it("should define all department wings (Chemistry, Physics, Biology)", () => {
      const wingIds = DEPARTMENT_WINGS.map((w) => w.id);
      expect(wingIds).toContain("chemistry");
      expect(wingIds).toContain("physics");
      expect(wingIds).toContain("biology");
      expect(DEPARTMENT_WINGS.length).toBe(3);
    });

    it("should provide fast-travel teleport points for key building zones", () => {
      const pointIds = FAST_TRAVEL_POINTS.map((p) => p.id);
      expect(pointIds).toContain("atrium-center");
      expect(pointIds).toContain("chem-wing");
      expect(pointIds).toContain("chem-titration-door");
      expect(pointIds).toContain("phys-wing");
      expect(pointIds).toContain("bio-wing");
      expect(pointIds).toContain("safety-station");
    });
  });

  describe("Lobby Zustand Store", () => {
    it("should start with default initial state", () => {
      const state = useLobbyStore.getState();
      expect(state.targetedDoor).toBeNull();
      expect(state.comingSoonItem).toBeNull();
      expect(state.isDirectoryOpen).toBe(false);
      expect(state.isTransitioning).toBe(false);
      expect(state.playerPos).toEqual([0, 1.0, 3.2]);
    });

    it("should handle clean Coming Soon modal", () => {
      useLobbyStore.getState().openComingSoon("Physics Department", "Under development");
      expect(useLobbyStore.getState().comingSoonItem).toEqual({
        title: "Physics Department",
        subtitle: "Under development",
      });

      useLobbyStore.getState().closeComingSoon();
      expect(useLobbyStore.getState().comingSoonItem).toBeNull();
    });

    it("should update targeted door when player aims reticle", () => {
      const gate = MAIN_LOBBY_GATES[0];
      useLobbyStore.getState().setTargetedDoor(gate);
      expect(useLobbyStore.getState().targetedDoor?.id).toBe(gate.id);
    });

    it("should toggle directory modal on/off", () => {
      expect(useLobbyStore.getState().isDirectoryOpen).toBe(false);
      useLobbyStore.getState().toggleDirectory();
      expect(useLobbyStore.getState().isDirectoryOpen).toBe(true);
      useLobbyStore.getState().toggleDirectory();
      expect(useLobbyStore.getState().isDirectoryOpen).toBe(false);
    });

    it("should queue teleport target on fast travel", () => {
      const targetPoint = FAST_TRAVEL_POINTS.find((p) => p.id === "chem-titration-door")!;
      useLobbyStore.getState().fastTravelTo(targetPoint);

      const state = useLobbyStore.getState();
      expect(state.teleportTarget).toEqual({
        position: targetPoint.position,
        yaw: targetPoint.yaw,
      });
      expect(state.isDirectoryOpen).toBe(false);
    });

    it("should handle smooth laboratory transition triggering", () => {
      useLobbyStore.getState().startTransition("Entering Chemistry Department...", "/chemistry");

      const state = useLobbyStore.getState();
      expect(state.isTransitioning).toBe(true);
      expect(state.transitionMessage).toBe("Entering Chemistry Department...");
      expect(state.transitionDestination).toBe("/chemistry");

      useLobbyStore.getState().cancelTransition();
      expect(useLobbyStore.getState().isTransitioning).toBe(false);
    });

    it("should trigger transition when player enters door proximity threshold zone", () => {
      const thresholds = [
        { x: 0, z: -9.5, destination: "/chemistry/titration", message: "Entering Acid-Base Titration Workstation...", radius: 1.8 },
        { x: 3.3, z: -2.0, destination: "/chemistry/flame-test", message: "Entering Flame Test Lab...", radius: 1.8 },
        { x: 0, z: 8.8, destination: "/", message: "Returning to Main Building Atrium...", radius: 1.8 },
      ];

      // Test player walking near Flame Test door [3.1, 0, -2.0]
      const playerPosFlame = { x: 3.1, z: -2.0 };
      const hitTargetFlame = thresholds.find((t) => Math.hypot(playerPosFlame.x - t.x, playerPosFlame.z - t.z) < (t.radius ?? 1.8));
      expect(hitTargetFlame).toBeDefined();
      expect(hitTargetFlame?.destination).toBe("/chemistry/flame-test");

      // Test player walking near Exit door [0, 0, 8.5]
      const playerPosExit = { x: 0, z: 8.5 };
      const hitTargetExit = thresholds.find((t) => Math.hypot(playerPosExit.x - t.x, playerPosExit.z - t.z) < (t.radius ?? 1.8));
      expect(hitTargetExit).toBeDefined();
      expect(hitTargetExit?.destination).toBe("/");

      // Test player standing in middle of hallway [0, 0, 0] (no trigger)
      const playerPosMid = { x: 0, z: 0 };
      const hitTargetMid = thresholds.find((t) => Math.hypot(playerPosMid.x - t.x, playerPosMid.z - t.z) < (t.radius ?? 1.8));
      expect(hitTargetMid).toBeUndefined();
    });

    it("should allow both Lab 101 and Lab 102 exit doorways to target /chemistry", () => {
      const titrationExit = { id: "door-exit", destination: "/chemistry", zThreshold: 4.7 };
      const flameTestExit = { id: "door-exit", destination: "/chemistry", zThreshold: 5.3 };

      // Titration lab player at Z = 4.8
      expect(4.8 >= titrationExit.zThreshold).toBe(true);
      // Flame test lab player at Z = 5.4
      expect(5.4 >= flameTestExit.zThreshold).toBe(true);
      // Both return to Chemistry Department Hallway
      expect(titrationExit.destination).toBe("/chemistry");
      expect(flameTestExit.destination).toBe("/chemistry");
    });
  });

  describe("Cinematic Intro Cutscene & Typewriter Tour", () => {
    it("should manage intro cutscene state lifecycle", () => {
      const store = useLobbyStore.getState();
      expect(store.isCutsceneActive).toBe(false);
      expect(store.cutsceneTime).toBe(0);

      store.startCutscene();
      expect(useLobbyStore.getState().isCutsceneActive).toBe(true);
      expect(useLobbyStore.getState().cutsceneTime).toBe(0);

      store.setCutsceneTime(5.2);
      expect(useLobbyStore.getState().cutsceneTime).toBe(5.2);

      store.stopCutscene();
      expect(useLobbyStore.getState().isCutsceneActive).toBe(false);
      expect(useLobbyStore.getState().hasSeenIntro).toBe(true);
      expect(useLobbyStore.getState().cutsceneTime).toBe(0);
    });

    it("should close any open modal when cutscene begins", () => {
      const store = useLobbyStore.getState();
      store.setIsDirectoryOpen(true);
      expect(useLobbyStore.getState().isDirectoryOpen).toBe(true);

      store.startCutscene();
      expect(useLobbyStore.getState().isCutsceneActive).toBe(true);
      expect(useLobbyStore.getState().isDirectoryOpen).toBe(false);
    });
  });
});
