import {
  InteractionActionType,
  InteractableObject,
  HeldItem,
  InteractionContext,
  InteractionResult,
  TargetedPlacementSurface,
} from "../types";
import { InteractionRegistry } from "./InteractionRegistry";

export class InteractionManager {
  private static instance: InteractionManager;
  private registry: InteractionRegistry;

  private constructor() {
    this.registry = InteractionRegistry.getInstance();
  }

  public static getInstance(): InteractionManager {
    if (!InteractionManager.instance) {
      InteractionManager.instance = new InteractionManager();
    }
    return InteractionManager.instance;
  }

  /**
   * Validates whether an action is permissible in the current interaction context.
   */
  public canExecuteAction(
    actionType: InteractionActionType,
    target: InteractableObject,
    context: InteractionContext
  ): { allowed: boolean; reason?: string } {
    const distance = target.distance ?? 0;
    const maxReach = target.maxDistance || 3.5;

    if (distance > maxReach) {
      return { allowed: false, reason: `Target is too far (${distance}m, max ${maxReach}m)` };
    }

    switch (actionType) {
      case "pickup":
        if (!target.isPickable) {
          return { allowed: false, reason: "Object cannot be picked up" };
        }
        if (target.isHeld) {
          return { allowed: false, reason: "Object is already held" };
        }
        if (context.heldItem !== null) {
          return { allowed: false, reason: `Hands full: Already carrying ${context.heldItem.name}` };
        }
        return { allowed: true };

      case "place":
        if (context.heldItem === null) {
          return { allowed: false, reason: "No item currently held to place" };
        }
        if (!target.isPlaceSurface) {
          return { allowed: false, reason: "Target surface cannot support placed apparatus" };
        }
        if (context.targetedSurface && context.targetedSurface.normal[1] < 0.6) {
          return { allowed: false, reason: "Cannot place object on vertical walls or angled sides" };
        }
        return { allowed: true };

      case "inspect":
        return { allowed: true };

      default:
        return { allowed: true };
    }
  }

  /**
   * Performs the pickup action on an interactable item.
   */
  public pickup(objectId: string, context: InteractionContext): InteractionResult {
    const object = this.registry.get(objectId);
    if (!object) {
      return { success: false, action: "pickup", error: `Object '${objectId}' not found in registry` };
    }

    const validation = this.canExecuteAction("pickup", object, context);
    if (!validation.allowed) {
      return { success: false, action: "pickup", error: validation.reason };
    }

    this.registry.setHeld(objectId, true);

    return {
      success: true,
      action: "pickup",
      message: `Picked up ${object.name}`,
    };
  }

  /**
   * Performs the placement of a held item onto a surface.
   */
  public place(
    heldItem: HeldItem,
    surface: TargetedPlacementSurface,
    context: InteractionContext
  ): InteractionResult {
    const target = this.registry.get(surface.surfaceId);
    if (!target) {
      return { success: false, action: "place", error: `Surface '${surface.surfaceId}' not found in registry` };
    }

    const validation = this.canExecuteAction("place", target, context);
    if (!validation.allowed) {
      return { success: false, action: "place", error: validation.reason };
    }

    // Offset placement slightly above the contact surface plane (avoid z-fighting or falling through)
    const placeY = surface.position[1] + 0.06;
    const finalPlacementPosition: [number, number, number] = [
      surface.position[0],
      placeY,
      surface.position[2],
    ];

    this.registry.updatePosition(heldItem.id, finalPlacementPosition);
    this.registry.setHeld(heldItem.id, false);

    return {
      success: true,
      action: "place",
      message: `Placed ${heldItem.name} onto ${surface.surfaceName}`,
    };
  }

  /**
   * Helper to construct a HeldItem representation from an interactable object.
   */
  public createHeldItem(object: InteractableObject): HeldItem {
    return {
      id: object.id,
      name: object.name,
      type: object.type,
      category: object.category,
      modelType: (object.metadata?.modelType as any) || "bottle-clear",
      color: object.metadata?.liquidColor || "#38bdf8",
      liquidColor: object.metadata?.liquidColor,
      metadata: object.metadata,
    };
  }
}
