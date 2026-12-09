import {
  Activity,
  CloudRain,
  Sun,
  Moon,
  Users,
  ShieldAlert,
  ShieldCheck,
  Package,
  Compass,
  Play,
  Pause,
  Zap,
  HeartPulse,
  RotateCw,
} from 'lucide-react';
import { CROWD_DENSITY_LEVELS } from '../../data/venueData';

export default function TopStatusBar({
  isRaining,
  isNight,
  stageFailure,
  crowdDensity,
  equipment,
  metrics,
  simMinutes = 0,
  isSimRunning = true,
  autoRotate = false,
  onToggleNight,
  onToggleSimRunning,
  onToggleAutoRotate,
  onResetCamera,
}) {
  const crowdInfo = CROWD_DENSITY_LEVELS[crowdDensity];

  const exposedCount = equipment.filter(
    (e) => isRaining && e.isOutdoor && !e.isRelocated
  ).length;
  const relocatedCount = equipment.filter((e) => e.isRelocated).length;
  const failedCount = equipment.filter((e) => e.isAffectedByFailure).length;

  const overallStatus =
    stageFailure || failedCount > 0
      ? { label: 'CRITICAL INCIDENT', color: 'bg-red-500/20 text-red-300 border-red-500/50' }
      : isRaining && exposedCount > 0
        ? { label: 'WEATHER ALERT', color: 'bg-amber-500/20 text-amber-300 border-amber-500/50' }
        : { label: 'OPERATIONAL', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50' };

  return (
    <header className="h-14 shrink-0 bg-slate-950/95 border-b border-slate-800/90 px-4 flex items-center justify-between gap-4 z-20 backdrop-blur-md">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
          <Activity className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-tight text-slate-100">
              FestTwin 3D
            </h1>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              Digital Twin
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-none">
            College Festival Venue Operations Monitor
          </p>
        </div>
      </div>

      {/* Live Telemetry Pills */}
      <div className="hidden lg:flex items-center gap-2">
        {/* Overall Event Status */}
        <div
          className={`px-2.5 py-1 rounded-md border text-xs font-semibold flex items-center gap-1.5 ${overallStatus.color}`}
        >
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          <span>{overallStatus.label}</span>
        </div>

        {/* Event Health Score */}
        {metrics && (
          <div className="px-2.5 py-1 rounded-md bg-slate-900/90 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Health:</span>
            <span
              className={`font-mono font-bold ${
                metrics.eventHealthScore >= 80
                  ? 'text-emerald-400'
                  : metrics.eventHealthScore >= 55
                    ? 'text-amber-400'
                    : 'text-red-400'
              }`}
            >
              {metrics.eventHealthScore}%
            </span>
          </div>
        )}

        {/* Power Load */}
        {metrics && (
          <div className="px-2.5 py-1 rounded-md bg-slate-900/90 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-violet-400" />
            <span className="font-mono text-slate-200">
              {metrics.powerLoadKw}/{metrics.powerCapacityKw} kW
            </span>
          </div>
        )}

        {/* Weather Indicator */}
        <div
          className={`px-2.5 py-1 rounded-md border text-xs font-medium flex items-center gap-1.5 ${
            isRaining
              ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
              : 'bg-slate-900 text-slate-300 border-slate-700/80'
          }`}
        >
          {isRaining ? (
            <CloudRain className="w-3.5 h-3.5 text-sky-400" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>{isRaining ? 'Heavy Rain' : 'Clear Weather'}</span>
        </div>

        {/* Crowd Density */}
        <div className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700/80 text-xs font-medium text-slate-200 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <span>Crowd:</span>
          <span className="font-semibold" style={{ color: crowdInfo.color }}>
            {crowdInfo.label} ({crowdInfo.percentage}%)
          </span>
        </div>

        {/* Equipment Protection */}
        <div className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700/80 text-xs font-medium text-slate-200 flex items-center gap-2">
          {exposedCount > 0 ? (
            <span className="flex items-center gap-1 text-red-400 font-semibold">
              <ShieldAlert className="w-3.5 h-3.5" />
              {exposedCount} Exposed
            </span>
          ) : (
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              0 Exposed
            </span>
          )}
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-cyan-300">
            <Package className="w-3.5 h-3.5" />
            {relocatedCount} Relocated
          </span>
        </div>
      </div>

      {/* View & Sim Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSimRunning}
          className="px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-mono text-cyan-300 flex items-center gap-1.5 transition-colors cursor-pointer"
          title={isSimRunning ? 'Pause Simulation' : 'Resume Simulation'}
        >
          {isSimRunning ? (
            <Pause className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <Play className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span>T+{simMinutes}m</span>
        </button>

        <button
          onClick={onToggleAutoRotate}
          className={`px-2.5 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
            autoRotate
              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
          }`}
          title="Toggle 360° Auto-Rotation"
        >
          <RotateCw className={`w-3.5 h-3.5 text-cyan-400 ${autoRotate ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">360°</span>
        </button>

        <button
          onClick={onResetCamera}
          className="px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Reset to Isometric Overview"
        >
          <Compass className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Isometric</span>
        </button>

        <button
          onClick={onToggleNight}
          className={`px-2.5 py-1.5 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
            isNight
              ? 'bg-indigo-600/25 border-indigo-500/50 text-indigo-200 hover:bg-indigo-600/35'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-200 hover:bg-amber-500/25'
          }`}
          title="Toggle Day / Night Lighting"
        >
          {isNight ? (
            <>
              <Moon className="w-3.5 h-3.5 text-indigo-300" />
              <span className="hidden sm:inline">Night Mode</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Day Mode</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
