import {
  CloudRain,
  Sun,
  ZapOff,
  UserPlus,
  UserMinus,
  RotateCcw,
  Truck,
  Camera,
  Shield,
} from 'lucide-react';
import { CAMERA_PRESETS } from '../../data/venueData';

export default function DemoControlDock({
  isRaining,
  stageFailure,
  crowdEvacuated,
  exposedCount,
  onTriggerRain,
  onClearWeather,
  onTriggerStageFailure,
  onCrowdIncrease,
  onCrowdDecrease,
  onToggleCrowdEvacuation,
  onRelocateAllExposed,
  onResetEnvironment,
  onSelectCameraPreset,
}) {
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 max-w-[95%]">
      {/* Quick Camera Presets */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 border border-slate-800/90 backdrop-blur-md shadow-lg">
        <Camera className="w-3 h-3 text-slate-400 mr-0.5" />
        {Object.values(CAMERA_PRESETS).map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelectCameraPreset(preset)}
            className="px-2 py-0.5 rounded-full text-[10px] font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Main Demo Simulation Controls */}
      <div className="px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700/80 backdrop-blur-md shadow-2xl flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={onTriggerRain}
          disabled={isRaining}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
            isRaining
              ? 'bg-sky-500/30 text-sky-200 border border-sky-400/50 opacity-80'
              : 'bg-sky-600 hover:bg-sky-500 text-white shadow-sm'
          }`}
        >
          <CloudRain className="w-3.5 h-3.5" />
          Heavy Rain
        </button>

        <button
          onClick={onClearWeather}
          disabled={!isRaining}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed text-slate-100 border border-slate-700 transition-colors cursor-pointer"
        >
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          Clear Weather
        </button>

        <button
          onClick={onTriggerStageFailure}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
            stageFailure
              ? 'bg-red-600 text-white border border-red-400 animate-pulse'
              : 'bg-red-600/90 hover:bg-red-500 text-white shadow-sm'
          }`}
        >
          <ZapOff className="w-3.5 h-3.5" />
          {stageFailure ? 'Stage Failure Active' : 'Equipment Failure'}
        </button>

        <div className="h-5 w-px bg-slate-800 hidden sm:block" />

        <button
          onClick={onCrowdIncrease}
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
          Crowd +
        </button>

        <button
          onClick={onCrowdDecrease}
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors cursor-pointer"
        >
          <UserMinus className="w-3.5 h-3.5 text-amber-400" />
          Crowd -
        </button>

        <button
          onClick={onToggleCrowdEvacuation}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            crowdEvacuated
              ? 'bg-violet-600 text-white border border-violet-400'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-violet-300" />
          {crowdEvacuated ? 'In Auditorium' : 'Shelter Crowd'}
        </button>

        {isRaining && exposedCount > 0 && (
          <button
            onClick={onRelocateAllExposed}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white shadow-md transition-colors cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5" />
            Relocate Exposed ({exposedCount})
          </button>
        )}

        <div className="h-5 w-px bg-slate-800 hidden sm:block" />

        <button
          onClick={onResetEnvironment}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Environment
        </button>
      </div>
    </div>
  );
}
