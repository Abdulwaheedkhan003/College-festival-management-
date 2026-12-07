import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export default function CameraRig({ cameraGoal, onGoalReached }) {
  const controlsRef = useRef();
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(44, 38, 46));
  const desiredTarget = useRef(new THREE.Vector3(0, 1, 2));

  useEffect(() => {
    if (cameraGoal) {
      desiredPos.current.set(...cameraGoal.position);
      desiredTarget.current.set(...cameraGoal.target);
      isTransitioning.current = true;
    }
  }, [cameraGoal]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 4.2);

    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.35 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.25
    ) {
      isTransitioning.current = false;
      if (onGoalReached) onGoalReached();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={12}
      maxDistance={95}
      maxPolarAngle={Math.PI / 2 - 0.08}
      minPolarAngle={0.18}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
