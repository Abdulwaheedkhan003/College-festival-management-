import { useCallback, useMemo, useState } from 'react';
import {
  CAMERA_PRESETS,
  CROWD_DENSITY_LEVELS,
  CROWD_DENSITY_ORDER,
  INITIAL_EQUIPMENT,
  INITIAL_ZONES,
} from './data/venueData';
import VenueScene from './components/scene/VenueScene';
import TopStatusBar from './components/ui/TopStatusBar';
import LeftSidebar from './components/ui/LeftSidebar';
import RightInspector from './components/ui/RightInspector';
import DemoControlDock from './components/ui/DemoControlDock';

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  const [equipment, setEquipment] = useState(INITIAL_EQUIPMENT);
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState(null);

  const [isRaining, setIsRaining] = useState(false);
  const [isNight, setIsNight] = useState(false);
  const [stageFailure, setStageFailure] = useState(false);
  const [crowdDensity, setCrowdDensity] = useState('medium');
  const [cameraGoal, setCameraGoal] = useState(CAMERA_PRESETS.isometric);

  const [incidents, setIncidents] = useState([
    {
      id: 'init-1',
      severity: 'normal',
      title: 'Digital Twin Online',
      message: 'All 9 campus zones and 12 equipment assets reporting nominal telemetry.',
      time: formatTime(),
    },
  ]);

  const addIncident = useCallback((severity, title, message) => {
    setIncidents((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        severity,
        title,
        message,
        time: formatTime(),
      },
      ...prev.slice(0, 18),
    ]);
  }, []);

  // Derive dynamic zone statuses & risk levels from simulation state
  const zones = useMemo(() => {
    return INITIAL_ZONES.map((zone) => {
      let status = 'operational';
      let riskLevel = 'low';

      const zoneExposed = equipment.some(
        (eq) =>
          eq.zoneId === zone.id && isRaining && eq.isOutdoor && !eq.isRelocated
      );

      if (zone.id === 'stage' && stageFailure) {
        status = 'critical';
        riskLevel = 'high';
      } else if (zoneExposed) {
        status = 'warning';
        riskLevel = 'high';
      } else if (
        (zone.id === 'grounds' || zone.id === 'entrance') &&
        crowdDensity === 'surge'
      ) {
        status = 'warning';
        riskLevel = 'high';
      } else if (
        (zone.id === 'grounds' || zone.id === 'food-court') &&
        crowdDensity === 'high'
      ) {
        riskLevel = 'medium';
      }

      return { ...zone, status, riskLevel };
    });
  }, [equipment, isRaining, stageFailure, crowdDensity]);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || null,
    [zones, selectedZoneId]
  );

  const selectedEquipment = useMemo(
    () => equipment.find((e) => e.id === selectedEquipmentId) || null,
    [equipment, selectedEquipmentId]
  );

  const zoneEquipment = useMemo(
    () =>
      selectedZoneId
        ? equipment.filter((e) => e.zoneId === selectedZoneId)
        : [],
    [equipment, selectedZoneId]
  );

  const exposedCount = useMemo(
    () =>
      equipment.filter((e) => isRaining && e.isOutdoor && !e.isRelocated).length,
    [equipment, isRaining]
  );

  // Selection handlers
  const handleSelectZone = useCallback(
    (zoneId, focusCamera = false) => {
      setSelectedZoneId(zoneId);
      setSelectedEquipmentId(null);
      if (focusCamera && zoneId) {
        const z = INITIAL_ZONES.find((item) => item.id === zoneId);
        if (z) {
          setCameraGoal({
            position: z.cameraPos,
            target: z.focusTarget,
          });
        }
      }
    },
    []
  );

  const handleSelectEquipment = useCallback(
    (eqId, focusCamera = false) => {
      setSelectedEquipmentId(eqId);
      setSelectedZoneId(null);
      if (focusCamera && eqId) {
        const eq = equipment.find((item) => item.id === eqId);
        if (eq) {
          const pos = eq.isRelocated ? eq.warehouseSlot : eq.originalPosition;
          setCameraGoal({
            position: [pos[0] + 10, pos[1] + 9, pos[2] + 12],
            target: pos,
          });
        }
      }
    },
    [equipment]
  );

  // Equipment relocation handlers
  const handleRelocateEquipment = useCallback(
    (eqId) => {
      const target = equipment.find((e) => e.id === eqId);
      if (!target || !target.relocatable || target.isRelocated) return;

      setEquipment((prev) =>
        prev.map((e) =>
          e.id === eqId
            ? {
                ...e,
                isRelocated: true,
                isMoving: true,
                protectionState: 'relocated',
                currentLocation: 'In Transit -> Storage Warehouse',
              }
            : e
        )
      );
      addIncident(
        'info',
        'Equipment Relocation Started',
        `${target.name} dispatched to Storage Warehouse.`
      );
    },
    [equipment, addIncident]
  );

  const handleReturnEquipment = useCallback(
    (eqId) => {
      const target = equipment.find((e) => e.id === eqId);
      if (!target || !target.isRelocated) return;

      setEquipment((prev) =>
        prev.map((e) =>
          e.id === eqId
            ? {
                ...e,
                isRelocated: false,
                isMoving: true,
                protectionState: e.isOutdoor ? 'exposed' : 'protected',
                currentLocation: `Returning -> ${e.zoneName}`,
              }
            : e
        )
      );
      addIncident(
        'normal',
        'Equipment Returning',
        `${target.name} returning to ${target.zoneName}.`
      );
    },
    [equipment, addIncident]
  );

  const handleArriveAtDestination = useCallback((eqId) => {
    setEquipment((prev) =>
      prev.map((e) => {
        if (e.id !== eqId || !e.isMoving) return e;
        return {
          ...e,
          isMoving: false,
          currentLocation: e.isRelocated
            ? 'Storage Warehouse (Protected Bay)'
            : INITIAL_EQUIPMENT.find((init) => init.id === eqId)?.currentLocation ||
              e.zoneName,
        };
      })
    );
  }, []);

  const handleRelocateAllExposed = useCallback(() => {
    const toMove = equipment.filter(
      (e) => e.isOutdoor && e.relocatable && !e.isRelocated
    );
    if (toMove.length === 0) return;

    setEquipment((prev) =>
      prev.map((e) =>
        e.isOutdoor && e.relocatable && !e.isRelocated
          ? {
              ...e,
              isRelocated: true,
              isMoving: true,
              protectionState: 'relocated',
              currentLocation: 'In Transit -> Storage Warehouse',
            }
          : e
      )
    );
    addIncident(
      'info',
      'Bulk Warehouse Relocation',
      `Relocating ${toMove.length} exposed outdoor assets to Storage Warehouse.`
    );
  }, [equipment, addIncident]);

  // Demo simulation triggers
  const handleTriggerRain = useCallback(() => {
    setIsRaining(true);
    addIncident(
      'warning',
      'Heavy Rain Detected',
      'Outdoor equipment highlighted in red. Relocate vulnerable gear to Warehouse.'
    );
  }, [addIncident]);

  const handleClearWeather = useCallback(() => {
    setIsRaining(false);
    addIncident(
      'normal',
      'Weather Cleared',
      'Rainfall subsided across campus. Outdoor operations resuming.'
    );
  }, [addIncident]);

  const handleTriggerStageFailure = useCallback(() => {
    setStageFailure((prev) => {
      const next = !prev;
      setEquipment((eqList) =>
        eqList.map((e) =>
          e.zoneId === 'stage' &&
          (e.type === 'led_screen' ||
            e.type === 'lighting' ||
            e.type === 'stage_structure')
            ? { ...e, isAffectedByFailure: next }
            : e
        )
      );
      if (next) {
        addIncident(
          'critical',
          'Main Stage Equipment Failure',
          'LED Wall & DMX Lighting Rig fault detected! Consider Indoor Auditorium backup.'
        );
      } else {
        addIncident(
          'normal',
          'Stage Systems Restored',
          'Main Stage LED & Lighting subsystems cleared fault state.'
        );
      }
      return next;
    });
  }, [addIncident]);

  const handleCrowdIncrease = useCallback(() => {
    const idx = CROWD_DENSITY_ORDER.indexOf(crowdDensity);
    if (idx < CROWD_DENSITY_ORDER.length - 1) {
      const next = CROWD_DENSITY_ORDER[idx + 1];
      setCrowdDensity(next);
      const info = CROWD_DENSITY_LEVELS[next];
      addIncident(
        next === 'surge' ? 'critical' : 'warning',
        `Crowd Density: ${info.label}`,
        `Outdoor ground occupancy reached ${info.percentage}% (${info.count} simulated agents).`
      );
    }
  }, [crowdDensity, addIncident]);

  const handleCrowdDecrease = useCallback(() => {
    const idx = CROWD_DENSITY_ORDER.indexOf(crowdDensity);
    if (idx > 0) {
      const next = CROWD_DENSITY_ORDER[idx - 1];
      setCrowdDensity(next);
      const info = CROWD_DENSITY_LEVELS[next];
      addIncident(
        'normal',
        `Crowd Density: ${info.label}`,
        `Crowd density reduced to ${info.percentage}%.`
      );
    }
  }, [crowdDensity, addIncident]);

  const handleResetEnvironment = useCallback(() => {
    setEquipment(INITIAL_EQUIPMENT);
    setSelectedZoneId(null);
    setSelectedEquipmentId(null);
    setIsRaining(false);
    setStageFailure(false);
    setCrowdDensity('medium');
    setCameraGoal({ ...CAMERA_PRESETS.isometric });
    setIncidents([
      {
        id: `reset-${Date.now()}`,
        severity: 'normal',
        title: 'Environment Reset',
        message: 'All zones, equipment positions, weather, and crowd levels restored.',
        time: formatTime(),
      },
    ]);
  }, []);

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      <TopStatusBar
        isRaining={isRaining}
        isNight={isNight}
        stageFailure={stageFailure}
        crowdDensity={crowdDensity}
        equipment={equipment}
        onToggleNight={() => setIsNight((n) => !n)}
        onResetCamera={() => setCameraGoal({ ...CAMERA_PRESETS.isometric })}
      />

      <div className="flex-1 flex min-h-0 relative">
        <LeftSidebar
          zones={zones}
          equipment={equipment}
          selectedZoneId={selectedZoneId}
          selectedEquipmentId={selectedEquipmentId}
          onSelectZone={handleSelectZone}
          onSelectEquipment={handleSelectEquipment}
          isRaining={isRaining}
        />

        {/* 3D Digital Twin Viewport */}
        <main className="flex-1 relative min-w-0 bg-slate-900">
          <VenueScene
            zones={zones}
            equipment={equipment}
            selectedZoneId={selectedZoneId}
            selectedEquipmentId={selectedEquipmentId}
            onSelectZone={handleSelectZone}
            onSelectEquipment={handleSelectEquipment}
            onArriveAtDestination={handleArriveAtDestination}
            isRaining={isRaining}
            isNight={isNight}
            stageFailure={stageFailure}
            crowdDensity={crowdDensity}
            cameraGoal={cameraGoal}
            onCameraGoalReached={() => setCameraGoal(null)}
          />

          {/* Compact Visual Legend Overlay */}
          <div className="absolute top-3 left-3 z-10 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800/90 backdrop-blur-md text-[11px] space-y-1 pointer-events-none">
            <div className="font-semibold text-slate-300 text-[10px] uppercase tracking-wider mb-1">
              Asset Status Legend
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-slate-300">Exposed / Failure Alert</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-300">Protected / Sheltered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span className="text-slate-300">Relocated to Warehouse</span>
            </div>
          </div>

          <DemoControlDock
            isRaining={isRaining}
            stageFailure={stageFailure}
            exposedCount={exposedCount}
            onTriggerRain={handleTriggerRain}
            onClearWeather={handleClearWeather}
            onTriggerStageFailure={handleTriggerStageFailure}
            onCrowdIncrease={handleCrowdIncrease}
            onCrowdDecrease={handleCrowdDecrease}
            onRelocateAllExposed={handleRelocateAllExposed}
            onResetEnvironment={handleResetEnvironment}
            onSelectCameraPreset={(preset) => setCameraGoal({ ...preset })}
          />
        </main>

        <RightInspector
          selectedZone={selectedZone}
          selectedEquipment={selectedEquipment}
          zoneEquipment={zoneEquipment}
          incidents={incidents}
          isRaining={isRaining}
          onClearSelection={() => {
            setSelectedZoneId(null);
            setSelectedEquipmentId(null);
          }}
          onSelectEquipment={handleSelectEquipment}
          onRelocateEquipment={handleRelocateEquipment}
          onReturnEquipment={handleReturnEquipment}
        />
      </div>
    </div>
  );
}
