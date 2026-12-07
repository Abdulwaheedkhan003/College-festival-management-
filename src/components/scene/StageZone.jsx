import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import ZoneWrapper from './ZoneWrapper';

export default function StageZone({
  zone,
  isSelected,
  onSelectZone,
  isNight,
  stageFailure,
}) {
  const beamLeftRef = useRef();
  const beamRightRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (beamLeftRef.current) {
      beamLeftRef.current.rotation.z = Math.sin(t * 1.4) * 0.25 + 0.15;
    }
    if (beamRightRef.current) {
      beamRightRef.current.rotation.z = -Math.sin(t * 1.4) * 0.25 - 0.15;
    }
  });

  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 10.2, 0]}
    >
      {/* Concrete / Asphalt Stage Pad */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[22, 0.06, 13]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* Main Elevated Stage Deck */}
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[18, 1.4, 9.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Stage Performance Deck Surface */}
      <mesh position={[0, 1.41, 0.2]} receiveShadow>
        <boxGeometry args={[17.2, 0.05, 8.6]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.45} metalness={0.3} />
      </mesh>

      {/* Front Access Stairs (West & East) */}
      {[-7.5, 7.5].map((x, idx) => (
        <group key={idx} position={[x, 0, 5.1]}>
          <mesh position={[0, 0.25, 0.6]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.5, 0.6]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 1.1, 0.6]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Backstage Acoustic Wall */}
      <mesh position={[0, 4.4, -4.3]} castShadow receiveShadow>
        <boxGeometry args={[17.6, 6, 0.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* 4 Heavy Truss Support Pillars */}
      {[
        [-8.4, -4.2],
        [8.4, -4.2],
        [-8.4, 4.2],
        [8.4, 4.2],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 4.8, pz]} castShadow>
          <boxGeometry args={[0.55, 6.8, 0.55]} />
          <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.25} />
        </mesh>
      ))}

      {/* Stage Floor Monitors */}
      {[-4, -1.5, 1.5, 4].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, 1.62, 3.6]}
          rotation={[0.35, 0, 0]}
          castShadow
        >
          <boxGeometry args={[1.1, 0.38, 0.65]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
      ))}

      {/* Stage Lighting Beams (Active at night or operational) */}
      {!stageFailure && (
        <>
          <mesh
            ref={beamLeftRef}
            position={[-4.5, 4.8, 2.5]}
            rotation={[0.4, 0, 0.15]}
          >
            <coneGeometry args={[2.2, 7.5, 16, 1, true]} />
            <meshBasicMaterial
              color="#818cf8"
              transparent
              opacity={isNight ? 0.16 : 0.05}
              depthWrite={false}
              side={2}
            />
          </mesh>
          <mesh
            ref={beamRightRef}
            position={[4.5, 4.8, 2.5]}
            rotation={[0.4, 0, -0.15]}
          >
            <coneGeometry args={[2.2, 7.5, 16, 1, true]} />
            <meshBasicMaterial
              color="#ec4899"
              transparent
              opacity={isNight ? 0.16 : 0.05}
              depthWrite={false}
              side={2}
            />
          </mesh>
        </>
      )}

      {/* Stage Ambient / Night Concert Glow */}
      <pointLight
        position={[0, 6.2, 1]}
        color={stageFailure ? '#ef4444' : '#a78bfa'}
        intensity={stageFailure ? 8 : isNight ? 18 : 4}
        distance={20}
        decay={2}
      />

      {/* Backstage Generator Pad */}
      <mesh position={[-11.5, 0.06, -2]} receiveShadow>
        <boxGeometry args={[4.2, 0.12, 4.2]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
    </ZoneWrapper>
  );
}
