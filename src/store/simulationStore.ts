import { create } from 'zustand';
import {
  CAMERA_PRESETS,
  CROWD_DENSITY_LEVELS,
  CROWD_DENSITY_ORDER,
  INITIAL_EQUIPMENT,
  INITIAL_ZONES,
} from '../data/venueData';
import type {
  CameraGoal,
  CrowdDensityKey,
  EquipmentItemData,
  EventPhase,
  IncidentLog,
  SimulationMetrics,
} from '../types/simulation';

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function createInitialEquipment(): EquipmentItemData[] {
  return INITIAL_EQUIPMENT.map((item) => ({
    ...item,
    integrity: 100,
  })) as EquipmentItemData[];
}

function computeMetrics(
  equipment: EquipmentItemData[],
  isRaining: boolean,
  stageFailure: boolean,
  crowdDensity: CrowdDensityKey,
  crowdEvacuated: boolean
): SimulationMetrics {
  const avgIntegrity =
    equipment.reduce((sum, eq) => sum + eq.integrity, 0) / equipment.length;

  let crowdSafety = 96;
  if (crowdDensity === 'high') crowdSafety -= 14;
  if (crowdDensity === 'surge') crowdSafety -= 34;
  if (isRaining && !crowdEvacuated) crowdSafety -= 22;
  if (stageFailure && !crowdEvacuated) crowdSafety -= 12;
  if (crowdEvacuated) crowdSafety = Math.min(98, crowdSafety + 24);
  crowdSafety = Math.max(12, Math.min(100, Math.round(crowdSafety)));

  const activePowerItems = equipment.filter(
    (e) => !e.isRelocated && !e.isAffectedByFailure
  ).length;
  const powerLoadKw = Math.round(
    activePowerItems * 28 + (CROWD_DENSITY_LEVELS[crowdDensity]?.count ?? 110) * 0.35
  );

  const relocatedCount = equipment.filter((e) => e.isRelocated).length;
  const mitigationSavingsUsd = relocatedCount * 14500 + (crowdEvacuated ? 40000 : 0);

  const eventHealthScore = Math.max(
    10,
    Math.min(
      100,
      Math.round(avgIntegrity * 0.5 + crowdSafety * 0.5 - (stageFailure ? 15 : 0))
    )
  );

  return {
    eventHealthScore,
    crowdSafetyIndex: crowdSafety,
    equipmentIntegrityAvg: Math.round(avgIntegrity),
    powerLoadKw,
    powerCapacityKw: 500,
    mitigationSavingsUsd,
  };
}

interface SimulationState {
  equipment: EquipmentItemData[];
  selectedZoneId: string | null;
  selectedEquipmentId: string | null;
  isRaining: boolean;
  isNight: boolean;
  stageFailure: boolean;
  crowdDensity: CrowdDensityKey;
  crowdEvacuated: boolean;
  isSimRunning: boolean;
  autoRotate: boolean;
  simMinutes: number;
  cameraGoal: CameraGoal | null;
  incidents: IncidentLog[];
  metrics: SimulationMetrics;

  // Derived helpers
  getEventPhase: () => EventPhase;

  // Actions
  tickSimulation: () => void;
  selectZone: (zoneId: string | null, focusCamera?: boolean) => void;
  selectEquipment: (eqId: string | null, focusCamera?: boolean) => void;
  setCameraGoal: (goal: CameraGoal | null) => void;
  toggleNight: () => void;
  toggleSimRunning: () => void;
  toggleAutoRotate: () => void;

  triggerRain: () => void;
  clearWeather: () => void;
  triggerStageFailure: () => void;
  increaseCrowd: () => void;
  decreaseCrowd: () => void;
  toggleCrowdEvacuation: () => void;

  relocateEquipment: (eqId: string) => void;
  returnEquipment: (eqId: string) => void;
  arriveAtDestination: (eqId: string) => void;
  relocateAllExposed: () => void;
  resetEnvironment: () => void;
}

const initialEq = createInitialEquipment();

