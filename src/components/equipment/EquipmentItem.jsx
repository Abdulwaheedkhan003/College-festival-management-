import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import EquipmentModels from './EquipmentModels';

export default function EquipmentItem({
  item,
  isSelected,
  onSelectEquipment,
  onArriveAtDestination,
  isRaining,
  isNight,
}) {
  const groupRef = useRef();
  const ringRef = useRef();
  const [hovered, setHovered] = useState(false);

  const targetVec = new THREE.Vector3(
    ...(item.isRelocated ? item.warehouseSlot : item.originalPosition)
  );

  // Determine alert & protection visual state
  const isExposedAlert = isRaining && item.isOutdoor && !item.isRelocated;
  const isFailureAlert = item.isAffectedByFailure;

  const ringColor = isFailureAlert
    ? '#ef4444'
    : isExposedAlert
      ? '#ef4444'
      : item.isRelocated
        ? '#06b6d4'
        : item.protectionState === 'protected'
          ? '#10b981'
          : '#3b82f6';

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    const currentPos = groupRef.current.position;
    const dist = currentPos.distanceTo(targetVec);

    if (dist > 0.08) {
      const speed = Math.min(1, delta * 2.6);
      currentPos.lerp(targetVec, speed);
      // Subtle transport lift arc while moving
      const arcLift = Math.sin(Math.min(1, dist / 20) * Math.PI) * 1.4;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        currentPos.y,
        targetVec.y + arcLift,
        0.25
      );
    } else {
      currentPos.copy(targetVec);
      if (item.isMoving) {
        onArriveAtDestination(item.id);
      }
    }

    // Pulse warning ring when exposed in rain or stage failure
    if (ringRef.current) {
      if (isExposedAlert || isFailureAlert) {
        const pulse = 1 + Math.sin(clock.getElapsedTime() * 6) * 0.14;
        ringRef.current.scale.set(pulse, pulse, 1);
      } else {
        ringRef.current.scale.set(1, 1, 1);
      }
    }
  });

  const showRing =
    isSelected || hovered || isExposedAlert || isFailureAlert || item.isRelocated;

  return (
    <group
      ref={groupRef}
      position={item.isRelocated ? item.warehouseSlot : item.originalPosition}
      onClick={(e) => {
        e.stopPropagation();
        onSelectEquipment(item.id);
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
      <EquipmentModels
        type={item.type}
        isNight={isNight}
        isExposedAlert={isExposedAlert}
        isAffectedByFailure={isFailureAlert}
        isRelocated={item.isRelocated}
      />

      {/* Ground Status / Selection Ring */}
      {showRing && (
        <mesh
          ref={ringRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.08, 0]}
        >
          <ringGeometry args={[1.15, 1.42, 24]} />
          <meshBasicMaterial
            color={ringColor}
            transparent
            opacity={isSelected || isExposedAlert || isFailureAlert ? 0.92 : 0.6}
          />
        </mesh>
      )}

      {/* Floating Warning / Selection Tag */}
      {(hovered || isSelected || isFailureAlert) && (
        <Html
          position={[0, item.type === 'stage_structure' ? 8.2 : 3.2, 0]}
          center
          distanceFactor={38}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border shadow-lg whitespace-nowrap flex items-center gap-1.5 backdrop-blur-md ${
              isFailureAlert
                ? 'bg-red-950/90 border-red-500 text-red-200 animate-pulse'
                : isExposedAlert
                  ? 'bg-red-950/85 border-red-400 text-red-100'
                  : item.isRelocated
                    ? 'bg-cyan-950/90 border-cyan-500 text-cyan-200'
                    : 'bg-slate-950/90 border-slate-600 text-slate-100'
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: ringColor }}
            />
            <span>{item.name}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
