import ZoneWrapper from './ZoneWrapper';

function VendorStall({ position, awningColor, isNight }) {
  return (
    <group position={position}>
      {/* Booth Base */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.2, 2.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.65} />
      </mesh>
      {/* Serving Counter */}
      <mesh position={[-1.65, 1.0, 0]} castShadow>
        <boxGeometry args={[0.4, 0.18, 2.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {/* Colored Awning */}
      <mesh position={[-0.3, 2.35, 0]} rotation={[0, 0, 0.2]} castShadow>
        <boxGeometry args={[4.0, 0.22, 2.7]} />
        <meshStandardMaterial color={awningColor} roughness={0.55} />
      </mesh>
      {/* Warm Stall Interior Light */}
      <mesh position={[-1.55, 1.6, 0]}>
        <boxGeometry args={[0.08, 0.7, 1.8]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#f59e0b"
          emissiveIntensity={isNight ? 1.2 : 0.2}
        />
      </mesh>
    </group>
  );
}

function PicnicTable({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.1, 1.0]} />
        <meshStandardMaterial color="#92400e" roughness={0.8} />
      </mesh>
      {[-0.65, 0.65].map((z, i) => (
        <mesh key={i} position={[0, 0.4, z]} castShadow>
          <boxGeometry args={[1.6, 0.08, 0.35]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 2.4, 6]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
      </mesh>
      <mesh position={[0, 2.45, 0]} castShadow>
        <coneGeometry args={[1.35, 0.55, 8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function FoodCourtZone({ zone, isSelected, onSelectZone, isNight }) {
  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 5.5, 0]}
    >
      {/* Plaza Paving */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[14, 0.08, 14]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>

      {/* 4 Food Vendor Stalls */}
      <VendorStall position={[4.2, 0, -4.2]} awningColor="#ef4444" isNight={isNight} />
      <VendorStall position={[4.2, 0, -1.2]} awningColor="#f59e0b" isNight={isNight} />
      <VendorStall position={[4.2, 0, 1.8]} awningColor="#10b981" isNight={isNight} />
      <VendorStall position={[4.2, 0, 4.8]} awningColor="#3b82f6" isNight={isNight} />

      {/* Picnic Tables */}
      <PicnicTable position={[-2.2, 0, -3.5]} />
      <PicnicTable position={[-2.2, 0, 0]} />
      <PicnicTable position={[-2.2, 0, 3.5]} />
    </ZoneWrapper>
  );
}

export function VipZone({ zone, isSelected, onSelectZone, isNight }) {
  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 5.5, 0]}
    >
      {/* Elevated Timber Lounge Deck */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.5, 0.44, 10.5]} />
        <meshStandardMaterial color="#78350f" roughness={0.75} />
      </mesh>

      {/* Lounge Pergola Roof */}
      <mesh position={[-1.5, 3.3, 0]} castShadow>
        <boxGeometry args={[8.5, 0.25, 9]} />
        <meshStandardMaterial color="#581c87" roughness={0.5} metalness={0.25} />
      </mesh>
      {[
        [-5.4, -4.1],
        [2.4, -4.1],
        [-5.4, 4.1],
        [2.4, 4.1],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 1.85, pz]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 2.9, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
        </mesh>
      ))}

      {/* Sponsor Branding Totems */}
      {[-3.2, 0, 3.2].map((z, i) => (
        <mesh key={i} position={[5.3, 1.6, z]} castShadow>
          <boxGeometry args={[0.35, 2.4, 1.4]} />
          <meshStandardMaterial
            color="#9333ea"
            emissive="#7e22ce"
            emissiveIntensity={isNight ? 0.8 : 0.2}
          />
        </mesh>
      ))}

      {/* VIP Lounge Sofas */}
      {[-2.4, 2.4].map((z, i) => (
        <mesh key={i} position={[-1.5, 0.75, z]} castShadow>
          <boxGeometry args={[3.4, 0.65, 1.3]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
      ))}
    </ZoneWrapper>
  );
}

export function EntranceZone({ zone, isSelected, onSelectZone, isNight }) {
  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 6.2, 0]}
    >
      {/* Entrance Plaza */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[15, 0.08, 7]} />
        <meshStandardMaterial color="#334155" roughness={0.75} />
      </mesh>

      {/* Grand Festival Archway Pillars */}
      {[-5.5, 5.5].map((x, i) => (
        <mesh key={i} position={[x, 2.5, 0]} castShadow>
          <boxGeometry args={[1.1, 5.0, 1.1]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}

      {/* Archway Overhead Banner */}
      <mesh position={[0, 4.4, 0]} castShadow>
        <boxGeometry args={[12.4, 1.25, 0.9]} />
        <meshStandardMaterial
          color="#db2777"
          emissive="#be185d"
          emissiveIntensity={isNight ? 0.9 : 0.25}
        />
      </mesh>

      {/* 4 Ticket Verification Turnstile Booths */}
      {[-3.3, -1.1, 1.1, 3.3].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.7, 1.3, 1.6]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[0.5, 0.12, 0.5]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#16a34a"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      ))}
    </ZoneWrapper>
  );
}

export function ParkingZone({ zone, isSelected, onSelectZone, isNight }) {
  const carColors = ['#3b82f6', '#ef4444', '#e2e8f0', '#64748b', '#f59e0b', '#10b981'];
  const carOffsets = [-12, -8, -4, 4, 8, 12];

  return (
    <ZoneWrapper
      zone={zone}
      isSelected={isSelected}
      onSelectZone={onSelectZone}
      labelOffset={[0, 4.5, 0]}
    >
      {/* Asphalt Lot */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[34, 0.05, 9.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>

      {/* Painted Parking Bay Lines */}
      {[-14, -10, -6, -2, 2, 6, 10, 14].map((x, i) => (
        <mesh key={i} position={[x, 0.05, -1.8]} receiveShadow>
          <boxGeometry args={[0.14, 0.02, 4.2]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      ))}

      {/* Stylized Parked Vehicles */}
      {carOffsets.map((x, i) => (
        <group key={i} position={[x, 0.35, -1.8]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.65, 3.3]} />
            <meshStandardMaterial
              color={carColors[i % carColors.length]}
              roughness={0.35}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[0, 0.5, -0.1]} castShadow>
            <boxGeometry args={[1.45, 0.45, 1.7]} />
            <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Parking Light Pole */}
      <mesh position={[0, 2.4, 3.6]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 4.8, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      <mesh position={[0, 4.8, 3.6]}>
        <boxGeometry args={[0.8, 0.18, 0.4]} />
        <meshStandardMaterial
          color={isNight ? '#fef08a' : '#cbd5e1'}
          emissive={isNight ? '#fbbf24' : '#000000'}
          emissiveIntensity={isNight ? 1.8 : 0}
        />
      </mesh>
    </ZoneWrapper>
  );
}
