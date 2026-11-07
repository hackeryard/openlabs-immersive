export type DepartmentId = "chemistry" | "physics" | "biology" | "safety" | "general";

export type LabStatus = "active" | "coming_soon" | "maintenance" | "development" | "reserved";

export interface DepartmentGate {
  id: string;
  code: string;
  name: string;
  department: DepartmentId;
  departmentName: string;
  isAvailable: boolean;
  status: LabStatus;
  statusLabel: string;
  actionPrompt: string;
  destinationUrl?: string;
  subtitle: string;
  description?: string;
  position: [number, number, number];
  facing: "north" | "south" | "east" | "west";
  accentColor: string;
}

export interface ExperimentDoor {
  id: string;
  code: string;
  name: string;
  department: DepartmentId;
  departmentName: string;
  isAvailable: boolean;
  status: LabStatus;
  statusLabel: string;
  actionPrompt: string;
  destinationUrl?: string;
  subtitle: string;
  description?: string;
  position: [number, number, number];
  facing: "north" | "south" | "east" | "west";
  accentColor: string;
}

// Unified interface compatible with both Gates and Doors
export interface LobbyDoor {
  id: string;
  code: string;
  name: string;
  department: DepartmentId;
  departmentName: string;
  status: LabStatus;
  statusLabel: string;
  actionPrompt: string;
  destinationUrl?: string;
  description: string;
  equipment?: string[];
  prerequisites?: string[];
  position: [number, number, number];
  doorFacing: "north" | "south" | "east" | "west";
  accentColor: string;
  isAvailable?: boolean;
}

export interface DepartmentWing {
  id: DepartmentId;
  name: string;
  code: string;
  tagline: string;
  accentColor: string;
  glowColor: string;
  archPosition: [number, number, number];
  doors: LobbyDoor[];
}

export interface FastTravelPoint {
  id: string;
  name: string;
  department: DepartmentId;
  position: [number, number, number];
  yaw: number;
  description: string;
}
