import { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getGarmentManifestDescriptor } from "../../assets/manifest";
import { getFabricProps, getFabricTextureBundle } from "../MaterialManager/MaterialManager";
import { createSurfaceCanvasTexture } from "../UVTextureManager/UVTextureManager";
import { GarmentMeshes } from "./GarmentMeshes";
import type { CustomizationDesign } from "../../types/customization.types";

interface GlbGarmentAdapterProps {
  design: CustomizationDesign;
  loadedLogoImages: Record<string, HTMLImageElement>;
}

const gltfSceneCache = new Map<string, THREE.Group>();

/**
 * Unified 3D Garment Loader Bridge:
 * Checks GARMENT_ASSET_MANIFEST for a verified production .glb binary at
 * `/models/sports/<sport>/<garmentId>.glb`. When marked `"glb-verified"`, loads
 * via GLTFLoader (with in-memory caching + cloned instance disposal) and binds
 * live Sportify PBR fabrics + UV-mapped textures.
 * Falls back cleanly to sculpted parametric anatomical meshes while assets are
 * in `"parametric-prototype"` status or if a GLB fails to load.
 */
export function GlbGarmentAdapter({ design, loadedLogoImages }: GlbGarmentAdapterProps) {
  const { invalidate } = useThree();
  const descriptor = useMemo(
    () => getGarmentManifestDescriptor(design.sportSlug, design.productId),
    [design.sportSlug, design.productId]
  );

  const [loadedState, setLoadedState] = useState<{
    path: string | null;
    scene: THREE.Group | null;
    failed: boolean;
  }>({ path: null, scene: null, failed: false });

  const shouldAttemptGlb = descriptor?.status === "glb-verified";
  const expectedGlbPath = descriptor?.expectedGlbPath || null;

  useEffect(() => {
    if (!shouldAttemptGlb || !expectedGlbPath) {
      return undefined;
    }

    const cached = gltfSceneCache.get(expectedGlbPath);
    if (cached) {
      const cloned = cached.clone(true);
      setLoadedState({ path: expectedGlbPath, scene: cloned, failed: false });
      invalidate();
      return () => {
        cloned.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material?.dispose();
            }
          }
        });
      };
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      expectedGlbPath,
      (gltf) => {
        if (cancelled) return;
        gltfSceneCache.set(expectedGlbPath, gltf.scene);
        const cloned = gltf.scene.clone(true);
        setLoadedState({ path: expectedGlbPath, scene: cloned, failed: false });
        invalidate();
      },
      undefined,
      () => {
        if (cancelled) return;
        setLoadedState({ path: expectedGlbPath, scene: null, failed: true });
      }
    );

    return () => {
      cancelled = true;
    };
  }, [shouldAttemptGlb, expectedGlbPath, invalidate]);

  const activeGlbScene =
    shouldAttemptGlb &&
    loadedState.path === expectedGlbPath &&
    !loadedState.failed
      ? loadedState.scene
      : null;

  const fabricProps = useMemo(() => getFabricProps(design.fabric || "polyester"), [design.fabric]);
  const texBundle = useMemo(
    () => getFabricTextureBundle(design.fabric || "polyester"),
    [design.fabric]
  );

  const frontTexture = useMemo(() => {
    if (!activeGlbScene) return null;
    return createSurfaceCanvasTexture({
      side: "front",
      baseColor: design.colours?.body || "#06038D",
      secondaryColor: design.colours?.secondary || "#FF671F",
      accentColor: design.colours?.trim || "#046A38",
      patternId: design.patternId || "diagonal",
      text: design.text || {},
      logos: design.logos || [],
      loadedImages: loadedLogoImages,
      garmentType: design.garmentType || "jersey",
      captainBar: Boolean(design.captainBar)
    });
  }, [activeGlbScene, design, loadedLogoImages]);

  const backTexture = useMemo(() => {
    if (!activeGlbScene) return null;
    return createSurfaceCanvasTexture({
      side: "back",
      baseColor: design.colours?.back || design.colours?.body || "#06038D",
      secondaryColor: design.colours?.secondary || "#FF671F",
      accentColor: design.colours?.trim || "#046A38",
      patternId: design.patternId || "diagonal",
      text: design.text || {},
      logos: design.logos || [],
      loadedImages: loadedLogoImages,
      garmentType: design.garmentType || "jersey",
      captainBar: false
    });
  }, [activeGlbScene, design, loadedLogoImages]);

  useEffect(() => {
    return () => {
      frontTexture?.dispose();
      backTexture?.dispose();
    };
  }, [frontTexture, backTexture]);

  useEffect(() => {
    if (!activeGlbScene) return;

    const colours = design.colours || {};
    const createdMats: THREE.Material[] = [];

    activeGlbScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;

      const node = (child.name || "").toLowerCase();
      let regionColor = colours.body || "#06038D";
      let mapTex: THREE.Texture | undefined;

      if (node.includes("front") || node.includes("torso_front")) {
        regionColor = "#FFFFFF";
        mapTex = frontTexture || undefined;
      } else if (node.includes("back")) {
        regionColor = "#FFFFFF";
        mapTex = backTexture || undefined;
      } else if (node.includes("sleeve_left")) {
        regionColor = colours.leftSleeve || colours.body || "#06038D";
      } else if (node.includes("sleeve_right")) {
        regionColor = colours.rightSleeve || colours.body || "#06038D";
      } else if (node.includes("collar")) {
        regionColor = colours.collar || colours.secondary || "#FF671F";
      } else if (node.includes("cuff") || node.includes("hem") || node.includes("trim")) {
        regionColor = colours.cuffs || colours.trim || "#FFFFFF";
      } else if (node.includes("side")) {
        regionColor = colours.sidePanels || colours.secondary || "#FF671F";
      } else if (node.includes("waistband")) {
        regionColor = colours.waistband || colours.secondary || "#FF671F";
      }

      const mat = new THREE.MeshPhysicalMaterial({
        color: regionColor,
        map: mapTex,
        roughness: fabricProps.roughness,
        metalness: fabricProps.metalness,
        sheen: fabricProps.sheen,
        sheenRoughness: fabricProps.sheenRoughness,
        normalMap: texBundle?.normalMap || null,
        roughnessMap: texBundle?.roughnessMap || null
      });
      createdMats.push(mat);
      child.material = mat;
    });
    invalidate();

    return () => {
      createdMats.forEach((m) => m.dispose());
    };
  }, [activeGlbScene, design.colours, frontTexture, backTexture, fabricProps, texBundle, invalidate]);

  if (shouldAttemptGlb && activeGlbScene) {
    return <primitive object={activeGlbScene} />;
  }

  return <GarmentMeshes design={design} loadedLogoImages={loadedLogoImages} />;
}
