import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const RAIN_COUNT = 1600;

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export default function RainEffect({ active }) {
  const linesRef = useRef();

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(RAIN_COUNT * 6);
    const vel = new Float32Array(RAIN_COUNT);

    for (let i = 0; i < RAIN_COUNT; i++) {
      const x = (seededRandom(i * 5 + 1) - 0.5) * 86;
      const y = seededRandom(i * 5 + 2) * 28;
      const z = (seededRandom(i * 5 + 3) - 0.5) * 80;
      const streakLen = 0.85 + seededRandom(i * 5 + 4) * 0.55;

      const idx = i * 6;
      pos[idx] = x;
      pos[idx + 1] = y;
      pos[idx + 2] = z;
      pos[idx + 3] = x - 0.12;
      pos[idx + 4] = y - streakLen;
      pos[idx + 5] = z + 0.06;

      vel[i] = 24 + seededRandom(i * 5 + 5) * 12;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((_, delta) => {
    if (!active || !linesRef.current) return;
    const attr = linesRef.current.geometry.attributes.position;
    const arr = attr.array;
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < RAIN_COUNT; i++) {
      const idx = i * 6;
      const drop = velocities[i] * dt;
      arr[idx + 1] -= drop;
      arr[idx + 4] -= drop;
      arr[idx] -= drop * 0.08;
      arr[idx + 3] -= drop * 0.08;

      if (arr[idx + 1] < 0) {
        const x = (Math.random() - 0.5) * 86;
        const y = 26 + Math.random() * 4;
        const z = (Math.random() - 0.5) * 80;
        arr[idx] = x;
        arr[idx + 1] = y;
        arr[idx + 2] = z;
        arr[idx + 3] = x - 0.12;
        arr[idx + 4] = y - 1.0;
        arr[idx + 5] = z + 0.06;
      }
    }
    attr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <lineSegments ref={linesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={RAIN_COUNT * 2}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial
        color="#93c5fd"
        transparent
        opacity={0.48}
        depthWrite={false}
      />
    </lineSegments>
  );
}
