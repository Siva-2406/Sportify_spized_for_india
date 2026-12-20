import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LIGHTING_PRESETS = {
  studio: {
    keyIntensity: 1.15,
    keyColor: "#FFFFFF",
    hemiSky: "#F8FAFC",
    hemiGround: "#64748B",
    hemiIntensity: 0.75,
    rimIntensity: 0.55,
    rimColor: "#E2E8F0"
  },
  stadium: {
    keyIntensity: 1.8,
    keyColor: "#FFFFFF",
    hemiSky: "#DBEAFE",
    hemiGround: "#334155",
    hemiIntensity: 0.85,
    rimIntensity: 0.95,
    rimColor: "#E2E8F0"
  },
  daylight: {
    keyIntensity: 1.5,
    keyColor: "#FFFDF5",
    hemiSky: "#F0F9FF",
    hemiGround: "#64748B",
    hemiIntensity: 0.9,
    rimIntensity: 0.5,
    rimColor: "#FFFFFF"
  }
} as const;

interface StudioLightingProps {
  preset?: "studio" | "stadium" | "daylight";
  isSoftwareGl?: boolean;
}

export function StudioLighting({
  preset = "studio",
  isSoftwareGl = false
}: StudioLightingProps) {
  const { gl, scene, invalidate } = useThree();
  const sceneRef = useRef(scene);
  const cfg = LIGHTING_PRESETS[preset] || LIGHTING_PRESETS.studio;

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  useEffect(() => {
    const targetScene = sceneRef.current;
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    targetScene.environment = envTex;
    targetScene.environmentIntensity = 0.45;
    pmrem.dispose();
    invalidate();

    return () => {
      targetScene.environment = null;
      envTex.dispose();
    };
  }, [gl, invalidate]);

  useEffect(() => {
    invalidate();
  }, [preset, invalidate]);

  return (
    <>
      <hemisphereLight
        args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]}
      />
      <directionalLight
        position={[3.4, 4.5, 4.2]}
        intensity={cfg.keyIntensity}
        color={cfg.keyColor}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight
        position={[-3.2, 2.2, -3.5]}
        intensity={cfg.rimIntensity}
        color={cfg.rimColor}
      />
      <directionalLight position={[0, -2.5, 2.5]} intensity={0.35} color="#e2e8f0" />
    </>
  );
}
