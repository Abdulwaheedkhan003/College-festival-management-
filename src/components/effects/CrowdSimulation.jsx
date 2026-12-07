import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CROWD_DENSITY_LEVELS } from '../../data/venueData';

const MAX_CROWD = 280;

const CROWD_COLORS = [
  '#38bdf8',
  '#f472b6',
  '#a78bfa',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#e2e8f0',
];

function seededRandom(seed) {
  const x = Math.sin(seed * 91.345 + 17.13) * 43758.5453;
  return x - Math.floor(x);
}

export default function CrowdSimulation({ densityKey, isRaining }) {
  const bodyMeshRef = useRef();
  const headMeshRef = useRef();

  const activeCount = CROWD_DENSITY_LEVELS[densityKey]?.count ?? 110;

  const agents = useMemo(() => {
    const list = [];
    for (let i = 0; i < MAX_CROWD; i++) {
      // Distribute crowd across Grounds (70%), Food Court (18%), and Entrance Boulevard (12%)
      const roll = seededRandom(i * 7 + 1);
      let cx, cz;
      if (roll < 0.7) {
        cx = (seededRandom(i * 7 + 2) - 0.5) * 17;
        cz = -10.5 + seededRandom(i * 7 + 3) * 14;
      } else if (roll < 0.88) {
        cx = 17.5 + seededRandom(i * 7 + 2) * 6.5;
        cz = -10 + seededRandom(i * 7 + 3) * 10;
      } else {
        cx = (seededRandom(i * 7 + 2) - 0.5) * 4.5;
        cz = 7 + seededRandom(i * 7 + 3) * 12;
      }

      list.push({
        baseX: cx,
        baseZ: cz,
        phase: seededRandom(i * 7 + 4) * Math.PI * 2,
        speed: 1.5 + seededRandom(i * 7 + 5) * 2.2,
        radius: 0.25 + seededRandom(i * 7 + 6) * 0.55,
        color: new THREE.Color(CROWD_COLORS[i % CROWD_COLORS.length]),
      });
    }
    return list;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!bodyMeshRef.current || !headMeshRef.current) return;
    const t = clock.getElapsedTime();
    const energy = isRaining ? 0.45 : 1.0;

    for (let i = 0; i < MAX_CROWD; i++) {
      if (i >= activeCount) {
        dummy.position.set(0, -20, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        bodyMeshRef.current.setMatrixAt(i, dummy.matrix);
        headMeshRef.current.setMatrixAt(i, dummy.matrix);
        continue;
      }

      const a = agents[i];
      const wx = a.baseX + Math.sin(t * 0.6 * energy + a.phase) * a.radius;
      const wz = a.baseZ + Math.cos(t * 0.5 * energy + a.phase) * a.radius;
      const bob = Math.abs(Math.sin(t * a.speed * energy + a.phase)) * 0.14;

      // Body
      dummy.position.set(wx, 0.42 + bob, wz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bodyMeshRef.current.setMatrixAt(i, dummy.matrix);
      bodyMeshRef.current.setColorAt(i, a.color);

      // Head
      dummy.position.set(wx, 0.88 + bob, wz);
      dummy.updateMatrix();
      headMeshRef.current.setMatrixAt(i, dummy.matrix);
    }

    bodyMeshRef.current.instanceMatrix.needsUpdate = true;
    if (bodyMeshRef.current.instanceColor) {
      bodyMeshRef.current.instanceColor.needsUpdate = true;
    }
    headMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh
        ref={bodyMeshRef}
        args={[null, null, MAX_CROWD]}
        castShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.16, 0.2, 0.6, 7]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>

      <instancedMesh
        ref={headMeshRef}
        args={[null, null, MAX_CROWD]}
        castShadow
        frustumCulled={false}
      >
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshStandardMaterial color="#fde68a" roughness={0.6} />
      </instancedMesh>
    </group>
  );
}
