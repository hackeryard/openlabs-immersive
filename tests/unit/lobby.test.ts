import { describe, it, expect, beforeEach } from "vitest";
import {
  LOBBY_DOORS,
  DEPARTMENT_WINGS,
  FAST_TRAVEL_POINTS,
  MAIN_LOBBY_GATES,
  CHEMISTRY_EXPERIMENT_DOORS,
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

    it("should mark Physics and Biology as coming soon only", () => {
      const physGate = MAIN_LOBBY_GATES.find((g) => g.id === "gate-physics");
      const bioGate = MAIN_LOBBY_GATES.find((g) => g.id === "gate-biology");
      expect(physGate?.isAvailable).toBe(false);
      expect(physGate?.status).toBe("coming_soon");
      expect(bioGate?.isAvailable).toBe(false);
      expect(bioGate?.status).toBe("coming_soon");
    });
  });

  describe("Chemistry Department Corridor & Experiment Doors", () => {
    it("should provide active Lab 101 (Titration) and Lab 102 (Flame Test)", () => {
      const door101 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-101");
      const door102 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-102");
      expect(door101).toBeDefined();
      expect(door101?.isAvailable).toBe(true);
      expect(door101?.destinationUrl).toBe("/chemistry/titration");
      expect(door102).toBeDefined();
      expect(door102?.isAvailable).toBe(true);
      expect(door102?.destinationUrl).toBe("/chemistry/flame-test");
    });

    it("should mark upcoming chemistry experiments as coming soon only", () => {
      const door103 = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-103");
      expect(door103?.isAvailable).toBe(false);
      expect(door103?.status).toBe("coming_soon");
    });

    it("should contain an Exit door back to the Main Building Atrium (/)", () => {
      const exitDoor = CHEMISTRY_EXPERIMENT_DOORS.find((d) => d.id === "door-chem-exit");
      expect(exitDoor).toBeDefined();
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
  });
});