export const useSimulationStore = create<SimulationState>((set, get) => ({
  equipment: initialEq,
  selectedZoneId: null,
  selectedEquipmentId: null,
  isRaining: false,
  isNight: true, // Start in futuristic dusk/night command-centre mode
  stageFailure: false,
  crowdDensity: 'medium',
  crowdEvacuated: false,
  isSimRunning: true,
  autoRotate: false,
  simMinutes: 0,
  cameraGoal: CAMERA_PRESETS.isometric as CameraGoal,
  incidents: [
    {
      id: 'init-1',
      severity: 'normal',
      title: 'Digital Twin Synchronized',
      message: 'All 9 venue zones and 12 critical assets online. Simulation active.',
      time: formatTime(),
      simMinute: 0,
    },
  ],
  metrics: computeMetrics(initialEq, false, false, 'medium', false),

  getEventPhase: () => {
    const s = get();
    if (s.crowdEvacuated) return 'EMERGENCY_RELOCATION';
    if (s.stageFailure) return 'CRITICAL_INCIDENT';
    if (s.isRaining) return 'WEATHER_ADVISORY';
    return 'LIVE_MAIN_ACT';
  },

  tickSimulation: () => {
    const s = get();
    if (!s.isSimRunning) return;

    const nextEquipment = s.equipment.map((eq) => {
      let nextIntegrity = eq.integrity;
      if (s.isRaining && eq.isOutdoor && !eq.isRelocated) {
        nextIntegrity = Math.max(15, eq.integrity - 1.8);
      } else if (eq.isAffectedByFailure) {
        nextIntegrity = Math.max(10, eq.integrity - 2.5);
      } else if (eq.isRelocated && eq.integrity < 100) {
        nextIntegrity = Math.min(100, eq.integrity + 0.6);
      }
      return nextIntegrity !== eq.integrity ? { ...eq, integrity: nextIntegrity } : eq;
    });

    const nextMetrics = computeMetrics(
      nextEquipment,
      s.isRaining,
      s.stageFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );

    set({
      simMinutes: s.simMinutes + 1,
      equipment: nextEquipment,
      metrics: nextMetrics,
    });
  },

  selectZone: (zoneId, focusCamera = true) => {
    set({ selectedZoneId: zoneId, selectedEquipmentId: null });
    if (focusCamera && zoneId) {
      const z = INITIAL_ZONES.find((item) => item.id === zoneId);
      if (z) {
        set({
          cameraGoal: {
            position: z.cameraPos as [number, number, number],
            target: z.focusTarget as [number, number, number],
          },
        });
      }
    }
  },

  selectEquipment: (eqId, focusCamera = false) => {
    const s = get();
    set({ selectedEquipmentId: eqId, selectedZoneId: null });
    if (focusCamera && eqId) {
      const eq = s.equipment.find((item) => item.id === eqId);
      if (eq) {
        const pos = eq.isRelocated ? eq.warehouseSlot : eq.originalPosition;
        set({
          cameraGoal: {
            position: [pos[0] + 10, pos[1] + 9, pos[2] + 12],
            target: pos,
          },
        });
      }
    }
  },

  setCameraGoal: (goal) => set({ cameraGoal: goal }),
  toggleNight: () => set((s) => ({ isNight: !s.isNight })),
  toggleSimRunning: () => set((s) => ({ isSimRunning: !s.isSimRunning })),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),

  triggerRain: () => {
    const s = get();
    if (s.isRaining) return;
    const nextMetrics = computeMetrics(
      s.equipment,
      true,
      s.stageFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );
    set({
      isRaining: true,
      metrics: nextMetrics,
      incidents: [
        {
          id: `rain-${Date.now()}`,
          severity: 'warning',
          title: 'Heavy Rain Protocol Active',
          message:
            'Outdoor equipment integrity degrading. Relocate exposed gear to Warehouse.',
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  clearWeather: () => {
    const s = get();
    if (!s.isRaining) return;
    const nextMetrics = computeMetrics(
      s.equipment,
      false,
      s.stageFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );
    set({
      isRaining: false,
      metrics: nextMetrics,
      incidents: [
        {
          id: `clear-${Date.now()}`,
          severity: 'normal',
          title: 'Weather Cleared',
          message: 'Rainfall subsided. Outdoor equipment degradation halted.',
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  triggerStageFailure: () => {
    const s = get();
    const nextFailure = !s.stageFailure;
    const nextEquipment = s.equipment.map((e) =>
      e.zoneId === 'stage' &&
      (e.type === 'led_screen' || e.type === 'lighting' || e.type === 'stage_structure')
        ? { ...e, isAffectedByFailure: nextFailure }
        : e
    );
    const nextMetrics = computeMetrics(
      nextEquipment,
      s.isRaining,
      nextFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );
    set({
      stageFailure: nextFailure,
      equipment: nextEquipment,
      metrics: nextMetrics,
      incidents: [
        {
          id: `stage-${Date.now()}`,
          severity: nextFailure ? 'critical' : 'normal',
          title: nextFailure ? 'Main Stage System Failure' : 'Stage Systems Restored',
          message: nextFailure
            ? '4K LED Wall & DMX Lighting Rig fault! Consider Indoor Auditorium relocation.'
            : 'Main Stage subsystems cleared fault state.',
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  increaseCrowd: () => {
    const s = get();
    const idx = CROWD_DENSITY_ORDER.indexOf(s.crowdDensity);
    if (idx >= CROWD_DENSITY_ORDER.length - 1) return;
    const next = CROWD_DENSITY_ORDER[idx + 1] as CrowdDensityKey;
    const info = CROWD_DENSITY_LEVELS[next];
    const nextMetrics = computeMetrics(
      s.equipment,
      s.isRaining,
      s.stageFailure,
      next,
      s.crowdEvacuated
    );
    set({
      crowdDensity: next,
      metrics: nextMetrics,
      incidents: [
        {
          id: `crowd-${Date.now()}`,
          severity: next === 'surge' ? 'critical' : 'warning',
          title: `Crowd Density: ${info.label}`,
          message: `Venue occupancy at ${info.percentage}% (${info.count} simulated agents).`,
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  decreaseCrowd: () => {
    const s = get();
    const idx = CROWD_DENSITY_ORDER.indexOf(s.crowdDensity);
    if (idx <= 0) return;
    const next = CROWD_DENSITY_ORDER[idx - 1] as CrowdDensityKey;
    const info = CROWD_DENSITY_LEVELS[next];
    const nextMetrics = computeMetrics(
      s.equipment,
      s.isRaining,
      s.stageFailure,
      next,
      s.crowdEvacuated
    );
    set({
      crowdDensity: next,
      metrics: nextMetrics,
      incidents: [
        {
          id: `crowd-${Date.now()}`,
          severity: 'normal',
          title: `Crowd Density: ${info.label}`,
          message: `Venue occupancy reduced to ${info.percentage}%.`,
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  toggleCrowdEvacuation: () => {
    const s = get();
    const nextEvac = !s.crowdEvacuated;
    const nextMetrics = computeMetrics(
      s.equipment,
      s.isRaining,
      s.stageFailure,
      s.crowdDensity,
      nextEvac
    );
    set({
      crowdEvacuated: nextEvac,
      metrics: nextMetrics,
      incidents: [
        {
          id: `evac-${Date.now()}`,
          severity: nextEvac ? 'info' : 'normal',
          title: nextEvac
            ? 'Emergency Auditorium Relocation'
            : 'Outdoor Grounds Reopened',
          message: nextEvac
            ? 'Attendees routed to Indoor Auditorium shelter. Crowd Safety Index stabilized.'
            : 'Attendees returning to Outdoor Event Ground.',
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  relocateEquipment: (eqId) => {
    const s = get();
    const target = s.equipment.find((e) => e.id === eqId);
    if (!target || !target.relocatable || target.isRelocated) return;
    const nextEquipment = s.equipment.map((e) =>
      e.id === eqId
        ? {
            ...e,
            isRelocated: true,
            isMoving: true,
            protectionState: 'relocated' as const,
            currentLocation: 'In Transit -> Storage Warehouse',
          }
        : e
    );
    const nextMetrics = computeMetrics(
      nextEquipment,
      s.isRaining,
      s.stageFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );
    set({
      equipment: nextEquipment,
      metrics: nextMetrics,
      incidents: [
        {
          id: `reloc-${Date.now()}`,
          severity: 'info',
          title: 'Asset Relocated to Warehouse',
          message: `${target.name} dispatched to weather-sealed Storage Warehouse.`,
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  returnEquipment: (eqId) => {
    const s = get();
    const target = s.equipment.find((e) => e.id === eqId);
    if (!target || !target.isRelocated) return;
    const nextEquipment = s.equipment.map((e) =>
      e.id === eqId
        ? {
            ...e,
            isRelocated: false,
            isMoving: true,
            protectionState: (e.isOutdoor ? 'exposed' : 'protected') as
              | 'exposed'
              | 'protected',
            currentLocation: `Returning -> ${e.zoneName}`,
          }
        : e
    );
    const nextMetrics = computeMetrics(
      nextEquipment,
      s.isRaining,
      s.stageFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );
    set({
      equipment: nextEquipment,
      metrics: nextMetrics,
      incidents: [
        {
          id: `ret-${Date.now()}`,
          severity: 'normal',
          title: 'Asset Returning to Zone',
          message: `${target.name} returning to ${target.zoneName}.`,
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  arriveAtDestination: (eqId) => {
    set((s) => ({
      equipment: s.equipment.map((e) => {
        if (e.id !== eqId || !e.isMoving) return e;
        return {
          ...e,
          isMoving: false,
          currentLocation: e.isRelocated
            ? 'Storage Warehouse (Protected Bay)'
            : INITIAL_EQUIPMENT.find((init) => init.id === eqId)?.currentLocation ||
              e.zoneName,
        };
      }),
    }));
  },

  relocateAllExposed: () => {
    const s = get();
    const toMove = s.equipment.filter(
      (e) => e.isOutdoor && e.relocatable && !e.isRelocated
    );
    if (toMove.length === 0) return;
    const nextEquipment = s.equipment.map((e) =>
      e.isOutdoor && e.relocatable && !e.isRelocated
        ? {
            ...e,
            isRelocated: true,
            isMoving: true,
            protectionState: 'relocated' as const,
            currentLocation: 'In Transit -> Storage Warehouse',
          }
        : e
    );
    const nextMetrics = computeMetrics(
      nextEquipment,
      s.isRaining,
      s.stageFailure,
      s.crowdDensity,
      s.crowdEvacuated
    );
    set({
      equipment: nextEquipment,
      metrics: nextMetrics,
      incidents: [
        {
          id: `bulk-${Date.now()}`,
          severity: 'info',
          title: 'Bulk Warehouse Relocation',
          message: `Dispatched ${toMove.length} exposed outdoor assets to Storage Warehouse.`,
          time: formatTime(),
          simMinute: s.simMinutes,
        },
        ...s.incidents.slice(0, 24),
      ],
    });
  },

  resetEnvironment: () => {
    const freshEq = createInitialEquipment();
    set({
      equipment: freshEq,
      selectedZoneId: null,
      selectedEquipmentId: null,
      isRaining: false,
      stageFailure: false,
      crowdDensity: 'medium',
      crowdEvacuated: false,
      simMinutes: 0,
      cameraGoal: { ...(CAMERA_PRESETS.isometric as CameraGoal) },
      metrics: computeMetrics(freshEq, false, false, 'medium', false),
      incidents: [
        {
          id: `reset-${Date.now()}`,
          severity: 'normal',
          title: 'Simulation Reset',
          message: 'All zones, assets, weather, and telemetry restored to baseline.',
          time: formatTime(),
          simMinute: 0,
        },
      ],
    });
  },
}));
