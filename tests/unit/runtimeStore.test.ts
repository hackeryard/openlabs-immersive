import { describe, it, expect, beforeEach } from "vitest";
import { useRuntimeStore } from "@/features/runtime/store/useRuntimeStore";

describe("Runtime Store State Management", () => {
  beforeEach(() => {
    useRuntimeStore.setState({
      isPointerLocked: false,
      isHoldingFreeKey: false,
      graphicsQuality: "medium",
      isContextLost: false,
      targetedObject: null,
      activeInspection: null,
      fps: 60,
    });
  });

  it("should initialize with default laboratory state", () => {
    const state = useRuntimeStore.getState();
    expect(state.isPointerLocked).toBe(false);
    expect(state.isHoldingFreeKey).toBe(false);
    expect(state.graphicsQuality).toBe("medium");
    expect(state.targetedObject).toBeNull();
    expect(state.activeInspection).toBeNull();
  });

  it("should update pointer lock and hold free key states", () => {
    useRuntimeStore.getState().setPointerLocked(true);
    expect(useRuntimeStore.getState().isPointerLocked).toBe(true);

    useRuntimeStore.getState().setIsHoldingFreeKey(true);
    expect(useRuntimeStore.getState().isHoldingFreeKey).toBe(true);

    useRuntimeStore.getState().setIsHoldingFreeKey(false);
    expect(useRuntimeStore.getState().isHoldingFreeKey).toBe(false);
  });

  it("should switch graphics quality profiles", () => {
    useRuntimeStore.getState().setGraphicsQuality("high");
    expect(useRuntimeStore.getState().graphicsQuality).toBe("high");

    useRuntimeStore.getState().setGraphicsQuality("low");
    expect(useRuntimeStore.getState().graphicsQuality).toBe("low");
  });

  it("should register targeted interactable objects", () => {
    const mockTarget = {
      id: "station-titration",
      name: "Central Titration Workbench",
      category: "Workstation",
      actionPrompt: "Inspect Titration Apparatus",
      distance: 1.45,
    };

    useRuntimeStore.getState().setTargetedObject(mockTarget);
    expect(useRuntimeStore.getState().targetedObject).toEqual(mockTarget);

    useRuntimeStore.getState().setTargetedObject(null);
    expect(useRuntimeStore.getState().targetedObject).toBeNull();
  });

  it("should handle inspection modal open and close", () => {
    const mockTarget = {
      id: "storage-chemicals",
      name: "Chemical Reagent Rack",
      category: "Chemicals",
      actionPrompt: "Browse Reagents",
      items: ["HCl 0.1M", "NaOH 0.1M"],
      distance: 2.1,
    };

    useRuntimeStore.getState().openInspection(mockTarget);

    let state = useRuntimeStore.getState();
    expect(state.activeInspection).toEqual(mockTarget);

    useRuntimeStore.getState().closeInspection();
    state = useRuntimeStore.getState();
    expect(state.activeInspection).toBeNull();
  });

  it("should update context loss state", () => {
    useRuntimeStore.getState().setContextLost(true);
    expect(useRuntimeStore.getState().isContextLost).toBe(true);
  });
});
