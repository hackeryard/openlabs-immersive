export type DepartmentId = "chemistry" | "physics" | "biology" | "safety" | "general";

export type LabStatus = "active" | "maintenance" | "development" | "reserved";

export interface LobbyDoor {
  id: string;
  code: string; // e.g. "Lab 101"
  name: string;
  department: DepartmentId;
  departmentName: string;
  status: LabStatus;
  statusLabel: string;
  actionPrompt: string;
  destinationUrl?: string; // Route to navigate into, e.g. "/chemistry/titration"
  description: string;
  equipment: string[];
  prerequisites?: string[];
  position: [number, number, number]; // 3D coordinates in the lobby
  doorFacing: "north" | "south" | "east" | "west";
  accentColor: string; // Hex color for door glow/lighting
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
  yaw: number; // Player facing direction in radians
  description: string;
}

