export type OperationalStatus = 'operational' | 'warning' | 'critical' | 'relocated';
export type RiskLevel = 'low' | 'medium' | 'high';
export type ProtectionState = 'exposed' | 'protected' | 'relocated';
export type CrowdDensityKey = 'low' | 'medium' | 'high' | 'surge';
export type EventPhase =
  | 'LIVE_MAIN_ACT'
  | 'WEATHER_ADVISORY'
  | 'CRITICAL_INCIDENT'
  | 'EMERGENCY_RELOCATION';

export type EquipmentType =
  | 'speaker'
  | 'led_screen'
  | 'lighting'
  | 'generator'
  | 'stage_structure'
  | 'backup_equipment';

export interface CameraGoal {
  id?: string;
  label?: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ZoneData {
  id: string;
  name: string;
  shortName: string;
  position: [number, number, number];
  focusTarget: [number, number, number];
  cameraPos: [number, number, number];
  size: [number, number];
  status: OperationalStatus;
  riskLevel: RiskLevel;
  capacity: string;
  description: string;
  isOutdoor: boolean;
  accentColor: string;
}

export interface EquipmentItemData {
  id: string;
  name: string;
  type: EquipmentType;
  typeLabel: string;
  zoneId: string;
  zoneName: string;
  currentLocation: string;
  originalPosition: [number, number, number];
  warehouseSlot: [number, number, number];
  isOutdoor: boolean;
  relocatable: boolean;
  status: OperationalStatus;
  protectionState: ProtectionState;
  isRelocated: boolean;
  isMoving: boolean;
  isAffectedByFailure: boolean;
  integrity: number; // 0 - 100
}

export interface IncidentLog {
  id: string;
  severity: 'normal' | 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  time: string;
  simMinute: number;
}

export interface SimulationMetrics {
  eventHealthScore: number; // 0 - 100
  crowdSafetyIndex: number; // 0 - 100
  equipmentIntegrityAvg: number; // 0 - 100
  powerLoadKw: number;
  powerCapacityKw: number;
  mitigationSavingsUsd: number;
}
