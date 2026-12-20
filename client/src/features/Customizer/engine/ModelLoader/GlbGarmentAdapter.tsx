import { useEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getGarmentGlbPath, getGarmentManifestDescriptor } from "../../assets/manifest";
import { getFabricProps, getFabricTextureBundle } from "../MaterialManager/MaterialManager";
import { createSurfaceCanvasTexture } from "../UVTextureManager/UVTextureManager";
import { GarmentMeshes } from "./GarmentMeshes";
import {
  getPoloGlbPath,
  inspectGlbScene,
  normalizeMaterialGroupUVs,
  resolvePoloMaterialRegion,
  shouldUsePoloGlbModel
} from "./poloGlbMaterials";
import type { GlbInspectionReport } from "./poloGlbMaterials";
import type { CustomizationDesign } from "../../types/customization.types";

export interface GlbLoadState {
  status: "idle" | "loading" | "ready" | "error";
  progress: number;
  modelPath: string | null;
  errorMessage?: string;
}

interface GlbGarmentAdapterProps {
  design: CustomizationDesign;
  loadedLogoImages: Record<string, HTMLImageElement>;
  preferPoloGlb?: boolean;
  diagnosticMode?: boolean;
  inspectedMaterialName?: string | null;
  reloadKey?: number;
  onLoadStateChange?: (state: GlbLoadState) => void;
  onInspectionReady?: (report: GlbInspectionReport | null) => void;
}

const gltfSceneCache = new Map<string, THREE.Group>();

function disposeClonedSceneGeometriesAndMaterials(root: THREE.Object3D) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (child.geometry) {
      child.geometry.dispose();
    }
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    mats.forEach((m) => {
      // Never dispose cached sourceMaterial references
      if (m && m !== child.userData?.sourceMaterial) {
        m.dispose();
      }
    });
  });
}

/**
 * Prepares an isolated, normalized clone of the cached GLB scene:
 * 1. Preserves original cached GLB scene, geometries, and materials untouched.
 * 2. Clones geometries and normalizes millimeter-scale UV islands into [0..1] per material group.
 * 3. Centers the model via Box3 and uniformly scales height to fit the 3D studio viewport.
 */
