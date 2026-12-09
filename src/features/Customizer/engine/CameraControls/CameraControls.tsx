import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const VIEW_POSITIONS: Record<string, [number, number, number]> = {
  front: [0, 0.14, 3.15],
  back: [0, 0.14, -3.15],
  left: [-3.15, 0.14, 0],
  right: [3.15, 0.14, 0],
  angle: [2.05, 0.48, 2.45]
};

const _targetVec = new THREE.Vector3();
const _zoomVec = new THREE.Vector3();

interface CameraControlsProps {
  cameraView?: string;
  viewTrigger?: number;
  zoomStepTrigger?: { dir: number; seq: number };
  autoRotate?: boolean;
  isSoftwareGl?: boolean;
}

export function CameraControls({
  cameraView = "front",
  viewTrigger = 0,
  zoomStepTrigger,
  autoRotate = false,
  isSoftwareGl = false
}: CameraControlsProps) {
  const controlsRef = useRef<any>(null);
  const { camera, invalidate } = useThree();
  const animatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...VIEW_POSITIONS.front));

  useEffect(() => {
    const coords = VIEW_POSITIONS[cameraView] || VIEW_POSITIONS.front;
    desiredPosRef.current.set(coords[0], coords[1], coords[2]);
    if (isSoftwareGl) {
      camera.position.copy(desiredPosRef.current);
      camera.lookAt(0, 0, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
      animatingRef.current = false;
      invalidate();
      return;
    }
    animatingRef.current = true;
    invalidate();
  }, [cameraView, viewTrigger, isSoftwareGl, camera, invalidate]);

  useEffect(() => {
    if (!zoomStepTrigger || zoomStepTrigger.seq === 0) return;
    _zoomVec.copy(camera.position);
    const len = _zoomVec.length();
    const factor = zoomStepTrigger.dir > 0 ? 0.85 : 1.18;
    const clampedLen = THREE.MathUtils.clamp(len * factor, 1.85, 5.2);
    _zoomVec.normalize().multiplyScalar(clampedLen);
    desiredPosRef.current.copy(_zoomVec);
    if (isSoftwareGl) {
      camera.position.copy(desiredPosRef.current);
      camera.lookAt(0, 0, 0);
      controlsRef.current?.update();
      animatingRef.current = false;
      invalidate();
      return;
    }
    animatingRef.current = true;
    invalidate();
  }, [zoomStepTrigger, camera, isSoftwareGl, invalidate]);

  useFrame((_, delta) => {
    if (!animatingRef.current) return;

    const dt = Math.min(delta, 0.05);
    const factor = 1 - Math.exp(-7 * dt);
    camera.position.lerp(desiredPosRef.current, factor);
    camera.lookAt(_targetVec.set(0, 0, 0));

    if (controlsRef.current) {
      controlsRef.current.target.lerp(_targetVec.set(0, 0, 0), factor);
      controlsRef.current.update();
    }

    if (camera.position.distanceTo(desiredPosRef.current) < 0.025) {
      camera.position.copy(desiredPosRef.current);
      animatingRef.current = false;
    } else {
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan
      enableZoom
      enableRotate
      minDistance={1.85}
      maxDistance={5.2}
      maxPolarAngle={Math.PI * 0.85}
      minPolarAngle={Math.PI * 0.15}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      autoRotate={autoRotate && !isSoftwareGl}
      autoRotateSpeed={1.6}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}
