import {
  AlertTriangle,
  Bell,
  MapPin,
  Package,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';

export default function RightInspector({
  selectedZone,
  selectedEquipment,
  zoneEquipment,
  incidents,
  isRaining,
  onClearSelection,
  onSelectEquipment,
  onRelocateEquipment,
  onReturnEquipment,
}) {
  return (
    <aside className="w-80 shrink-0 bg-slate-950/90 border-l border-slate-800/90 flex flex-col z-10 backdrop-blur-md">
      {/* Top Context Inspector */}
      <div className="p-3 border-b border-slate-800/80 flex-1 overflow-y-auto">
        {selectedEquipment ? (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
                  Equipment Telemetry
                </span>
                <h2 className="text-sm font-bold text-slate-100 mt-0.5">
                  {selectedEquipment.name}
                </h2>
              </div>
              <button
                onClick={onClearSelection}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400">Operational Status</div>
                <div
                  className={`font-semibold mt-0.5 capitalize ${
                    selectedEquipment.isAffectedByFailure
                      ? 'text-red-400'
                      : selectedEquipment.isRelocated
                        ? 'text-cyan-300'
                        : 'text-emerald-400'
                  }`}
                >
                  {selectedEquipment.isAffectedByFailure
                    ? 'Failure / Offline'
                    : selectedEquipment.isMoving
                      ? 'In Transit...'
                      : selectedEquipment.isRelocated
                        ? 'Relocated'
                        : 'Operational'}
                </div>
              </div>

              <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400">Protection State</div>
                <div className="font-semibold mt-0.5 flex items-center gap-1">
                  {selectedEquipment.isRelocated ? (
                    <span className="text-cyan-300 flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5" /> Relocated
                    </span>
                  ) : isRaining && selectedEquipment.isOutdoor ? (
                    <span className="text-red-400 flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" /> Exposed
                    </span>
                  ) : selectedEquipment.protectionState === 'protected' ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Protected
                    </span>
                  ) : (
                    <span className="text-slate-200">Outdoor (Clear)</span>
                  )}
                </div>
              </div>
            </div>

            {/* Location Tracking */}
            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Type</span>
                <span className="text-slate-200 font-medium">
                  {selectedEquipment.typeLabel}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Assigned Zone</span>
                <span className="text-slate-200 font-medium">
                  {selectedEquipment.zoneName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400 shrink-0">Current Location</span>
                <span className="text-cyan-300 font-medium text-right truncate">
                  {selectedEquipment.currentLocation}
                </span>
              </div>
            </div>

            {/* Relocation Actions */}
            {selectedEquipment.relocatable ? (
              <div className="pt-1">
                {!selectedEquipment.isRelocated ? (
                  <button
                    onClick={() => onRelocateEquipment(selectedEquipment.id)}
                    className="w-full py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
                  >
                    <Truck className="w-4 h-4" />
                    Relocate to Storage Warehouse
                  </button>
                ) : (
                  <button
                    onClick={() => onReturnEquipment(selectedEquipment.id)}
                    className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Return to Original Zone
                  </button>
                )}
              </div>
            ) : (
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400">
                Fixed structural or sheltered asset — cannot be relocated.
              </div>
            )}
          </div>
        ) : selectedZone ? (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
                  Zone Inspector
                </span>
                <h2 className="text-sm font-bold text-slate-100 mt-0.5">
                  {selectedZone.name}
                </h2>
              </div>
              <button
                onClick={onClearSelection}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Zone Status & Risk */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400">Operational Status</div>
                <div
                  className={`font-semibold mt-0.5 capitalize ${
                    selectedZone.status === 'critical'
                      ? 'text-red-400'
                      : selectedZone.status === 'warning'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {selectedZone.status}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] text-slate-400">Risk Level</div>
                <div
                  className={`font-semibold mt-0.5 uppercase ${
                    selectedZone.riskLevel === 'high'
                      ? 'text-red-400'
                      : selectedZone.riskLevel === 'medium'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {selectedZone.riskLevel}
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Capacity</span>
                <span className="text-slate-200 font-medium">
                  {selectedZone.capacity}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Equipment Availability</span>
                <span className="text-slate-200 font-medium">
                  {zoneEquipment.filter((e) => !e.isAffectedByFailure && !e.isRelocated).length}{' '}
                  / {zoneEquipment.length} Active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1 border-t border-slate-800/80">
                {selectedZone.description}
              </p>
            </div>

            {/* Equipment in this Zone */}
            {zoneEquipment.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-indigo-400" />
                  Zone Equipment ({zoneEquipment.length})
                </div>
                <div className="space-y-1">
                  {zoneEquipment.map((eq) => (
                    <button
                      key={eq.id}
                      onClick={() => onSelectEquipment(eq.id, true)}
                      className="w-full text-left px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs flex items-center justify-between cursor-pointer"
                    >
                      <span className="text-slate-200 truncate">{eq.name}</span>
                      <span
                        className={`text-[10px] font-medium ${
                          eq.isAffectedByFailure
                            ? 'text-red-400'
                            : eq.isRelocated
                              ? 'text-cyan-300'
                              : 'text-emerald-400'
                        }`}
                      >
                        {eq.isAffectedByFailure
                          ? 'Failed'
                          : eq.isRelocated
                            ? 'Relocated'
                            : 'Active'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
            <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 mb-2.5">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-semibold text-slate-200">
              No Zone or Equipment Selected
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Click any building, stage, or equipment asset in the 3D campus to inspect
              telemetry and trigger relocations.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Active Incident Notifications */}
      <div className="h-56 shrink-0 flex flex-col bg-slate-950/95">
        <div className="px-3 py-2 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Bell className="w-3.5 h-3.5 text-amber-400" />
            <span>Incident Notifications</span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
            {incidents.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
          {incidents.map((inc) => {
            const style =
              inc.severity === 'critical'
                ? 'bg-red-950/40 border-red-500/40 text-red-200'
                : inc.severity === 'warning'
                  ? 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                  : inc.severity === 'info'
                    ? 'bg-cyan-950/30 border-cyan-500/30 text-cyan-200'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300';

            return (
              <div
                key={inc.id}
                className={`p-2 rounded-md border text-[11px] leading-snug ${style}`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="font-semibold flex items-center gap-1">
                    {inc.severity === 'critical' && (
                      <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
                    )}
                    {inc.title}
                  </span>
                  <span className="text-[9px] font-mono opacity-70 shrink-0">
                    {inc.time}
                  </span>
                </div>
                <p className="opacity-85 text-[10px]">{inc.message}</p>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