function prepareNormalizedPoloInstance(
  sourceScene: THREE.Group,
  targetHeight = 2.02,
  preserveUVs = false,
  correctCustomJerseyUVs = false,
  correctPremiumFullUVs = false
): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.name = "PoloGlbNormalizedRoot";

  const cloned = sourceScene.clone(true);
  const meshesByMatName = new Map<string, THREE.Mesh[]>();

  cloned.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.castShadow = true;
    child.receiveShadow = true;

    const srcMat = Array.isArray(child.material) ? child.material[0] : child.material;
    const matName = srcMat?.name || child.name || "Unnamed_Material";
    child.userData.glbMaterialName = matName;
    child.userData.sourceMaterial = srcMat;

    // Clone geometry so we never mutate cached UV buffers
    child.geometry = child.geometry.clone();

    const group = meshesByMatName.get(matName) || [];
    group.push(child);
    meshesByMatName.set(matName, group);
  });

  // Normalize raw millimeter UV coordinates per material group into [0..1]
  if (!preserveUVs) meshesByMatName.forEach((meshes) => {
    const meshesWithUv = meshes.filter((m) => Boolean(m.geometry.getAttribute("uv")));
    if (meshesWithUv.length === 0) return;

    const rawArrays = meshesWithUv.map(
      (m) => (m.geometry.getAttribute("uv") as THREE.BufferAttribute).array as ArrayLike<number>
    );
    const { normalized } = normalizeMaterialGroupUVs(rawArrays);

    meshesWithUv.forEach((mesh, idx) => {
      mesh.geometry.setAttribute("uv", new THREE.BufferAttribute(normalized[idx], 2));
      mesh.geometry.attributes.uv.needsUpdate = true;
    });
  });
  // Correct UV orientation for custom jersey models
  if (correctCustomJerseyUVs) {
    meshesByMatName.forEach((meshes, matName) => {
      if (matName !== "front" && matName !== "back") {
        return;
      }

      meshes.forEach((mesh) => {
        const uv = mesh.geometry.getAttribute("uv");

        if (!uv) return;

        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, uv.getX(i), 1 - uv.getY(i));
        }

        uv.needsUpdate = true;

        console.log("UV CORRECTED:", matName);
      });
    });
  }
  // Premium full-sleeve front/back UV projection
  if (correctPremiumFullUVs) {
    cloned.updateMatrixWorld(true);

    meshesByMatName.forEach((meshes, matName) => {
      if (matName !== "front" && matName !== "back") {
        return;
      }

      const bounds = new THREE.Box3();
      const point = new THREE.Vector3();

      // Calculate actual garment panel bounds
      meshes.forEach((mesh) => {
        const pos = mesh.geometry.getAttribute("position");

        for (let i = 0; i < pos.count; i++) {
          point.fromBufferAttribute(pos, i);
          point.applyMatrix4(mesh.matrixWorld);
          bounds.expandByPoint(point);
        }
      });

      const width = Math.max(
        bounds.max.x - bounds.min.x,
        0.000001
      );

      const height = Math.max(
        bounds.max.y - bounds.min.y,
        0.000001
      );

      // Generate upright UV coordinates
      meshes.forEach((mesh) => {
        const pos = mesh.geometry.getAttribute("position");
        const uv = new Float32Array(pos.count * 2);

        for (let i = 0; i < pos.count; i++) {
          point.fromBufferAttribute(pos, i);
          point.applyMatrix4(mesh.matrixWorld);

          let u = (point.x - bounds.min.x) / width;
          const v = (point.y - bounds.min.y) / height;

          if (matName === "back") {
            u = 1 - u;
          }

          uv[i * 2] = u;
          uv[i * 2 + 1] = v;
        }

        mesh.geometry.setAttribute(
          "uv",
          new THREE.BufferAttribute(uv, 2)
        );

        mesh.geometry.attributes.uv.needsUpdate = true;
      });

      console.log("PREMIUM UV PROJECTED:", matName);
    });
  }
  // Center and uniformly scale the GLB preserving exact original proportions
  cloned.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxY = size.y > 1e-4 ? size.y : Math.max(size.x, size.z, 1);
  const uniformScale = targetHeight / maxY;

  cloned.scale.setScalar(uniformScale);
  cloned.position.set(
    -center.x * uniformScale,
    -center.y * uniformScale + 0.1,
    -center.z * uniformScale
  );

  wrapper.add(cloned);
  return wrapper;
}

/**
 * Unified 3D Garment Loader Bridge:
 * Loads the real glTF 2.0 binary Polo T-shirt (`/models/t-shirt_polo_lengan_pendek.glb`)
 * via Three.js `GLTFLoader` with live cloned PBR materials, normalized UVs,
 * region-isolated colour/pattern/text/logo customization, and Material Diagnostic Mode.
 * Falls back cleanly to dedicated parametric silhouettes for non-shirt garments
 * (shorts, trousers, skirts, dresses, swimwear, singlets, tracksuits) or when
 * the user switches to Sport Prototype mode.
 */
