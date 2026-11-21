export type InteractionActionType = "inspect" | "pickup" | "place" | "use" | "open";

export type InteractableType =
  | "chemical"
  | "glassware"
  | "equipment"
  | "workbench"
  | "storage"
  | "facility";

export interface InteractionAction {
  id: string;
  type: InteractionActionType;
  label: string;
  key: string; // e.g. "E", "F"
  enabled: boolean;
  disabledReason?: string;
}

export interface InteractableObject {
  id: string;
  name: string;
  type: InteractableType;
  category: string;
  description: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  isPickable: boolean;
  isHeld?: boolean;
  isPlaceSurface?: boolean;
  maxDistance?: number;
  distance?: number;
  items?: string[];
  metadata?: {
    formula?: string;
    concentration?: string;
    volume?: string;
    hazard?: string;
    capacity?: string;
    [key: string]: any;
  };
  actions: InteractionAction[];
}

export type HeldModelType =
  | "bottle-amber"
  | "bottle-clear"
  | "dropper"
  | "flask"
  | "beaker"
  | "burette"
  | "cylinder"
  | "pipette"
  | "stir-rod"
  | "wash-bottle"
  | "burette-stand"
  | "test-tubes"
  | "funnel"
  | "white-tile"
  | "element-jar"
  | "spatula"
  | "watch-glass"
  | "test-tube";

export interface HeldItem {
  id: string;
  name: string;
  type: InteractableType;
  category: string;
  modelType: HeldModelType;
  color?: string;
  liquidColor?: string;
  formula?: string;
  amount?: number;
  unit?: "g" | "mL" | "mol";
  concentration?: number;
  isSolute?: boolean;
  metadata?: Record<string, any>;
}

export interface TargetedPlacementSurface {
  surfaceId: string;
  surfaceName: string;
  position: [number, number, number];
  normal: [number, number, number];
}

export interface InteractionContext {
  playerPosition: [number, number, number];
  cameraDirection: [number, number, number];
  heldItem: HeldItem | null;
  targetedObject: InteractableObject | null;
  targetedSurface: TargetedPlacementSurface | null;
}

export interface InteractionResult {
  success: boolean;
  action: InteractionActionType;
  message?: string;
  error?: string;
}
