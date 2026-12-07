import { useState } from 'react';
import { MapPin, Box, ArrowRight, ShieldAlert, CheckCircle2, Truck } from 'lucide-react';

export default function LeftSidebar({
  zones,
  equipment,
  selectedZoneId,
  selectedEquipmentId,
  onSelectZone,
  onSelectEquipment,
  isRaining,
}) {
  const [activeTab, setActiveTab] = useState('zones');

  return (
    <aside className="w-72 shrink-0 bg-slate-950/90 border-r border-slate-800/90 flex flex-col z-10 backdrop-blur-md">
      {/* Tab Switcher */}
      <div className="p-2 border-b border-slate-800/80 grid grid-cols-2 gap-1.5">
        <button
          onClick={() => setActiveTab('zones')}
          className={`py-1.5 px-2.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'zones'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          Zones ({zones.length})
        </button>
        <button
          onClick={() => setActiveTab('equipment')}
          className={`py-1.5 px-2.5 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'equipment'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          Inventory ({equipment.length})
        </button>
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {activeTab === 'zones'
          ? zones.map((zone) => {
              const isSelected = selectedZoneId === zone.id;
              const statusDot =
                zone.status === 'critical'
                  ? 'bg-red-500 animate-pulse'
                  : zone.status === 'warning'
                    ? 'bg-amber-400'
                    : 'bg-emerald-400';

              const riskBadge =
                zone.riskLevel === 'high'
                  ? 'text-red-300 bg-red-500/15 border-red-500/30'
                  : zone.riskLevel === 'medium'
                    ? 'text-amber-300 bg-amber-500/15 border-amber-500/30'
                    : 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30';

              return (
                <button
                  key={zone.id}
                  onClick={() => onSelectZone(zone.id, true)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer group ${
                    isSelected
                      ? 'bg-indigo-950/60 border-indigo-500/70 shadow-md'
                      : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot}`} />
                      <span className="text-xs font-semibold text-slate-100 truncate">
                        {zone.shortName}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-medium uppercase px-1.5 py-0.5 rounded border ${riskBadge}`}
                    >
                      {zone.riskLevel}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">{zone.capacity}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 shrink-0" />
                  </div>
                </button>
              );
            })
          : equipment.map((item) => {
              const isSelected = selectedEquipmentId === item.id;
              const isExposedAlert = isRaining && item.isOutdoor && !item.isRelocated;

              return (
                <button
                  key={item.id}
                  onClick={() => onSelectEquipment(item.id, true)}
                  className={`w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/60 border-indigo-500/70 shadow-md'
                      : isExposedAlert || item.isAffectedByFailure
                        ? 'bg-red-950/30 border-red-500/40 hover:border-red-400/70'
                        : 'bg-slate-900/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100 leading-snug">
                      {item.name}
                    </span>
                    {item.isRelocated ? (
                      <Truck className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    ) : isExposedAlert || item.isAffectedByFailure ? (
                      <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5 animate-pulse" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="mt-1 text-[11px] text-slate-400 truncate">
                    {item.currentLocation}
                  </div>

                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {item.typeLabel}
                    </span>
                    {item.isRelocated ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-medium">
                        Relocated
                      </span>
                    ) : isExposedAlert ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40 font-medium">
                        Exposed
                      </span>
                    ) : item.protectionState === 'protected' ? (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                        Protected
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
      </div>
    </aside>
  );
}