export function GlbGarmentAdapter({
  design,
  loadedLogoImages,
  preferPoloGlb = true,
  diagnosticMode = false,
  inspectedMaterialName = null,
  reloadKey = 0,
  onLoadStateChange,
  onInspectionReady
}: GlbGarmentAdapterProps) {
  const { invalidate } = useThree();
  const onLoadStateRef = useRef(onLoadStateChange);
  const onInspectionRef = useRef(onInspectionReady);
  useEffect(() => {
    onLoadStateRef.current = onLoadStateChange;
    onInspectionRef.current = onInspectionReady;
  }, [onLoadStateChange, onInspectionReady]);

  const descriptor = useMemo(
    () => getGarmentManifestDescriptor(design.sportSlug, design.productId),
    [design.sportSlug, design.productId]
  );

  const usePoloGlb = shouldUsePoloGlbModel(
    design.garmentType,
    preferPoloGlb,
    design.sleeveStyle,
    design.collarStyle
  );
  const shouldAttemptGlb = usePoloGlb;

  const expectedGlbPath = useMemo(() => {
    return usePoloGlb
      ? getPoloGlbPath(
        design.sleeveStyle,
        design.garmentType,
        design.collarStyle
      )
      : null;
  }, [
    usePoloGlb,
    design.sleeveStyle,
    design.garmentType,
    design.collarStyle
  ]);
  const [loadedState, setLoadedState] = useState<{
    path: string | null;
    scene: THREE.Group | null;
    failed: boolean;
    errorMessage?: string;
  }>({ path: null, scene: null, failed: false });

  useEffect(() => {
    if (!shouldAttemptGlb || !expectedGlbPath) {
      onLoadStateRef.current?.({
        status: "idle",
        progress: 0,
        modelPath: null
      });
      onInspectionRef.current?.(null);
      return undefined;
    }

    let cancelled = false;
    let instanceRoot: THREE.Group | null = null;

    const mountPreparedScene = (sourceScene: THREE.Group) => {
      const isBaseModel =
        expectedGlbPath.startsWith("/models/base_");

      const isCustomizableJersey =
        expectedGlbPath === "/models/jersey_customizable.glb" ||
        expectedGlbPath === "/models/jersey_vneck_half.glb" ||
        expectedGlbPath === "/models/jersey_round_neck_sleeveless.glb" ||
        expectedGlbPath === "/models/jersey_vneck_sleeveless.glb";
      const isRoundNeckFullJersey =
        expectedGlbPath === "/models/jersey_premium_full.glb" ||
        expectedGlbPath === "/models/jersey_vneck_full.glb";

      instanceRoot = prepareNormalizedPoloInstance(
        sourceScene,
        1.95,
        isBaseModel || isCustomizableJersey || isRoundNeckFullJersey,
        isCustomizableJersey,
        isRoundNeckFullJersey
      );
      const report = inspectGlbScene(instanceRoot, expectedGlbPath);
      setLoadedState({
        path: expectedGlbPath,
        scene: instanceRoot,
        failed: false
      });
      onLoadStateRef.current?.({
        status: "ready",
        progress: 100,
        modelPath: expectedGlbPath
      });
      onInspectionRef.current?.(report);
      invalidate();
    };

    const cached = gltfSceneCache.get(expectedGlbPath);
    if (cached && reloadKey === 0) {
      mountPreparedScene(cached);
      return () => {
        if (instanceRoot) {
          disposeClonedSceneGeometriesAndMaterials(instanceRoot);
        }
      };
    }

    onLoadStateRef.current?.({
      status: "loading",
      progress: 5,
      modelPath: expectedGlbPath
    });

    const loader = new GLTFLoader();
    loader.load(
      expectedGlbPath,
      (gltf) => {
        if (cancelled) return;
        gltfSceneCache.set(expectedGlbPath, gltf.scene);
        mountPreparedScene(gltf.scene);
      },
      (xhr) => {
        if (cancelled) return;
        const pct =
          xhr.total > 0 ? Math.min(95, Math.round((xhr.loaded / xhr.total) * 100)) : 55;
        onLoadStateRef.current?.({
          status: "loading",
          progress: pct,
          modelPath: expectedGlbPath
        });
      },
      (err) => {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : "Unable to fetch or parse the 3D GLB model file.";
        setLoadedState({
          path: expectedGlbPath,
          scene: null,
          failed: true,
          errorMessage: message
        });
        onLoadStateRef.current?.({
          status: "error",
          progress: 0,
          modelPath: expectedGlbPath,
          errorMessage: message
        });
        onInspectionRef.current?.(null);
      }
    );

    return () => {
      cancelled = true;
      if (instanceRoot) {
        disposeClonedSceneGeometriesAndMaterials(instanceRoot);
      }
    };
  }, [shouldAttemptGlb, expectedGlbPath, reloadKey, invalidate]);

  const activeGlbScene =
    shouldAttemptGlb &&
      loadedState.path === expectedGlbPath &&
      !loadedState.failed
      ? loadedState.scene
      : null;

  const fabricProps = useMemo(
    () => getFabricProps(design.fabric || "polyester"),
    [design.fabric]
  );
  const texBundle = useMemo(
    () => getFabricTextureBundle(design.fabric || "polyester"),
    [design.fabric]
  );
  const sleeveTextures = useMemo(() => {
    const createSleeve = (
      side: "leftSleeve" | "rightSleeve"
    ) => {
      if (!activeGlbScene) return null;

      if (!design.logos?.some(
        (logo) => logo.placement === side
      )) return null;

      return createSurfaceCanvasTexture({
        side,
        baseColor:
          design.colours?.[side] ||
          design.colours?.body ||
          "#06038D",
        secondaryColor:
          design.colours?.secondary || "#FF671F",
        accentColor:
          design.colours?.trim || "#FFFFFF",
        patternId: design.patternId,
        text: design.text || {},
        logos: design.logos || [],
        loadedImages: loadedLogoImages,
        garmentType: design.garmentType,
        includePattern: false
      });
    };

    return {
      leftSleeve: createSleeve("leftSleeve"),
      rightSleeve: createSleeve("rightSleeve")
    };
  }, [activeGlbScene, design, loadedLogoImages]);

  useEffect(() => {
    return () => {
      sleeveTextures.leftSleeve?.dispose();
      sleeveTextures.rightSleeve?.dispose();
    };
  }, [sleeveTextures]);
  const frontTexture = useMemo(() => {
    if (!activeGlbScene) return null;
    const tex = createSurfaceCanvasTexture({
      side: "front",
      baseColor: design.colours?.body || "#06038D",
      secondaryColor: design.colours?.secondary || "#FF671F",
      accentColor: design.colours?.trim || "#046A38",
      patternId: design.patternId || "diagonal",
      text: design.text || {},
      logos: design.logos || [],
      loadedImages: loadedLogoImages,
      garmentType: design.garmentType,
      collarStyle: design.collarStyle,
      captainBar: Boolean(design.captainBar)
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [activeGlbScene, design, loadedLogoImages]);

  const backTexture = useMemo(() => {
    if (!activeGlbScene) return null;
    const tex = createSurfaceCanvasTexture({
      side: "back",
      baseColor: design.colours?.back || design.colours?.body || "#06038D",
      secondaryColor: design.colours?.secondary || "#FF671F",
      accentColor: design.colours?.trim || "#046A38",
      patternId: design.patternId || "diagonal",
      text: design.text || {},
      logos: design.logos || [],
      loadedImages: loadedLogoImages,
      garmentType: design.garmentType,
      captainBar: false
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [activeGlbScene, design, loadedLogoImages]);

  useEffect(() => {
    return () => {
      frontTexture?.dispose();
      backTexture?.dispose();
    };
  }, [frontTexture, backTexture]);

  // Apply customized colors, textures, PBR fabrics, or Diagnostic Mode by
  // cloning each mesh's original GLB material before modifying it.
  useEffect(() => {
    if (!activeGlbScene) return;

    const colours = design.colours || {};
    const clonedMaterials: THREE.Material[] = [];

    activeGlbScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;

      const matName =
        (child.userData?.glbMaterialName as string) ||
        (Array.isArray(child.material) ? child.material[0]?.name : child.material?.name) ||
        child.name;

      const resolved = resolvePoloMaterialRegion(matName);
      const sourceMat = child.userData?.sourceMaterial as THREE.Material | undefined;

      // Always clone the original GLB material before modifying so cached originals stay untouched
      const clonedMat = (
        sourceMat && typeof sourceMat.clone === "function"
          ? sourceMat.clone()
          : new THREE.MeshStandardMaterial({ name: matName })
      ) as THREE.MeshStandardMaterial;

      // Preserve authentic double-sided visibility on thin cloth panels
      clonedMat.side = sourceMat?.side ?? THREE.DoubleSide;

      if (diagnosticMode) {
        clonedMat.map = null;
        clonedMat.normalMap = null;
        clonedMat.roughnessMap = null;
        clonedMat.metalness = 0.05;

        if (inspectedMaterialName) {
          const isTarget = matName === inspectedMaterialName;
          clonedMat.color.set(isTarget ? "#FF671F" : "#CBD5E1");
          clonedMat.emissive.set(isTarget ? "#FF671F" : "#000000");
          clonedMat.emissiveIntensity = isTarget ? 0.35 : 0;
          clonedMat.roughness = isTarget ? 0.45 : 0.88;
        } else {
          clonedMat.color.set(resolved.diagnosticColor);
          clonedMat.emissive.set("#000000");
          clonedMat.emissiveIntensity = 0;
          clonedMat.roughness = 0.65;
        }
      } else {
        clonedMat.emissive.set("#000000");
        clonedMat.emissiveIntensity = 0;

        if (resolved.surfaceTexture === "front" && frontTexture) {
          clonedMat.color.set("#FFFFFF");
          clonedMat.map = frontTexture;
          clonedMat.roughness = Math.max(0.76, fabricProps.roughness);
          clonedMat.metalness = fabricProps.metalness;
          clonedMat.envMapIntensity = 0.25;
          clonedMat.normalMap = texBundle?.normalMap || null;
          clonedMat.roughnessMap = texBundle?.roughnessMap || null;
          if (clonedMat.normalScale) {
            clonedMat.normalScale.set(0.5, 0.5);
          }
        } else if (resolved.surfaceTexture === "back" && backTexture) {
          clonedMat.color.set("#FFFFFF");
          clonedMat.map = backTexture;
          clonedMat.roughness = Math.max(0.76, fabricProps.roughness);
          clonedMat.metalness = fabricProps.metalness;
          clonedMat.envMapIntensity = 0.42;
          clonedMat.normalMap = texBundle?.normalMap || null;
          clonedMat.roughnessMap = texBundle?.roughnessMap || null;
          if (clonedMat.normalScale) {
            clonedMat.normalScale.set(0.5, 0.5);
          }
        } else if (
          (resolved.regionId === "leftSleeve" ||
            resolved.regionId === "rightSleeve") &&
          sleeveTextures[resolved.regionId]
        ) {
          clonedMat.color.set("#FFFFFF");
          clonedMat.map = sleeveTextures[resolved.regionId];
          clonedMat.roughness = fabricProps.roughness;
          clonedMat.metalness = 0;
          clonedMat.envMapIntensity = 0.25;
          clonedMat.normalMap = texBundle?.normalMap || null;
          clonedMat.roughnessMap =
            texBundle?.roughnessMap || null;
        } else if (resolved.finish === "button") {
          const btnHex = colours.buttons || colours.trim || "#FFFFFF";
          clonedMat.color.set(btnHex);
          clonedMat.map = null;
          clonedMat.normalMap = null;
          clonedMat.roughnessMap = null;
          clonedMat.roughness = 0.34;
          clonedMat.metalness = 0.1;
          clonedMat.envMapIntensity = 0.75;
        } else {
          let regionHex = colours[resolved.regionId] || colours.body || "#06038D";
          if (resolved.regionId === "placket") {
            regionHex = colours.placket || colours.collar || colours.secondary || "#FF671F";
          } else if (resolved.regionId === "pocket") {
            regionHex = colours.pocket || colours.body || "#06038D";
          } else if (resolved.regionId === "cuffs") {
            regionHex = colours.cuffs || colours.trim || "#FFFFFF";
          }
          clonedMat.color.set(regionHex);
          clonedMat.map = null;
          clonedMat.roughness = Math.max(0.76, fabricProps.roughness);
          clonedMat.metalness = fabricProps.metalness;
          clonedMat.envMapIntensity = 0.42;
          clonedMat.normalMap = texBundle?.normalMap || null;
          clonedMat.roughnessMap = texBundle?.roughnessMap || null;
          if (clonedMat.normalScale) {
            clonedMat.normalScale.set(0.45, 0.45);
          }
        }
      }

      clonedMat.needsUpdate = true;
      clonedMaterials.push(clonedMat);
      child.material = clonedMat;
    });

    invalidate();

    return () => {
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [
    activeGlbScene,
    design.colours,
    frontTexture,
    backTexture,
    sleeveTextures,
    fabricProps,
    texBundle,
    diagnosticMode,
    inspectedMaterialName,
    invalidate
  ]);

  // Uniform category proportion scaling while keeping exact GLB geometry intact
  const categoryScale =
    design.customerCategory === "kids"
      ? 0.86
      : design.customerCategory === "women"
        ? 0.94
        : 1.0;

  if (shouldAttemptGlb) {
    if (activeGlbScene) {
      return (
        <group scale={[categoryScale, categoryScale, categoryScale]}>
          <primitive object={activeGlbScene} />
        </group>
      );
    }
    // While loading or on error, do NOT silently replace the GLB with a fake box mesh
    return null;
  }

  return <GarmentMeshes design={design} loadedLogoImages={loadedLogoImages} />;
}
