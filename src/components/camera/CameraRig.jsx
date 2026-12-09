import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';

export default function CameraRig({ cameraGoal, autoRotate = false, onGoalReached }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!cameraGoal || !controlsRef.current) return;

    const controls = controlsRef.current;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    gsap.to(camera.position, {
      x: cameraGoal.position[0],
      y: cameraGoal.position[1],
      z: cameraGoal.position[2],
      duration: 1.15,
      ease: 'power3.out',
    });

    gsap.to(controls.target, {
      x: cameraGoal.target[0],
      y: cameraGoal.target[1],
      z: cameraGoal.target[2],
      duration: 1.15,
      ease: 'power3.out',
      onUpdate: () => controls.update(),
      onComplete: () => {
        if (onGoalReached) onGoalReached();
      },
    });
  }, [cameraGoal, camera, onGoalReached]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableRotate
      rotateSpeed={0.85}
      enableDamping
      dampingFactor={0.05}
      autoRotate={autoRotate}
      autoRotateSpeed={0.85}
      minAzimuthAngle={-Infinity}
      maxAzimuthAngle={Infinity}
      minDistance={12}
      maxDistance={95}
      maxPolarAngle={Math.PI / 2 - 0.08}
      minPolarAngle={0.18}
      onStart={() => {
        gsap.killTweensOf(camera.position);
        if (controlsRef.current) {
          gsap.killTweensOf(controlsRef.current.target);
        }
      }}
    />
  );
}
