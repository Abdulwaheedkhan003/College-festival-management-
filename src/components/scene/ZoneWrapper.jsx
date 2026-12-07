import { useState } from 'react';
import { Html } from '@react-three/drei';

export default function ZoneWrapper({
  zone,
  isSelected,
  onSelectZone,
  children,
  labelOffset = [0, 6.5, 0],
}) {
  const [hovered, setHovered] = useState(false);

  const [width, depth] = zone.size;
  const statusColor =
    zone.status === 'critical'
      ? '#ef4444'
      : zone.status === 'warning'
        ? '#f59e0b'
        : zone.accentColor || '#38bdf8';

  return (
    <group
      position={zone.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelectZone(zone.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {children}

      {/* Selection / Hover ground perimeter highlight */}
      {(isSelected || hovered || zone.status !== 'operational') && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry
            args={[
              Math.max(width, depth) * 0.48,
              Math.max(width, depth) * 0.51,
              4,
            ]}
          />
          <meshBasicMaterial
            color={statusColor}
            transparent
            opacity={isSelected ? 0.85 : zone.status !== 'operational' ? 0.65 : 0.45}
          />
        </mesh>
      )}

      {/* Subtle corner brackets when selected */}
      {isSelected && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width + 1.2, depth + 1.2]} />
          <meshBasicMaterial
            color={statusColor}
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Floating Zone Tag on Hover or Selection */}
      {(hovered || isSelected) && (
        <Html
          position={labelOffset}
          center
          distanceFactor={42}
          style={{ pointerEvents: 'none' }}
        >
          <div className="px-2.5 py-1 rounded-md bg-slate-950/90 border border-slate-700/80 shadow-xl backdrop-blur-md whitespace-nowrap flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <span className="text-[11px] font-semibold text-slate-100 tracking-wide">
              {zone.shortName}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
