/**
 * Inventory, Equipment, Chemical Storage, and Safety Type Definitions
 * OpenLabs Immersive - Phase 4
 */

export type PPEType = "lab_coat" | "safety_goggles" | "nitrile_gloves";

export interface PPEItem {
  id: PPEType;
  name: string;
  description: string;
  icon: string;
  isEquipped: boolean;
  requiredFor: string[];
}

export type EquipmentCategory =
  | "support"
  | "volumetric_glassware"
  | "reaction_vessel"
  | "transfer_tool"
  | "measuring_tool"
  | "cleaning_tool";

export type EquipmentModelType =
  | "burette-stand"
  | "burette"
  | "flask"
  | "beaker"
  | "cylinder"
  | "pipette"
  | "test-tubes"
  | "stir-rod"
  | "wash-bottle"
  | "bottle-amber"
  | "bottle-clear"
  | "dropper"
  | "funnel"
  | "white-tile";

export interface MountSlot {
  slotId: string;
  name: string;
  acceptedTypes: EquipmentModelType[];
  mountedItemId: string | null;
  relativePosition: [number, number, number]; // [x, y, z] relative to parent
  relativeRotation?: [number, number, number];
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: EquipmentCategory;
  modelType: EquipmentModelType;
  description: string;
  capacity?: string;
  tolerance?: string;
  material: string;
  cleanliness: "sterile" | "clean" | "needs_rinse" | "contaminated";
  storageLocation: string; // e.g., "storage-equipment", "station-prep", "station-titration"
  defaultPosition: [number, number, number];
  currentPosition: [number, number, number];
  currentRotation?: [number, number, number];
  isMounted?: boolean;
  mountedParentId?: string;
  mountedSlotId?: string;
  mountSlots?: MountSlot[]; // Slots available on this equipment (e.g., burette stand has 'clamp' and 'base')
  isPickable: boolean;
  liquidVolume?: number; // mL
  maxVolume?: number; // mL
  stopcockOpen?: boolean; // For burette
}

export type HazardClass =
  | "corrosive"
  | "caustic"
  | "flammable"
  | "toxic"
  | "irritant"
  | "oxidizer"
  | "safe";

export interface GHSHazardInfo {
  pictogram: string; // e.g. "GHS05-Corrosive", "GHS02-Flammable", "GHS07-Exclamation"
  signalWord: "DANGER" | "WARNING" | "CAUTION" | "NONE";
  hazardStatements: string[];
  precautionaryStatements: string[];
}

export interface ChemicalContainerItem {
  id: string;
  name: string;
  chemicalFormula: string;
  iupacName: string;
  casNumber: string;
  concentration?: string; // e.g. "0.100 M"
  molarMass?: number; // g/mol
  currentVolume: number; // mL
  maxCapacity: number; // mL
  hazardClass: HazardClass[];
  ghs: GHSHazardInfo;
  storageRequirements: string;
  storageLocation: string;
  defaultPosition: [number, number, number];
  currentPosition: [number, number, number];
  modelType: EquipmentModelType;
  liquidColor: string;
  requiredPPE: PPEType[];
}

export interface MountValidationResult {
  allowed: boolean;
  reason?: string;
  targetSlot?: MountSlot;
}

export interface SafetyValidationResult {
  allowed: boolean;
  missingPPE: PPEType[];
  warningMessage?: string;
}

