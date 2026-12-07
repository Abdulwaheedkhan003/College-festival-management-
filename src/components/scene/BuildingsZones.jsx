import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import ZoneWrapper from './ZoneWrapper';

export function AuditoriumZone({ zone, isSelected, onSelectZone, isNight }) {
  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 8.5, 0]}
    >
      {/* Foundation Plinth */}
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <boxGeometry args={[15.5, 0.5, 13.5]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>

      {/* Main Auditorium Hall */}
      <mesh position={[-0.6, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.5, 5.4, 11.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
      </mesh>

      {/* Architectural Sloped / Vaulted Roof */}
      <mesh position={[-0.4, 6.3, 0]} rotation={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[14.2, 0.9, 12.6]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.45} metalness={0.35} />
      </mesh>

      {/* East Glass Curtain-Wall Entrance */}
      <mesh position={[5.8, 2.7, 0]} castShadow>
        <boxGeometry args={[0.4, 4.4, 8.2]} />
        <meshStandardMaterial
          color={isNight ? '#fef08a' : '#7dd3fc'}
          emissive={isNight ? '#f59e0b' : '#0284c7'}
          emissiveIntensity={isNight ? 0.65 : 0.15}
          roughness={0.15}
          metalness={0.6}
        />
      </mesh>

      {/* Entrance Canopy & Columns */}
      <mesh position={[6.9, 4.7, 0]} castShadow>
        <boxGeometry args={[2.4, 0.35, 9]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      {[-3.6, 0, 3.6].map((z, i) => (
        <mesh key={i} position={[7.6, 2.4, z]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 4.4, 10]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}

      {/* Emergency Shelter Signboard */}
      <mesh position={[6.9, 5.2, 0]}>
        <boxGeometry args={[0.3, 0.7, 5.4]} />
        <meshStandardMaterial
          color="#0284c7"
          emissive="#0ea5e9"
          emissiveIntensity={0.5}
        />
      </mesh>
    </ZoneWrapper>
  );
}

export function WarehouseZone({ zone, isSelected, onSelectZone, isNight }) {
  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 7.5, 0]}
    >
      {/* Concrete Loading Apron */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[14, 0.1, 12]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* Open Storage Bay Floor (where relocated equipment parks visibly) */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[11.5, 0.08, 9.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* Hazard Striping along Loading Bay */}
      <mesh position={[-5.9, 0.14, 0]} receiveShadow>
        <boxGeometry args={[0.45, 0.04, 9.5]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>

      {/* Back & Side Industrial Walls (cutaway front/west for clear equipment visibility) */}
      <mesh position={[5.6, 2.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 5.2, 10]} />
        <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.7, -4.8]} castShadow receiveShadow>
        <boxGeometry args={[11.6, 5.2, 0.4]} />
        <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Steel Roof Truss & Translucent/Industrial Roof */}
      <mesh position={[0, 5.45, 0]} castShadow>
        <boxGeometry args={[12.2, 0.45, 10.6]} />
        <meshStandardMaterial
          color="#0f766e"
          roughness={0.5}
          metalness={0.45}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Support Columns */}
      {[
        [-5.6, -4.6],
        [-5.6, 4.6],
        [5.6, 4.6],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 2.7, pz]} castShadow>
          <boxGeometry args={[0.45, 5.2, 0.45]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* Warehouse Bay Interior Light */}
      <pointLight
        position={[0, 4.6, 0]}
        color="#bae6fd"
        intensity={isNight ? 12 : 4}
        distance={16}
        decay={2}
      />
    </ZoneWrapper>
  );
}

export function OpsCentreZone({ zone, isSelected, onSelectZone, isNight }) {
  const beaconRef = useRef();

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      const pulse = 0.6 + Math.sin(clock.getElapsedTime() * 4) * 0.4;
      beaconRef.current.material.emissiveIntensity = pulse * 2.2;
    }
  });

  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 7.2, 0]}
    >
      {/* Base Pad */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[10.5, 0.2, 9]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>

      {/* Modular Command Cabin */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 3.4, 6.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.35} />
      </mesh>

      {/* Accent Roof Trim */}
      <mesh position={[0, 3.7, 0]} castShadow>
        <boxGeometry args={[9, 0.3, 6.7]} />
        <meshStandardMaterial color="#0d9488" roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Observation Windows */}
      <mesh position={[-4.26, 2.1, 0]}>
        <boxGeometry args={[0.1, 1.4, 4.4]} />
        <meshStandardMaterial
          color={isNight ? '#5eead4' : '#38bdf8'}
          emissive="#14b8a6"
          emissiveIntensity={isNight ? 0.9 : 0.25}
        />
      </mesh>
      <mesh position={[0, 2.1, -3.11]}>
        <boxGeometry args={[5.6, 1.4, 0.1]} />
        <meshStandardMaterial
          color={isNight ? '#5eead4' : '#38bdf8'}
          emissive="#14b8a6"
          emissiveIntensity={isNight ? 0.9 : 0.25}
        />
      </mesh>

      {/* Communications Mast & Blinking Beacon */}
      <mesh position={[3.2, 5.1, -1.8]} castShadow>
        <cylinderGeometry args={[0.08, 0.15, 2.8, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
      <mesh ref={beaconRef} position={[3.2, 6.6, -1.8]}>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial
          color="#2dd4bf"
          emissive="#14b8a6"
          emissiveIntensity={1.8}
        />
      </mesh>
    </ZoneWrapper>
  );
}
