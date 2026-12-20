import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  getFabricProps,
  getFabricTextureBundle
} from "../MaterialManager/MaterialManager";
import { createSurfaceCanvasTexture } from "../UVTextureManager/UVTextureManager";
import {
  buildDressGeometrySet,
  buildLowerGarmentGeometrySet,
  buildPleatedSkirtGeometrySet,
  buildSwimsuitGeometrySet,
  buildUpperGarmentGeometrySet
} from "./parametricGarments";
import type { CustomizationDesign } from "../../types/customization.types";

interface GarmentMeshesProps {
  design: CustomizationDesign;
  loadedLogoImages: Record<string, HTMLImageElement>;
}

export function GarmentMeshes({ design, loadedLogoImages }: GarmentMeshesProps) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [design, loadedLogoImages, invalidate]);
  const {
    garmentType = "jersey",
    customerCategory = "men",
    sleeveStyle = "half",
    collarStyle = "round",
    fabric = "polyester",
    colours = {} as CustomizationDesign["colours"],
    patternId = "diagonal",
    text = {},
    logos = [],
    captainBar = false,
    reversibleSide = "primary",
    sportSlug = "cricket"
  } = design;

  const activeBody =
    reversibleSide === "secondary"
      ? colours.secondary || "#FF671F"
      : colours.body || "#06038D";
  const activeBack =
    reversibleSide === "secondary"
      ? colours.secondary || "#FF671F"
      : colours.back || colours.body || "#06038D";
  const activeSecondary =
    reversibleSide === "secondary"
      ? colours.body || "#06038D"
      : colours.secondary || "#FF671F";
  const activeAccent = colours.trim || colours.sidePanels || "#046A38";
  const leftSleeveColor = colours.leftSleeve || activeBody;
  const rightSleeveColor = colours.rightSleeve || activeBody;
  const collarColor = colours.collar || activeSecondary;
  const cuffsColor = colours.cuffs || colours.trim || "#FFFFFF";
  const sidePanelColor = colours.sidePanels || activeSecondary;
  const shoulderColor = colours.shoulders || activeSecondary;
  const trimColor = colours.trim || "#FFFFFF";
  const waistbandColor = colours.waistband || activeSecondary;

  const fabricProps = useMemo(() => getFabricProps(fabric), [fabric]);
  const texBundle = useMemo(() => getFabricTextureBundle(fabric), [fabric]);

  const hasLeftSleeveLogo = useMemo(
    () => logos.some((l) => l.placement === "leftSleeve"),
    [logos]
  );
  const hasRightSleeveLogo = useMemo(
    () => logos.some((l) => l.placement === "rightSleeve"),
    [logos]
  );

  const frontTexture = useMemo(
    () =>
      createSurfaceCanvasTexture({
        side: "front",
        baseColor: activeBody,
        secondaryColor: activeSecondary,
        accentColor: activeAccent,
        patternId,
        text,
        logos,
        loadedImages: loadedLogoImages,
        garmentType,
        captainBar
      }),
    [
      activeBody,
      activeSecondary,
      activeAccent,
      patternId,
      text,
      logos,
      loadedLogoImages,
      garmentType,
      captainBar
    ]
  );

  const backTexture = useMemo(
    () =>
      createSurfaceCanvasTexture({
        side: "back",
        baseColor: activeBack,
        secondaryColor: activeSecondary,
        accentColor: activeAccent,
        patternId,
        text,
        logos,
        loadedImages: loadedLogoImages,
        garmentType,
        captainBar: false
      }),
    [
      activeBack,
      activeSecondary,
      activeAccent,
      patternId,
      text,
      logos,
      loadedLogoImages,
      garmentType
    ]
  );

  const leftSleeveTexture = useMemo(
    () =>
      hasLeftSleeveLogo
        ? createSurfaceCanvasTexture({
          side: "leftSleeve",
          baseColor: leftSleeveColor,
          secondaryColor: activeSecondary,
          accentColor: activeAccent,
          patternId,
          text,
          logos,
          loadedImages: loadedLogoImages,
          garmentType,
          includePattern: false
        })
        : null,
    [
      hasLeftSleeveLogo,
      leftSleeveColor,
      activeSecondary,
      activeAccent,
      patternId,
      text,
      logos,
      loadedLogoImages,
      garmentType
    ]
  );

  const rightSleeveTexture = useMemo(
    () =>
      hasRightSleeveLogo
        ? createSurfaceCanvasTexture({
          side: "rightSleeve",
          baseColor: rightSleeveColor,
          secondaryColor: activeSecondary,
          accentColor: activeAccent,
          patternId,
          text,
          logos,
          loadedImages: loadedLogoImages,
          garmentType,
          includePattern: false
        })
        : null,
    [
      hasRightSleeveLogo,
      rightSleeveColor,
      activeSecondary,
      activeAccent,
      patternId,
      text,
      logos,
      loadedLogoImages,
      garmentType
    ]
  );

  useEffect(() => {
    return () => frontTexture?.dispose();
  }, [frontTexture]);

  useEffect(() => {
    return () => backTexture?.dispose();
  }, [backTexture]);

  useEffect(() => {
    return () => leftSleeveTexture?.dispose();
  }, [leftSleeveTexture]);

  useEffect(() => {
    return () => rightSleeveTexture?.dispose();
  }, [rightSleeveTexture]);

  const sharedMatProps = useMemo(
    () => ({
      roughness: fabricProps.roughness,
      metalness: fabricProps.metalness,
      sheen: fabricProps.sheen,
      sheenRoughness: fabricProps.sheenRoughness,
      bumpMap: texBundle?.bumpMap || null,
      bumpScale: fabricProps.bumpScale,
      normalMap: texBundle?.normalMap || null,
      normalScale: new THREE.Vector2(fabricProps.normalScale, fabricProps.normalScale),
      roughnessMap: texBundle?.roughnessMap || null
    }),
    [fabricProps, texBundle]
  );

  const ribbedTrimMatProps = useMemo(
    () => ({
      roughness: Math.min(0.92, fabricProps.roughness + 0.14),
      metalness: 0,
      sheen: 0.18,
      sheenRoughness: 0.85,
      normalMap: texBundle?.ribNormalMap || null,
      normalScale: new THREE.Vector2(0.65, 0.65)
    }),
    [fabricProps.roughness, texBundle]
  );

  // Build sculpted anatomical BufferGeometry sets per garment archetype & customer category
  const swimsuitSet = useMemo(
    () => (garmentType === "swimsuit" ? buildSwimsuitGeometrySet(customerCategory) : null),
    [garmentType, customerCategory]
  );

  const lowerSet = useMemo(
    () =>
      garmentType === "shorts" || garmentType === "jammers" || garmentType === "trousers"
        ? buildLowerGarmentGeometrySet(garmentType, String(sportSlug), customerCategory)
        : null,
    [garmentType, sportSlug, customerCategory]
  );

  const skirtSet = useMemo(
    () => (garmentType === "skirt" ? buildPleatedSkirtGeometrySet(customerCategory) : null),
    [garmentType, customerCategory]
  );

  const dressSet = useMemo(
    () => (garmentType === "dress" ? buildDressGeometrySet(customerCategory) : null),
    [garmentType, customerCategory]
  );

  const upperSet = useMemo(
    () =>
      !["swimsuit", "shorts", "jammers", "trousers", "skirt", "dress"].includes(garmentType)
        ? buildUpperGarmentGeometrySet(garmentType, sleeveStyle, collarStyle, customerCategory)
        : null,
    [garmentType, sleeveStyle, collarStyle, customerCategory]
  );

  useEffect(() => {
    return () => {
      if (swimsuitSet) {
        Object.values(swimsuitSet).forEach((g) => g?.dispose());
      }
      if (lowerSet) {
        Object.values(lowerSet).forEach((g) => g?.dispose());
      }
      if (skirtSet) {
        Object.values(skirtSet).forEach((g) => g?.dispose());
      }
      if (dressSet) {
        Object.values(dressSet).forEach((g) => g?.dispose());
      }
      if (upperSet) {
        Object.values(upperSet).forEach((g) => g?.dispose());
      }
    };
  }, [swimsuitSet, lowerSet, skirtSet, dressSet, upperSet]);

  // Multi-material arrays mapped to sculpted torso/body groups
  const upperTorsoMaterials = useMemo(() => {
    return [
      new THREE.MeshPhysicalMaterial({
        color: "#FFFFFF",
        map: frontTexture || undefined,
        side: THREE.DoubleSide,
        ...sharedMatProps
      }),
      new THREE.MeshPhysicalMaterial({
        color: "#FFFFFF",
        map: backTexture || undefined,
        side: THREE.DoubleSide,
        ...sharedMatProps
      }),
      new THREE.MeshPhysicalMaterial({
        color: sidePanelColor,
        side: THREE.DoubleSide,
        ...sharedMatProps
      }),
      new THREE.MeshPhysicalMaterial({
        color: shoulderColor,
        side: THREE.DoubleSide,
        ...sharedMatProps
      })
    ];
  }, [frontTexture, backTexture, sidePanelColor, shoulderColor, sharedMatProps]);
  const lowerPatternTexture = useMemo(() => {
    if (!["shorts", "trousers", "jammers", "skirt"]
      .includes(garmentType)) return null;

    return createSurfaceCanvasTexture({
      side: "front",
      baseColor: activeBody,
      secondaryColor: activeSecondary,
      accentColor: activeAccent,
      patternId,
      garmentType,
      text: {},
      logos: [],
      includePattern: true
    });
  }, [
    garmentType,
    activeBody,
    activeSecondary,
    activeAccent,
    patternId
  ]);

  useEffect(() => {
    return () => lowerPatternTexture?.dispose();
  }, [lowerPatternTexture]);
  const lowerMaterials = useMemo(() => {
    return [
      new THREE.MeshPhysicalMaterial({
        color: lowerPatternTexture
          ? "#FFFFFF"
          : activeBody,
        map: lowerPatternTexture || undefined,
        side: THREE.DoubleSide,
        ...sharedMatProps
      }),
      new THREE.MeshPhysicalMaterial({
        color: sidePanelColor,
        side: THREE.DoubleSide,
        ...sharedMatProps
      })
    ];
  }, [
    lowerPatternTexture,
    activeBody,
    sidePanelColor,
    sharedMatProps
  ]);

  const swimsuitMaterials = useMemo(() => {
    return [
      new THREE.MeshPhysicalMaterial({
        color: "#FFFFFF",
        map: frontTexture || undefined,
        side: THREE.DoubleSide,
        ...sharedMatProps
      }),
      new THREE.MeshPhysicalMaterial({
        color: "#FFFFFF",
        map: backTexture || undefined,
        side: THREE.DoubleSide,
        ...sharedMatProps
      }),
      new THREE.MeshPhysicalMaterial({
        color: sidePanelColor,
        side: THREE.DoubleSide,
        ...sharedMatProps
      })
    ];
  }, [frontTexture, backTexture, sidePanelColor, sharedMatProps]);

  useEffect(() => {
    return () => {
      upperTorsoMaterials.forEach((m) => m.dispose());
      lowerMaterials.forEach((m) => m.dispose());
      swimsuitMaterials.forEach((m) => m.dispose());
    };
  }, [upperTorsoMaterials, lowerMaterials, swimsuitMaterials]);

  // 1. SWIMSUIT
  if (garmentType === "swimsuit" && swimsuitSet) {
    return (
      <group position={[0, -0.14, 0]} name="Swimsuit_Group">
        <mesh
          geometry={swimsuitSet.bodyShell}
          material={swimsuitMaterials}
          castShadow
          receiveShadow
        />
        <mesh geometry={swimsuitSet.straps} castShadow receiveShadow>
          <meshPhysicalMaterial color={collarColor} {...sharedMatProps} />
        </mesh>
        <mesh geometry={swimsuitSet.legTrimLeft}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={swimsuitSet.legTrimRight}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={swimsuitSet.neckTrim}>
          <meshPhysicalMaterial color={collarColor} {...ribbedTrimMatProps} />
        </mesh>
        {/* Sculpted Hydrodynamic Swim Cap */}
        <mesh geometry={swimsuitSet.swimCap} castShadow receiveShadow>
          <meshPhysicalMaterial color={activeSecondary} roughness={0.32} metalness={0.08} />
        </mesh>
        <mesh geometry={swimsuitSet.swimCapBand}>
          <meshPhysicalMaterial color={trimColor} roughness={0.34} />
        </mesh>
      </group>
    );
  }

  // 2. SHORTS, SWIM JAMMERS & TROUSERS
  if (lowerSet) {
    return (
      <group position={[0, garmentType === "trousers" ? 0.14 : 0.08, 0]} name="LowerBody_Group">
        <mesh
          geometry={lowerSet.mainShell}
          material={lowerMaterials}
          castShadow
          receiveShadow
        />
        <mesh geometry={lowerSet.waistband} castShadow receiveShadow>
          <meshPhysicalMaterial color={waistbandColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={lowerSet.waistbandTrim}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={lowerSet.hemLeft}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={lowerSet.hemRight}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        {lowerSet.thighCrestPatch && (
          <mesh geometry={lowerSet.thighCrestPatch} castShadow>
            <meshPhysicalMaterial
              color="#FFFFFF"
              map={frontTexture || undefined}
              polygonOffset
              polygonOffsetFactor={-1}
              {...sharedMatProps}
            />
          </mesh>
        )}
      </group>
    );
  }

  // 3. PLEATED TENNIS / BADMINTON SKIRT
  if (garmentType === "skirt" && skirtSet) {
    return (
      <group position={[0, 0.06, 0]} name="PleatedSkirt_Group">
        <mesh geometry={skirtSet.skirtShell} material={lowerMaterials} castShadow receiveShadow />
        <mesh geometry={skirtSet.waistband} castShadow receiveShadow>
          <meshPhysicalMaterial color={waistbandColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={skirtSet.hemBand}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={skirtSet.innerLiner} receiveShadow>
          <meshPhysicalMaterial color={waistbandColor} roughness={0.62} />
        </mesh>
      </group>
    );
  }

  // 3B. ATHLETIC COURT DRESS (TENNIS DRESS)
  if (garmentType === "dress" && dressSet) {
    return (
      <group position={[0, 0.02, 0]} name="CourtDress_Group">
        <mesh
          geometry={dressSet.dressShell}
          material={swimsuitMaterials}
          castShadow
          receiveShadow
        />
        <mesh geometry={dressSet.waistBelt} castShadow>
          <meshPhysicalMaterial color={waistbandColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={dressSet.neckTrim}>
          <meshPhysicalMaterial color={collarColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={dressSet.armholeLeft}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={dressSet.armholeRight}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
        <mesh geometry={dressSet.hemBand}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
      </group>
    );
  }

  // 4. ATHLETIC UPPER GARMENTS (Jersey, Polo, Singlet, Tracksuit)
  if (!upperSet) return null;

  return (
    <group position={[0, -0.04, 0]} name="UpperGarment_Group">
      <mesh
        geometry={upperSet.torsoShell}
        material={upperTorsoMaterials}
        castShadow
        receiveShadow
      />

      <mesh geometry={upperSet.waistHem} receiveShadow>
        <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
      </mesh>

      <mesh geometry={upperSet.collarRing} castShadow receiveShadow>
        <meshPhysicalMaterial color={collarColor} {...ribbedTrimMatProps} />
      </mesh>

      {upperSet.collarExtras && (
        <mesh geometry={upperSet.collarExtras} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={garmentType === "tracksuit" || collarStyle === "zip" ? trimColor : collarColor}
            {...(garmentType === "tracksuit" || collarStyle === "zip"
              ? { roughness: 0.35, metalness: 0.35 }
              : ribbedTrimMatProps)}
          />
        </mesh>
      )}

      {upperSet.armholeTrimLeft && (
        <mesh geometry={upperSet.armholeTrimLeft}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
      )}
      {upperSet.armholeTrimRight && (
        <mesh geometry={upperSet.armholeTrimRight}>
          <meshPhysicalMaterial color={trimColor} {...ribbedTrimMatProps} />
        </mesh>
      )}

      {upperSet.leftSleeve && (
        <mesh geometry={upperSet.leftSleeve} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={leftSleeveTexture ? "#FFFFFF" : leftSleeveColor}
            map={leftSleeveTexture || undefined}
            side={THREE.DoubleSide}
            {...sharedMatProps}
          />
        </mesh>
      )}
      {upperSet.rightSleeve && (
        <mesh geometry={upperSet.rightSleeve} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={rightSleeveTexture ? "#FFFFFF" : rightSleeveColor}
            map={rightSleeveTexture || undefined}
            side={THREE.DoubleSide}
            {...sharedMatProps}
          />
        </mesh>
      )}

      {upperSet.leftCuff && (
        <mesh geometry={upperSet.leftCuff}>
          <meshPhysicalMaterial color={cuffsColor} {...ribbedTrimMatProps} />
        </mesh>
      )}
      {upperSet.rightCuff && (
        <mesh geometry={upperSet.rightCuff}>
          <meshPhysicalMaterial color={cuffsColor} {...ribbedTrimMatProps} />
        </mesh>
      )}
    </group>
  );
}
