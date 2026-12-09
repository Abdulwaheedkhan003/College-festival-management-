import { useEffect, useMemo } from 'react';
import {
  CAMERA_PRESETS,
  INITIAL_ZONES,
} from './data/venueData';
import { useSimulationStore } from './store/simulationStore';
import VenueScene from './components/scene/VenueScene';
import TopStatusBar from './components/ui/TopStatusBar';
import LeftSidebar from './components/ui/LeftSidebar';
import RightInspector from './components/ui/RightInspector';
import DemoControlDock from './components/ui/DemoControlDock';

export default function App() {
  const {
    equipment,
    selectedZoneId,
    selectedEquipmentId,
    isRaining,
    isNight,
    stageFailure,
    crowdDensity,
    crowdEvacuated,
    isSimRunning,
    autoRotate,
    simMinutes,
    cameraGoal,
    incidents,
    metrics,
    tickSimulation,
    selectZone,
    selectEquipment,
    setCameraGoal,
    toggleNight,
    toggleSimRunning,
    toggleAutoRotate,
    triggerRain,
    clearWeather,
    triggerStageFailure,
    increaseCrowd,
    decreaseCrowd,
    toggleCrowdEvacuation,
    relocateEquipment,
    returnEquipment,
    arriveAtDestination,
    relocateAllExposed,
    resetEnvironment,
  } = useSimulationStore();

  // Independent simulation progression tick (1s = 1 simulated minute)
  useEffect(() => {
    const timer = setInterval(() => {
      tickSimulation();
    }, 1000);
    return () => clearInterval(timer);
  }, [tickSimulation]);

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
        crowdDensity === 'surge' &&
        !crowdEvacuated
      ) {
        status = 'warning';
        riskLevel = 'high';
      } else if (
        (zone.id === 'grounds' || zone.id === 'food-court') &&
        crowdDensity === 'high' &&
        !crowdEvacuated
      ) {
        riskLevel = 'medium';
      }

      return { ...zone, status, riskLevel };
    });
  }, [equipment, isRaining, stageFailure, crowdDensity, crowdEvacuated]);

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

  return (
    <div className="w-screen h-screen flex flex-col bg-[#04070f] text-slate-100 overflow-hidden select-none">
      <TopStatusBar
        isRaining={isRaining}
        isNight={isNight}
        stageFailure={stageFailure}
        crowdDensity={crowdDensity}
        equipment={equipment}
        metrics={metrics}
        simMinutes={simMinutes}
        isSimRunning={isSimRunning}
        autoRotate={autoRotate}
        onToggleNight={toggleNight}
        onToggleSimRunning={toggleSimRunning}
        onToggleAutoRotate={toggleAutoRotate}
        onResetCamera={() => setCameraGoal({ ...CAMERA_PRESETS.isometric })}
      />

      <div className="flex-1 flex min-h-0 relative">
        <LeftSidebar
          zones={zones}
          equipment={equipment}
          selectedZoneId={selectedZoneId}
          selectedEquipmentId={selectedEquipmentId}
          onSelectZone={selectZone}
          onSelectEquipment={selectEquipment}
          isRaining={isRaining}
        />

        {/* 3D Digital Twin Viewport (Primary Visual Focus) */}
        <main className="flex-1 relative min-w-0 bg-[#04070f]">
          <VenueScene
            zones={zones}
            equipment={equipment}
            selectedZoneId={selectedZoneId}
            selectedEquipmentId={selectedEquipmentId}
            onSelectZone={selectZone}
            onSelectEquipment={selectEquipment}
            onArriveAtDestination={arriveAtDestination}
            isRaining={isRaining}
            isNight={isNight}
            stageFailure={stageFailure}
            crowdDensity={crowdDensity}
            cameraGoal={cameraGoal}
            autoRotate={autoRotate}
            onCameraGoalReached={() => setCameraGoal(null)}
          />

          {/* Futuristic Glassmorphic Legend & Live Metrics Overlay */}
          <div className="absolute top-3 left-3 z-10 px-3 py-2.5 rounded-xl bg-[#050914]/70 border border-white/10 backdrop-blur-xl text-[11px] space-y-1.5 pointer-events-none shadow-2xl">
            <div className="font-semibold text-cyan-300/90 text-[10px] uppercase tracking-widest">
              Telemetry Legend
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <span className="text-slate-300">Exposed / Critical</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span className="text-slate-300">Protected / Nominal</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              <span className="text-slate-300">Relocated (Warehouse)</span>
            </div>
            <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-4 text-[10px] text-slate-400">
              <span>Mitigation Saved</span>
              <span className="text-cyan-300 font-mono font-semibold">
                ${metrics.mitigationSavingsUsd.toLocaleString()}
              </span>
            </div>
          </div>

          <DemoControlDock
            isRaining={isRaining}
            stageFailure={stageFailure}
            crowdEvacuated={crowdEvacuated}
            exposedCount={exposedCount}
            onTriggerRain={triggerRain}
            onClearWeather={clearWeather}
            onTriggerStageFailure={triggerStageFailure}
            onCrowdIncrease={increaseCrowd}
            onCrowdDecrease={decreaseCrowd}
            onToggleCrowdEvacuation={toggleCrowdEvacuation}
            onRelocateAllExposed={relocateAllExposed}
            onResetEnvironment={resetEnvironment}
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
            selectZone(null);
            selectEquipment(null);
          }}
          onSelectEquipment={selectEquipment}
          onRelocateEquipment={relocateEquipment}
          onReturnEquipment={returnEquipment}
        />
      </div>
    </div>
  );
}
