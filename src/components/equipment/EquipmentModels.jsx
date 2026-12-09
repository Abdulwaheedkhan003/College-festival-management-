import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { createStageLedMaterial } from '../../shaders/stageVisualizerShader';

export default function EquipmentModels({
  type,
  isNight,
  isExposedAlert,
  isAffectedByFailure,
  isRelocated,
}) {
  const ledMaterial = useMemo(() => createStageLedMaterial(), []);

  useFrame(({ clock }) => {
    if (type === 'led_screen') {
      ledMaterial.uniforms.uTime.value = clock.getElapsedTime();
      ledMaterial.uniforms.uFailure.value = isAffectedByFailure ? 1.0 : 0.0;
      ledMaterial.uniforms.uDimmed.value = isRelocated ? 1.0 : 0.0;
    }
  });

  const alertEmissive = isAffectedByFailure
    ? '#ef4444'
    : isExposedAlert
      ? '#dc2626'
      : null;

  switch (type) {
    case 'speaker':
      return (
        <group>
          {/* Subwoofer Base */}
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 1.1, 1.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Line Array Rig Stack */}
          <mesh position={[0, 1.75, 0]} castShadow>
            <boxGeometry args={[1.15, 1.2, 0.9]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.4}
              metalness={0.4}
              emissive={alertEmissive || '#000000'}
              emissiveIntensity={alertEmissive ? 0.55 : 0}
            />
          </mesh>
          {/* Speaker Grilles */}
          {[1.4, 1.75, 2.1].map((y, i) => (
            <mesh key={i} position={[0, y, 0.47]}>
              <boxGeometry args={[0.95, 0.24, 0.04]} />
              <meshStandardMaterial
                color={isAffectedByFailure ? '#ef4444' : '#38bdf8'}
                emissive={isAffectedByFailure ? '#ef4444' : '#0284c7'}
                emissiveIntensity={isAffectedByFailure ? 1.4 : isNight ? 0.8 : 0.25}
              />
            </mesh>
          ))}
        </group>
      );

    case 'led_screen':
      return (
        <group>
          {/* Support Frame */}
          <mesh position={[0, 2.2, -0.15]} castShadow>
            <boxGeometry args={[5.4, 3.2, 0.3]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
          </mesh>
          {/* LED Display Surface (Custom GLSL Shader) */}
          <mesh position={[0, 2.2, 0.05]} material={ledMaterial}>
            <boxGeometry args={[5.0, 2.8, 0.08]} />
          </mesh>
          {/* Base Stand */}
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[3.4, 0.7, 0.9]} />
            <meshStandardMaterial color="#334155" metalness={0.6} />
          </mesh>
        </group>
      );

    case 'lighting':
      return (
        <group>
          {/* Tripod / Tower Base */}
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.32, 3.6, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Crossbar */}
          <mesh position={[0, 3.6, 0]} castShadow>
            <boxGeometry args={[2.6, 0.2, 0.25]} />
            <meshStandardMaterial color="#334155" metalness={0.8} />
          </mesh>
          {/* 4 Spot Canisters */}
          {[-0.95, -0.32, 0.32, 0.95].map((x, i) => (
            <mesh key={i} position={[x, 3.35, 0.12]} rotation={[0.35, 0, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.14, 0.35, 8]} />
              <meshStandardMaterial
                color="#0f172a"
                emissive={
                  isAffectedByFailure
                    ? '#ef4444'
                    : isRelocated
                      ? '#000000'
                      : '#f59e0b'
                }
                emissiveIntensity={
                  isAffectedByFailure ? 1.4 : isRelocated ? 0 : isNight ? 1.8 : 0.4
                }
              />
            </mesh>
          ))}
        </group>
      );

    case 'generator':
      return (
        <group>
          {/* Heavy Skid Base */}
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.36, 1.6]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          {/* Generator Enclosure */}
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 1.25, 1.35]} />
            <meshStandardMaterial
              color={isExposedAlert ? '#991b1b' : '#d97706'}
              roughness={0.45}
              metalness={0.35}
            />
          </mesh>
          {/* Exhaust Stack */}
          <mesh position={[0.9, 1.8, -0.3]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.65, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          {/* Control Panel */}
          <mesh position={[-1.26, 0.95, 0]}>
            <boxGeometry args={[0.06, 0.65, 0.7]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive={isAffectedByFailure ? '#ef4444' : '#22c55e'}
              emissiveIntensity={0.9}
            />
          </mesh>
        </group>
      );

    case 'stage_structure':
      return (
        <group>
          {/* Overhead Truss Roof Canopy */}
          <mesh position={[0, 6.9, 0]} castShadow>
            <boxGeometry args={[17.8, 0.65, 9.2]} />
            <meshStandardMaterial
              color={isAffectedByFailure ? '#7f1d1d' : '#312e81'}
              emissive={isAffectedByFailure ? '#dc2626' : '#000000'}
              emissiveIntensity={isAffectedByFailure ? 0.55 : 0}
              roughness={0.45}
              metalness={0.4}
            />
          </mesh>
          {/* Front Fascia */}
          <mesh position={[0, 6.45, 4.55]}>
            <boxGeometry args={[17.2, 0.45, 0.15]} />
            <meshStandardMaterial
              color={isAffectedByFailure ? '#ef4444' : '#6366f1'}
              emissive={isAffectedByFailure ? '#ef4444' : '#4f46e5'}
              emissiveIntensity={0.9}
            />
          </mesh>
        </group>
      );

    case 'backup_equipment':
    default:
      return (
        <group>
          {/* Flight Case / Rack */}
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 1.3, 1.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
          </mesh>
          {/* Cyan Status Strip */}
          <mesh position={[0, 0.95, 0.56]}>
            <boxGeometry args={[1.2, 0.25, 0.04]} />
            <meshStandardMaterial
              color="#06b6d4"
              emissive="#0891b2"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      );
  }
}
