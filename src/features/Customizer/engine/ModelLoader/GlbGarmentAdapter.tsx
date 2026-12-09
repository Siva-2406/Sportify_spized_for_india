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

/**
 * Unified 3D Garment Loader Bridge:
 * Checks GARMENT_ASSET_MANIFEST for a verified production .glb binary at
 * `/models/sports/<sport>/<garmentId>.glb`. When marked `"glb-verified"`, loads
 * via GLTFLoader and binds live Sportify PBR fabrics + UV-mapped textures.
 * Falls back cleanly to sculpted parametric anatomical meshes while assets are
 * in `"parametric-prototype"` status or if a GLB fails to load.
 */
export function GlbGarmentAdapter({ design, loadedLogoImages }: GlbGarmentAdapterProps) {
  const { invalidate } = useThree();
  const descriptor = useMemo(
    () => getGarmentManifestDescriptor(design.sportSlug, design.productId),
    [design.sportSlug, design.productId]
  );

  const [glbScene, setGlbScene] = useState<THREE.Group | null>(null);
  const [glbFailed, setGlbFailed] = useState(false);

  const shouldAttemptGlb = descriptor?.status === "glb-verified";

  useEffect(() => {
    if (!shouldAttemptGlb || !descriptor?.expectedGlbPath) {
      return undefined;
    }

    let cancelled = false;
    const loader = new GLTFLoader();
    loader.load(
      descriptor.expectedGlbPath,
      (gltf) => {
        if (cancelled) return;
        setGlbFailed(false);
        setGlbScene(gltf.scene);
        invalidate();
      },
      undefined,
      () => {
        if (cancelled) return;
        setGlbFailed(true);
        setGlbScene(null);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [shouldAttemptGlb, descriptor?.expectedGlbPath, invalidate]);

  const activeGlbScene = shouldAttemptGlb ? glbScene : null;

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

  useEffect(() => {
    return () => {
      frontTexture?.dispose();
    };
  }, [frontTexture]);

  useEffect(() => {
    if (!activeGlbScene) return;

    const colours = design.colours || {};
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
        regionColor = colours.back || colours.body || "#06038D";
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

      child.material = new THREE.MeshPhysicalMaterial({
        color: regionColor,
        map: mapTex,
        roughness: fabricProps.roughness,
        metalness: fabricProps.metalness,
        sheen: fabricProps.sheen,
        sheenRoughness: fabricProps.sheenRoughness,
        normalMap: texBundle?.normalMap || null,
        roughnessMap: texBundle?.roughnessMap || null
      });
    });
    invalidate();
  }, [activeGlbScene, design.colours, frontTexture, fabricProps, texBundle, invalidate]);

  if (shouldAttemptGlb && activeGlbScene && !glbFailed) {
    return <primitive object={activeGlbScene} />;
  }

  return <GarmentMeshes design={design} loadedLogoImages={loadedLogoImages} />;
}
