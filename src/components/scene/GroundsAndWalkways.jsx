import { useMemo } from 'react';
import ZoneWrapper from './ZoneWrapper';

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.28, 2.2, 7]} />
        <meshStandardMaterial color="#5c4033" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <dodecahedronGeometry args={[1.25, 1]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.8} />
      </mesh>
      <mesh position={[0.45, 2.4, 0.35]} castShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#40916c" roughness={0.8} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position, isNight }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 4.4, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 4.45, 0]}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial
          color={isNight ? '#fef08a' : '#cbd5e1'}
          emissive={isNight ? '#fbbf24' : '#000000'}
          emissiveIntensity={isNight ? 2.5 : 0}
        />
      </mesh>
      {isNight && (
        <pointLight
          position={[0, 4.2, 0]}
          color="#fde68a"
          intensity={6}
          distance={12}
          decay={2}
        />
      )}
    </group>
  );
}

export default function GroundsAndWalkways({
  groundsZone,
  selectedZoneId,
  onSelectZone,
  isRaining,
  isNight,
}) {
  // Wet-ground material properties react dynamically to rain
  const groundRoughness = isRaining ? 0.18 : 0.88;
  const groundMetalness = isRaining ? 0.32 : 0.04;
  const pathRoughness = isRaining ? 0.14 : 0.78;
  const pathMetalness = isRaining ? 0.38 : 0.06;

  const treePositions = useMemo(
    () => [
      [-15, 0, -24],
      [-15, 0, -17],
      [15, 0, -24],
      [15, 0, -17],
      [-14, 0, 2],
      [-14, 0, 8],
      [14, 0, 2],
      [14, 0, 8],
      [-33, 0, -2],
      [-33, 0, 6],
      [-33, 0, 22],
      [33, 0, 4],
      [33, 0, 18],
      [-12, 0, 21],
      [12, 0, 21],
    ],
    []
  );

  const lampPositions = useMemo(
    () => [
      [-4.2, 0, 16],
      [4.2, 0, 16],
      [-4.2, 0, 9],
      [4.2, 0, 9],
      [-14, 0, 12],
      [14, 0, 12],
      [-14, 0, -15],
      [14, 0, -15],
      [15, 0, -6],
      [-15, 0, -8],
    ],
    []
  );

  return (
    <group>
      {/* Base Campus Terrain */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectZone(null);
        }}
      >
        <planeGeometry args={[120, 110]} />
        <meshStandardMaterial
          color={isRaining ? '#1a2e23' : '#264231'}
          roughness={groundRoughness}
          metalness={groundMetalness}
        />
      </mesh>

      {/* Subtle Campus Grid / Perimeter Curb */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 1]} receiveShadow>
        <planeGeometry args={[76, 74]} />
        <meshStandardMaterial
          color={isRaining ? '#1e3528' : '#2d4f3a'}
          roughness={groundRoughness}
          metalness={groundMetalness}
        />
      </mesh>

      {/* Main North-South Boulevard (Entrance -> Grounds) */}
      <mesh position={[0, 0.01, 14]} receiveShadow>
        <boxGeometry args={[6.4, 0.06, 18]} />
        <meshStandardMaterial
          color={isRaining ? '#2b3340' : '#475569'}
          roughness={pathRoughness}
          metalness={pathMetalness}
        />
      </mesh>

      {/* Cross-Campus East-West Promenade (Auditorium <-> Ops Centre) */}
      <mesh position={[0, 0.01, 13]} receiveShadow>
        <boxGeometry args={[48, 0.06, 4.5]} />
        <meshStandardMaterial
          color={isRaining ? '#2b3340' : '#475569'}
          roughness={pathRoughness}
          metalness={pathMetalness}
        />
      </mesh>

      {/* Upper East-West Service & Access Road (VIP <-> Stage <-> Warehouse) */}
      <mesh position={[2, 0.01, -17.5]} receiveShadow>
        <boxGeometry args={[48, 0.06, 3.6]} />
        <meshStandardMaterial
          color={isRaining ? '#252c37' : '#3e4857'}
          roughness={pathRoughness}
          metalness={pathMetalness}
        />
      </mesh>

      {/* Food Court Connector Walkway */}
      <mesh position={[15.5, 0.01, -5]} receiveShadow>
        <boxGeometry args={[11, 0.06, 4]} />
        <meshStandardMaterial
          color={isRaining ? '#2b3340' : '#475569'}
          roughness={pathRoughness}
          metalness={pathMetalness}
        />
      </mesh>

      {/* VIP Lounge Connector Walkway */}
      <mesh position={[-15, 0.01, -9]} receiveShadow>
        <boxGeometry args={[9, 0.06, 3.6]} />
        <meshStandardMaterial
          color={isRaining ? '#2b3340' : '#475569'}
          roughness={pathRoughness}
          metalness={pathMetalness}
        />
      </mesh>

      {/* Entrance to Parking Crosswalk */}
      <mesh position={[0, 0.015, 26.5]} receiveShadow>
        <boxGeometry args={[6, 0.06, 6]} />
        <meshStandardMaterial
          color={isRaining ? '#272f3b' : '#334155'}
          roughness={pathRoughness}
          metalness={pathMetalness}
        />
      </mesh>
      {[-1.8, -0.6, 0.6, 1.8].map((x, idx) => (
        <mesh key={idx} position={[x, 0.05, 26.5]} receiveShadow>
          <boxGeometry args={[0.5, 0.02, 4.2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>
      ))}

      {/* Interactive Outdoor Event Ground Zone */}
      <ZoneWrapper
        zone={groundsZone}
        isSelected={selectedZoneId === groundsZone.id}
        onSelectZone={onSelectZone}
        labelOffset={[0, 5, 0]}
      >
        {/* Central Festival Plaza Paving */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[24, 0.07, 22]} />
          <meshStandardMaterial
            color={isRaining ? '#242c38' : '#3a4659'}
            roughness={pathRoughness}
            metalness={pathMetalness}
          />
        </mesh>

        {/* Inner Turf / Festival Viewing Lawn */}
        <mesh position={[0, 0.06, -1.5]} receiveShadow>
          <boxGeometry args={[19, 0.04, 15]} />
          <meshStandardMaterial
            color={isRaining ? '#1d402c' : '#2d6a4f'}
            roughness={groundRoughness}
            metalness={groundMetalness}
          />
        </mesh>

        {/* Front-of-Stage Crowd Barricade */}
        {[-7, -3.5, 0, 3.5, 7].map((x, i) => (
          <mesh key={i} position={[x, 0.55, -11.5]} castShadow>
            <boxGeometry args={[3.2, 1.0, 0.2]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}

        {/* FOH (Front of House) Audio & Lighting Control Tent */}
        <group position={[0, 0, 7]}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.6, 0.5, 3.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          {/* Tent Canopy */}
          <mesh position={[0, 2.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.3, 1.2, 4]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          {/* 4 Tent Poles */}
          {[
            [-2, -1.4],
            [2, -1.4],
            [-2, 1.4],
            [2, 1.4],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 1.35, pz]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 2.3, 6]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.8} />
            </mesh>
          ))}
          {/* Mixing Console */}
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[2.8, 0.8, 1.1]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.32, 0]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[2.4, 0.06, 0.8]} />
            <meshStandardMaterial
              color="#0ea5e9"
              emissive="#0284c7"
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      </ZoneWrapper>

      {/* Campus Trees */}
      {treePositions.map((pos, idx) => (
        <Tree key={idx} position={pos} scale={0.9 + (idx % 3) * 0.15} />
      ))}

      {/* Street Lamps */}
      {lampPositions.map((pos, idx) => (
        <StreetLamp key={idx} position={pos} isNight={isNight} />
      ))}
    </group>
  );
}
