import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function DayNightLighting({ isNight, isRaining }) {
  const dirLightRef = useRef();
  const ambLightRef = useRef();

  const targetBg = new THREE.Color(
    isNight
      ? isRaining
        ? '#070b14'
        : '#0a1020'
      : isRaining
        ? '#334155'
        : '#7dd3fc'
  );

  useFrame(({ scene }, delta) => {
    const dt = Math.min(delta * 2.5, 1);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(targetBg, dt);
    } else {
      scene.background = targetBg.clone();
    }
    if (scene.fog) {
      scene.fog.color.lerp(targetBg, dt);
    }

    if (dirLightRef.current) {
      const targetIntensity = isNight ? 0.55 : isRaining ? 0.95 : 1.85;
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        targetIntensity,
        dt
      );
    }
    if (ambLightRef.current) {
      const targetAmb = isNight ? 0.35 : isRaining ? 0.55 : 0.75;
      ambLightRef.current.intensity = THREE.MathUtils.lerp(
        ambLightRef.current.intensity,
        targetAmb,
        dt
      );
    }
  });

  return (
    <>
      <fog attach="fog" args={[isNight ? '#0a1020' : '#7dd3fc', 65, 150]} />
      <ambientLight ref={ambLightRef} intensity={0.7} />
      <hemisphereLight
        args={[
          isNight ? '#1e293b' : '#bae6fd',
          isNight ? '#090d16' : '#1e293b',
          isNight ? 0.4 : 0.65,
        ]}
      />
      <directionalLight
        ref={dirLightRef}
        position={[38, 52, 32]}
        intensity={1.8}
        color={isNight ? '#93c5fd' : '#fffbeb'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-camera-near={5}
        shadow-camera-far={140}
        shadow-bias={-0.0005}
      />
    </>
  );
}
