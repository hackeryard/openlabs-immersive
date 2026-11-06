import { describe, it, expect, beforeEach } from "vitest";
import {
  LOBBY_DOORS,
  DEPARTMENT_WINGS,
  FAST_TRAVEL_POINTS,
} from "@/features/lobby/data/buildingDirectory";
import { useLobbyStore } from "@/features/lobby/store/useLobbyStore";

describe("OpenLabs Building Lobby & Subject Navigation", () => {
  beforeEach(() => {
    // Reset lobby store before each test
    const store = useLobbyStore.getState();
    store.setTargetedDoor(null);
    store.setInspectedDoor(null);
    store.setIsDirectoryOpen(false);
    store.clearTeleport();
    store.cancelTransition();
  });

  describe("Building Directory & Doorway Data", () => {
    it("should define all department wings (Chemistry, Physics, Biology)", () => {
      const wingIds = DEPARTMENT_WINGS.map((w) => w.id);
      expect(wingIds).toContain("chemistry");
      expect(wingIds).toContain("physics");
      expect(wingIds).toContain("biology");
      expect(DEPARTMENT_WINGS.length).toBe(3);
    });

    it("should have active Door 101 for Acid-Base Titration leading to /chemistry/titration", () => {
      const titrationDoor = LOBBY_DOORS.find((d) => d.id === "door-chem-101");
      expect(titrationDoor).toBeDefined();
      expect(titrationDoor?.status).toBe("active");
      expect(titrationDoor?.destinationUrl).toBe("/chemistry/titration");
      expect(titrationDoor?.equipment.length).toBeGreaterThan(3);
      expect(titrationDoor?.equipment).toContain("50 mL Precision Glass Burette");
    });

    it("should have all laboratory doors configured with valid 3D coordinates", () => {
      for (const door of LOBBY_DOORS) {
        expect(door.position).toHaveLength(3);
        expect(typeof door.position[0]).toBe("number");
        expect(typeof door.position[1]).toBe("number");
        expect(typeof door.position[2]).toBe("number");
        expect(["north", "south", "east", "west"]).toContain(door.doorFacing);
      }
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
      expect(state.inspectedDoor).toBeNull();
      expect(state.isDirectoryOpen).toBe(false);
      expect(state.isTransitioning).toBe(false);
      expect(state.playerPos).toEqual([0, 1.0, 3.2]);
    });

    it("should update targeted door when player aims reticle", () => {
      const door = LOBBY_DOORS[0];
      useLobbyStore.getState().setTargetedDoor(door);
      expect(useLobbyStore.getState().targetedDoor?.id).toBe(door.id);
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
      useLobbyStore.getState().startTransition("Entering Lab 101...", "/chemistry/titration");

      const state = useLobbyStore.getState();
      expect(state.isTransitioning).toBe(true);
      expect(state.transitionMessage).toBe("Entering Lab 101...");
      expect(state.transitionDestination).toBe("/chemistry/titration");

      useLobbyStore.getState().cancelTransition();
      expect(useLobbyStore.getState().isTransitioning).toBe(false);
    });
  });
});

