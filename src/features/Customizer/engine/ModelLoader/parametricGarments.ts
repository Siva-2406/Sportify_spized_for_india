import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {
  CollarStyle,
  CustomerCategoryId,
  GarmentArchetype,
  SleeveStyle
} from "../../types/garment.types";

/**
 * High-resolution, anatomically contoured parametric 3D garment builders
 * tailored for Men / Gents, Women / Ladies, and Kids / Junior silhouettes.
 * Zero boxy primitives, zero flat floating billboard planes.
 */

export interface GeometrySignature {
  archetype: GarmentArchetype;
  customerCategory: CustomerCategoryId;
  partCount: number;
  vertexCount: number;
  boundingBoxSize: [number, number, number];
  hasNormals: boolean;
  hasUVs: boolean;
}

export interface TorsoGeometrySet {
  torsoShell: THREE.BufferGeometry; // Material groups: 0=front, 1=back, 2=sidePanels, 3=shoulders
  waistHem: THREE.BufferGeometry;
  collarRing: THREE.BufferGeometry;
  collarExtras: THREE.BufferGeometry | null; // Polo flaps / placket / zipper track
  leftSleeve: THREE.BufferGeometry | null;
  rightSleeve: THREE.BufferGeometry | null;
  leftCuff: THREE.BufferGeometry | null;
  rightCuff: THREE.BufferGeometry | null;
  armholeTrimLeft: THREE.BufferGeometry | null;
  armholeTrimRight: THREE.BufferGeometry | null;
}

export interface LowerBodyGeometrySet {
  mainShell: THREE.BufferGeometry; // Material groups: 0=body, 1=sidePanels
  waistband: THREE.BufferGeometry;
  waistbandTrim: THREE.BufferGeometry;
  hemLeft: THREE.BufferGeometry;
  hemRight: THREE.BufferGeometry;
  thighCrestPatch: THREE.BufferGeometry | null;
}

export interface SkirtGeometrySet {
  skirtShell: THREE.BufferGeometry; // Group 0=body, 1=sidePanels
  waistband: THREE.BufferGeometry;
  hemBand: THREE.BufferGeometry;
  innerLiner: THREE.BufferGeometry;
}

export interface SwimsuitGeometrySet {
  bodyShell: THREE.BufferGeometry; // Group 0=front, 1=back, 2=sidePanels
  straps: THREE.BufferGeometry;
  legTrimLeft: THREE.BufferGeometry;
  legTrimRight: THREE.BufferGeometry;
  neckTrim: THREE.BufferGeometry;
  swimCap: THREE.BufferGeometry;
  swimCapBand: THREE.BufferGeometry;
}

export interface DressGeometrySet {
  dressShell: THREE.BufferGeometry; // Group 0=front, 1=back, 2=sidePanels
  waistBelt: THREE.BufferGeometry;
  neckTrim: THREE.BufferGeometry;
  armholeLeft: THREE.BufferGeometry;
  armholeRight: THREE.BufferGeometry;
  hemBand: THREE.BufferGeometry;
}

interface CategoryProportionProfile {
  category: CustomerCategoryId;
  heightScale: number;
  widthScale: number;
  depthScale: number;
  shoulderWidthScale: number;
  waistNip: number;
  hipEase: number;
  chestCurve: number;
  sleeveRadiusScale: number;
  sleeveLengthScale: number;
  trimScale: number;
}

export function getCategoryProportionProfile(
  customerCategory: CustomerCategoryId = "men"
): CategoryProportionProfile {
  if (customerCategory === "women") {
    return {
      category: "women",
      heightScale: 0.92,
      widthScale: 0.89,
      depthScale: 0.92,
      shoulderWidthScale: 0.84,
      waistNip: 0.092,
      hipEase: 0.048,
      chestCurve: 0.058,
      sleeveRadiusScale: 0.84,
      sleeveLengthScale: 0.9,
      trimScale: 0.92
    };
  }
  if (customerCategory === "kids") {
    return {
      category: "kids",
      heightScale: 0.78,
      widthScale: 0.76,
      depthScale: 0.78,
      shoulderWidthScale: 0.76,
      waistNip: 0.018,
      hipEase: 0.008,
      chestCurve: 0.018,
      sleeveRadiusScale: 0.78,
      sleeveLengthScale: 0.78,
      trimScale: 0.82
    };
  }
  return {
    category: "men",
    heightScale: 1.0,
    widthScale: 1.0,
    depthScale: 1.0,
    shoulderWidthScale: 1.0,
    waistNip: 0.048,
    hipEase: 0.0,
    chestCurve: 0.042,
    sleeveRadiusScale: 1.0,
    sleeveLengthScale: 1.0,
    trimScale: 1.0
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates a point on the athletic upper-body anatomical torso shell.
 */
function evalTorsoPoint(
  tV: number,
  theta: number,
  options: {
    isSleeveless: boolean;
    isVNeck: boolean;
    isPolo: boolean;
    isTracksuit: boolean;
    customerCategory: CustomerCategoryId;
  }
): THREE.Vector3 {
  const prof = getCategoryProportionProfile(options.customerCategory);
  const yHem = -0.78 * prof.heightScale;
  const neckCrest = 0.74 * prof.heightScale;

  const waistDip = Math.exp(-Math.pow((tV - 0.38) / 0.22, 2));
  const hipFlare = Math.exp(-Math.pow((tV - 0.08) / 0.16, 2)) * prof.hipEase;
  const chestBuild = smoothstep(0.32, 0.84, tV);
  const shoulderBlend = smoothstep(0.62, 0.92, tV);
  const upperTaper =
    1 -
    smoothstep(0.86, 1.0, tV) *
      (options.isSleeveless ? 0.56 : options.customerCategory === "women" ? 0.48 : 0.44);

  const shoulderMod = THREE.MathUtils.lerp(prof.widthScale, prof.shoulderWidthScale, shoulderBlend);
  const chestBuildAmp =
    options.customerCategory === "kids"
      ? 0.045
      : options.customerCategory === "women"
        ? 0.068
        : 0.095;

  const baseHalfW =
    (0.48 * shoulderMod - prof.waistNip * waistDip + chestBuildAmp * chestBuild + hipFlare);
  const halfW = baseHalfW * upperTaper;

  const baseHalfD =
    (0.22 - (options.customerCategory === "women" ? 0.032 : 0.025) * waistDip +
      (options.customerCategory === "kids" ? 0.032 : 0.068) * chestBuild +
      hipFlare * 0.55) *
    prof.depthScale;
  const halfD = baseHalfD * (1 - smoothstep(0.88, 1.0, tV) * 0.28);

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const absSin = Math.abs(sinT);
  const absCos = Math.abs(cosT);
  const radialMod = 1 + 0.045 * Math.pow(absSin * absCos, 0.8);

  let x = sinT * halfW * radialMod;
  let z = cosT * halfD * radialMod;

  if (cosT > 0) {
    const chestCenterV = options.customerCategory === "women" ? 0.7 : 0.73;
    const chestHump =
      Math.exp(-Math.pow((tV - chestCenterV) / 0.15, 2)) * Math.pow(cosT, 1.4);
    z += prof.chestCurve * chestHump;
  } else {
    const spineHollow = Math.exp(-Math.pow(sinT / 0.24, 2)) * smoothstep(0.25, 0.85, tV);
    z += 0.024 * prof.depthScale * spineHollow;
  }

  const foldAmp = 0.009 * prof.depthScale * (1 - smoothstep(0.0, 0.45, tV));
  z += Math.sin(theta * 5 + 0.4) * foldAmp;
  x += Math.cos(theta * 5) * foldAmp * 0.45;

  const frontness = clamp(cosT, 0, 1);
  const womenNeckBonus = options.customerCategory === "women" ? 0.045 : 0;
  const neckDipFront =
    (options.isVNeck
      ? 0.24 * Math.pow(frontness, 2.2)
      : options.isPolo
        ? 0.16 * Math.pow(frontness, 1.8)
        : options.isTracksuit
          ? 0.08 * Math.pow(frontness, 1.6)
          : (0.15 + womenNeckBonus) * Math.pow(frontness, 1.7)) * prof.heightScale;

  const neckDipBack = 0.04 * prof.heightScale * Math.pow(clamp(-cosT, 0, 1), 1.6);

  const shoulderArch =
    neckCrest - 0.11 * prof.heightScale * Math.pow(absSin, 1.6) - neckDipFront - neckDipBack;
  let y = THREE.MathUtils.lerp(yHem, shoulderArch, tV);

  if (options.isSleeveless && tV > 0.56) {
    const sideMask = Math.pow(absSin, 2.4);
    const scoop = smoothstep(0.56, 1.0, tV) * sideMask;
    x *= 1 - (options.customerCategory === "women" ? 0.27 : 0.24) * scoop;
    y -= 0.06 * prof.heightScale * scoop;
  }

  return new THREE.Vector3(x, y, z);
}

export function buildSculptedTorsoShell(options: {
  isSleeveless: boolean;
  isVNeck: boolean;
  isPolo: boolean;
  isTracksuit: boolean;
  customerCategory?: CustomerCategoryId;
}): THREE.BufferGeometry {
  const category = options.customerCategory || "men";
  const evalOpts = { ...options, customerCategory: category };
  const prof = getCategoryProportionProfile(category);

  const uSegs = 64;
  const vSegs = 40;

  const positions: THREE.Vector3[][] = [];
  const normals: THREE.Vector3[][] = [];

  const epsU = 0.012;
  const epsV = 0.012;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const rowP: THREE.Vector3[] = [];
    const rowN: THREE.Vector3[] = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = (u - 0.5) * Math.PI * 2;
      const p = evalTorsoPoint(v, theta, evalOpts);

      const pU1 = evalTorsoPoint(v, theta + epsU, evalOpts);
      const pU0 = evalTorsoPoint(v, theta - epsU, evalOpts);
      const pV1 = evalTorsoPoint(clamp(v + epsV, 0, 1), theta, evalOpts);
      const pV0 = evalTorsoPoint(clamp(v - epsV, 0, 1), theta, evalOpts);

      const tU = new THREE.Vector3().subVectors(pU1, pU0);
      const tV = new THREE.Vector3().subVectors(pV1, pV0);
      const n = new THREE.Vector3().crossVectors(tU, tV).normalize();
      if (n.lengthSq() < 0.001) n.set(Math.sin(theta), 0, Math.cos(theta)).normalize();

      rowP.push(p);
      rowN.push(n);
    }
    positions.push(rowP);
    normals.push(rowN);
  }

  const regionBuckets: Array<{
    pos: number[];
    norm: number[];
    uv: number[];
  }> = [
    { pos: [], norm: [], uv: [] },
    { pos: [], norm: [], uv: [] },
    { pos: [], norm: [], uv: [] },
    { pos: [], norm: [], uv: [] }
  ];

  function classifyQuad(uMid: number, vMid: number): number {
    const thetaMid = (uMid - 0.5) * Math.PI * 2;
    const absT = Math.abs(thetaMid);
    const sideWidth = 0.22 - 0.06 * smoothstep(0.0, 0.72, vMid);
    if (vMid > 0.87 && absT > 0.44 && absT < Math.PI - 0.44) {
      return 3;
    }
    if (Math.abs(absT - Math.PI * 0.5) < sideWidth && vMid < 0.87) {
      return 2;
    }
    if (absT <= Math.PI * 0.5) {
      return 0;
    }
    return 1;
  }

  const uvSpanX = 1.04 * prof.widthScale;
  const uvSpanY = 1.52 * prof.heightScale;
  const uvBaseY = 0.78 * prof.heightScale;

  function mapVertexUV(p: THREE.Vector3, v: number, region: number): [number, number] {
    if (region === 0) {
      const uvX = clamp(0.5 + p.x / uvSpanX, 0.02, 0.98);
      const uvY = clamp((p.y + uvBaseY) / uvSpanY, 0.02, 0.98);
      return [uvX, uvY];
    }
    if (region === 1) {
      const uvX = clamp(0.5 - p.x / uvSpanX, 0.02, 0.98);
      const uvY = clamp((p.y + uvBaseY) / uvSpanY, 0.02, 0.98);
      return [uvX, uvY];
    }
    return [0.5, clamp(v, 0, 1)];
  }

  function pushTri(
    bucketIdx: number,
    ivA: number,
    iuA: number,
    ivB: number,
    iuB: number,
    ivC: number,
    iuC: number
  ) {
    const b = regionBuckets[bucketIdx];
    const verts: Array<[number, number]> = [
      [ivA, iuA],
      [ivB, iuB],
      [ivC, iuC]
    ];
    for (const [iv, iu] of verts) {
      const p = positions[iv][iu];
      const n = normals[iv][iu];
      const [uTex, vTex] = mapVertexUV(p, iv / vSegs, bucketIdx);
      b.pos.push(p.x, p.y, p.z);
      b.norm.push(n.x, n.y, n.z);
      b.uv.push(uTex, vTex);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    const vMid = (iv + 0.5) / vSegs;
    for (let iu = 0; iu < uSegs; iu++) {
      const uMid = (iu + 0.5) / uSegs;
      const region = classifyQuad(uMid, vMid);
      pushTri(region, iv, iu, iv, iu + 1, iv + 1, iu + 1);
      pushTri(region, iv, iu, iv + 1, iu + 1, iv + 1, iu);
    }
  }

  const mergedPos: number[] = [];
  const mergedNorm: number[] = [];
  const mergedUv: number[] = [];
  const geo = new THREE.BufferGeometry();

  let vertexOffset = 0;
  regionBuckets.forEach((b, matIdx) => {
    const vertCount = b.pos.length / 3;
    if (vertCount > 0) {
      for (let i = 0; i < b.pos.length; i++) mergedPos.push(b.pos[i]);
      for (let i = 0; i < b.norm.length; i++) mergedNorm.push(b.norm[i]);
      for (let i = 0; i < b.uv.length; i++) mergedUv.push(b.uv[i]);
      geo.addGroup(vertexOffset, countOrZero(vertCount), matIdx);
      vertexOffset += vertCount;
    }
  });

  geo.setAttribute("position", new THREE.Float32BufferAttribute(mergedPos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(mergedNorm, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(mergedUv, 2));
  geo.setAttribute("uv2", geo.attributes.uv);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function countOrZero(n: number): number {
  return n > 0 ? n : 0;
}

function buildContourRingFromLoop(
  points: THREE.Vector3[],
  radius: number,
  radialSegs = 12
): THREE.BufferGeometry {
  const closedCurve = new THREE.CatmullRomCurve3(points, true, "centripetal", 0.5);
  const geo = new THREE.TubeGeometry(closedCurve, points.length * 2, radius, radialSegs, true);
  geo.setAttribute("uv2", geo.attributes.uv);
  geo.computeVertexNormals();
  return geo;
}

function buildNeckCurvePoints(
  options: {
    isSleeveless: boolean;
    isVNeck: boolean;
    isPolo: boolean;
    isTracksuit: boolean;
    customerCategory: CustomerCategoryId;
  },
  sampleCount = 48
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const theta = (i / sampleCount) * Math.PI * 2;
    pts.push(evalTorsoPoint(1.0, theta, options));
  }
  return pts;
}

function buildSculptedSleevePair(
  side: "left" | "right",
  isLongSleeve: boolean,
  customerCategory: CustomerCategoryId = "men"
): { sleeve: THREE.BufferGeometry; cuff: THREE.BufferGeometry } {
  const prof = getCategoryProportionProfile(customerCategory);
  const sign = side === "left" ? -1 : 1;
  const xS = prof.shoulderWidthScale;
  const yS = prof.heightScale;
  const lS = prof.sleeveLengthScale;
  const rS = prof.sleeveRadiusScale;

  const armCurve = isLongSleeve
    ? new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.31 * xS, 0.49 * yS, -0.01),
        new THREE.Vector3(sign * 0.49 * xS, 0.47 * yS, -0.01),
        new THREE.Vector3(sign * 0.71 * lS, 0.22 * yS, 0.02),
        new THREE.Vector3(sign * 0.88 * lS, -0.14 * yS, 0.08),
        new THREE.Vector3(sign * 0.99 * lS, -0.49 * yS, 0.14 * lS)
      ])
    : new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.31 * xS, 0.49 * yS, -0.01),
        new THREE.Vector3(sign * 0.49 * xS, 0.46 * yS, -0.01),
        new THREE.Vector3(sign * (0.49 * xS + 0.2 * lS), 0.31 * yS, 0.01),
        new THREE.Vector3(sign * (0.49 * xS + 0.35 * lS), 0.14 * yS, 0.03)
      ]);

  const lengthSegs = isLongSleeve ? 32 : 22;
  const radialSegs = 28;
  const frames = armCurve.computeFrenetFrames(lengthSegs, false);

  const pos: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    const center = armCurve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    let r = (isLongSleeve
      ? 0.205 * (1 - t * 0.4) + Math.sin(t * Math.PI) * 0.012
      : 0.205 * (1 - t * 0.17) + Math.sin(t * Math.PI) * 0.014) * rS;

    if (t < 0.18) {
      r *= 0.84 + 0.16 * (t / 0.18);
    }

    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const rEllip = r * (1 + 0.08 * Math.abs(cosA));

      const px = center.x + (N.x * cosA + B.x * sinA) * rEllip;
      const py = center.y + (N.y * cosA + B.y * sinA) * rEllip;
      const pz = center.z + (N.z * cosA + B.z * sinA) * rEllip * 0.92;

      pos.push(px, py, pz);
      const outerU = ((j / radialSegs + (side === "left" ? 0.25 : 0.75)) % 1);
      uvs.push(outerU, 1 - t);
    }
  }

  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = a + radialSegs + 1;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const sleeve = new THREE.BufferGeometry();
  sleeve.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  sleeve.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  sleeve.setAttribute("uv2", sleeve.attributes.uv);
  sleeve.setIndex(indices);
  sleeve.computeVertexNormals();

  const endCenter = armCurve.getPointAt(1);
  const endTan = armCurve.getTangentAt(1);
  const endRadius = (isLongSleeve ? 0.128 : 0.178) * rS;
  const cuffPts: THREE.Vector3[] = [];
  const perp1 = new THREE.Vector3(0, 0, 1).cross(endTan).normalize();
  const perp2 = new THREE.Vector3().crossVectors(endTan, perp1).normalize();
  for (let k = 0; k < 28; k++) {
    const th = (k / 28) * Math.PI * 2;
    cuffPts.push(
      new THREE.Vector3()
        .copy(endCenter)
        .addScaledVector(perp1, Math.cos(th) * endRadius)
        .addScaledVector(perp2, Math.sin(th) * endRadius * 0.92)
    );
  }
  const cuff = buildContourRingFromLoop(cuffPts, 0.022 * prof.trimScale, 10);

  return { sleeve, cuff };
}

function buildCollarExtras(
  collarStyle: CollarStyle,
  isTracksuit: boolean,
  customerCategory: CustomerCategoryId = "men"
): THREE.BufferGeometry | null {
  const prof = getCategoryProportionProfile(customerCategory);

  if (isTracksuit || collarStyle === "zip") {
    const rFactor = customerCategory === "men" ? 1 : customerCategory === "women" ? 0.88 : 0.78;
    const standPts: THREE.Vector2[] = [
      new THREE.Vector2(0.185 * rFactor, 0.0),
      new THREE.Vector2(0.205 * rFactor, 0.02 * prof.heightScale),
      new THREE.Vector2(0.195 * rFactor, 0.15 * prof.heightScale),
      new THREE.Vector2(0.175 * rFactor, 0.16 * prof.heightScale),
      new THREE.Vector2(0.168 * rFactor, 0.04 * prof.heightScale)
    ];
    const stand = new THREE.LatheGeometry(standPts, 40, 0.25, Math.PI * 2 - 0.5).toNonIndexed();
    stand.rotateY(Math.PI);
    stand.translate(0, 0.65 * prof.heightScale, -0.01 * prof.depthScale);

    const zipPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const p = evalTorsoPoint(t, 0, {
        isSleeveless: false,
        isVNeck: false,
        isPolo: false,
        isTracksuit: true,
        customerCategory
      });
      zipPts.push(new THREE.Vector3(0, p.y, p.z + 0.012));
    }
    const zipCurve = new THREE.CatmullRomCurve3(zipPts);
    const zipGeo = new THREE.TubeGeometry(zipCurve, 24, 0.014 * prof.trimScale, 8, false).toNonIndexed();
    return mergeGeometries([stand, zipGeo], false);
  }

  if (collarStyle === "polo") {
    const wScale = prof.shoulderWidthScale;
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.08 * wScale, -0.012 * prof.heightScale, 0.145 * wScale, -0.082 * prof.heightScale);
    wingShape.quadraticCurveTo(0.105 * wScale, -0.128 * prof.heightScale, 0.018 * wScale, -0.095 * prof.heightScale);
    wingShape.closePath();

    const wingGeoBase = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.011 * prof.trimScale,
      bevelEnabled: true,
      bevelThickness: 0.004 * prof.trimScale,
      bevelSize: 0.004 * prof.trimScale,
      bevelSegments: 2
    });

    const anchorZ = 0.172 * prof.depthScale;
    const anchorY = 0.614 * prof.heightScale;

    const leftWing = wingGeoBase.clone();
    leftWing.rotateY(-0.56);
    leftWing.rotateX(0.32);
    leftWing.rotateZ(-0.34);
    leftWing.translate(0.032 * wScale, anchorY, anchorZ);

    const rightWing = wingGeoBase.clone();
    rightWing.scale(-1, 1, 1);
    const posAttr = rightWing.attributes.position;
    for (let i = 0; i < posAttr.count; i += 3) {
      const x1 = posAttr.getX(i + 1), y1 = posAttr.getY(i + 1), z1 = posAttr.getZ(i + 1);
      const x2 = posAttr.getX(i + 2), y2 = posAttr.getY(i + 2), z2 = posAttr.getZ(i + 2);
      posAttr.setXYZ(i + 1, x2, y2, z2);
      posAttr.setXYZ(i + 2, x1, y1, z1);
    }
    rightWing.rotateY(0.56);
    rightWing.rotateX(0.32);
    rightWing.rotateZ(0.34);
    rightWing.translate(-0.032 * wScale, anchorY, anchorZ);
    rightWing.computeVertexNormals();

    const placketPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const tV = 0.69 + (i / 10) * 0.28;
      const p = evalTorsoPoint(tV, 0, {
        isSleeveless: false,
        isVNeck: false,
        isPolo: true,
        isTracksuit: false,
        customerCategory
      });
      placketPts.push(new THREE.Vector3(0, p.y, p.z + 0.008));
    }
    const placketCurve = new THREE.CatmullRomCurve3(placketPts);
    const placketGeo = new THREE.TubeGeometry(placketCurve, 12, 0.026 * prof.trimScale, 8, false).toNonIndexed();
    placketGeo.scale(1.4, 1, 0.45);

    const merged = mergeGeometries([leftWing, rightWing, placketGeo], false);
    wingGeoBase.dispose();
    return merged;
  }

  return null;
}

export function buildUpperGarmentGeometrySet(
  garmentType: GarmentArchetype,
  sleeveStyle: SleeveStyle,
  collarStyle: CollarStyle,
  customerCategory: CustomerCategoryId = "men"
): TorsoGeometrySet {
  const isSleeveless = garmentType === "singlet" || sleeveStyle === "sleeveless";
  const isLongSleeve = garmentType === "tracksuit" || sleeveStyle === "full";
  const isPolo = garmentType === "polo" || collarStyle === "polo";
  const isVNeck = collarStyle === "vneck";
  const isTracksuit = garmentType === "tracksuit" || collarStyle === "zip";
  const prof = getCategoryProportionProfile(customerCategory);

  const opts = { isSleeveless, isVNeck, isPolo, isTracksuit, customerCategory };

  const torsoShell = buildSculptedTorsoShell(opts);

  const hemPts: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    hemPts.push(evalTorsoPoint(0, (i / 48) * Math.PI * 2, opts));
  }
  const waistHem = buildContourRingFromLoop(hemPts, 0.022 * prof.trimScale, 10);

  const neckPts = buildNeckCurvePoints(opts, 48);
  const collarRing = buildContourRingFromLoop(
    neckPts,
    (isTracksuit ? 0.028 : 0.026) * prof.trimScale,
    12
  );
  const collarExtras = buildCollarExtras(collarStyle, isTracksuit, customerCategory);

  let leftSleeve: THREE.BufferGeometry | null = null;
  let rightSleeve: THREE.BufferGeometry | null = null;
  let leftCuff: THREE.BufferGeometry | null = null;
  let rightCuff: THREE.BufferGeometry | null = null;
  let armholeTrimLeft: THREE.BufferGeometry | null = null;
  let armholeTrimRight: THREE.BufferGeometry | null = null;

  if (isSleeveless) {
    const buildArmhole = (sign: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const thetaBase = sign * Math.PI * 0.5 + Math.cos(a) * 0.42;
        const vBase = 0.77 + Math.sin(a) * 0.21;
        pts.push(evalTorsoPoint(clamp(vBase, 0.54, 0.99), thetaBase, opts));
      }
      return buildContourRingFromLoop(pts, 0.02 * prof.trimScale, 10);
    };
    armholeTrimLeft = buildArmhole(-1);
    armholeTrimRight = buildArmhole(1);
  } else {
    const left = buildSculptedSleevePair("left", isLongSleeve, customerCategory);
    const right = buildSculptedSleevePair("right", isLongSleeve, customerCategory);
    leftSleeve = left.sleeve;
    leftCuff = left.cuff;
    rightSleeve = right.sleeve;
    rightCuff = right.cuff;
  }

  return {
    torsoShell,
    waistHem,
    collarRing,
    collarExtras,
    leftSleeve,
    rightSleeve,
    leftCuff,
    rightCuff,
    armholeTrimLeft,
    armholeTrimRight
  };
}

export function buildLowerGarmentGeometrySet(
  garmentType: "shorts" | "jammers" | "trousers",
  sportSlug?: string,
  customerCategory: CustomerCategoryId = "men"
): LowerBodyGeometrySet {
  const prof = getCategoryProportionProfile(customerCategory);
  const isTrousers = garmentType === "trousers";
  const isJammers = garmentType === "jammers";
  const isBoxing = sportSlug === "boxing";

  const baseLegLen = isTrousers ? 1.48 : isJammers ? 0.84 : customerCategory === "women" ? 0.52 : 0.62;
  const legLength = baseLegLen * prof.heightScale;
  const topY = (isTrousers ? 0.68 : 0.48) * prof.heightScale;
  const crotchY = topY - 0.36 * prof.heightScale;
  const bottomY = crotchY - legLength;

  const uSegs = 56;
  const vSegs = 32;

  const regionBuckets = [
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] },
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] }
  ];

  // Pelvis with anatomical category hip-to-waist taper
  const waistFactor = customerCategory === "women" ? 0.85 : customerCategory === "kids" ? 0.75 : 1.0;
  const hipFactor = customerCategory === "women" ? 1.04 : customerCategory === "kids" ? 0.76 : 1.0;

  const pelvisPos: THREE.Vector3[][] = [];
  for (let iv = 0; iv <= 12; iv++) {
    const t = iv / 12;
    const y = THREE.MathUtils.lerp(crotchY, topY, t);
    const baseW = (isJammers ? 0.43 : 0.47) * THREE.MathUtils.lerp(hipFactor, waistFactor, smoothstep(0.15, 1.0, t));
    const baseD = (isJammers ? 0.24 : 0.27) * THREE.MathUtils.lerp(hipFactor, waistFactor * 0.96, smoothstep(0.2, 1.0, t));
    const row: THREE.Vector3[] = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const th = (iu / uSegs - 0.5) * Math.PI * 2;
      const fold = isTrousers || garmentType === "shorts" ? Math.sin(th * 6) * 0.006 * (1 - t) : 0;
      const x = Math.sin(th) * baseW + fold;
      const z = Math.cos(th) * baseD + fold;
      row.push(new THREE.Vector3(x, y, z));
    }
    pelvisPos.push(row);
  }

  function addMeshGridToBuckets(grid: THREE.Vector3[][], sideTest: (u: number, p: THREE.Vector3) => boolean) {
    const rows = grid.length - 1;
    const cols = grid[0].length - 1;
    const nGrid: THREE.Vector3[][] = [];
    for (let r = 0; r <= rows; r++) {
      const nRow: THREE.Vector3[] = [];
      for (let c = 0; c <= cols; c++) {
        const rPrev = Math.max(0, r - 1), rNext = Math.min(rows, r + 1);
        const cPrev = (c - 1 + cols) % cols, cNext = (c + 1) % cols;
        const dU = new THREE.Vector3().subVectors(grid[r][cNext], grid[r][cPrev]);
        const dV = new THREE.Vector3().subVectors(grid[rNext][c], grid[rPrev][c]);
        const n = new THREE.Vector3().crossVectors(dU, dV).normalize();
        if (n.lengthSq() < 0.001) n.set(0, 0, 1);
        nRow.push(n);
      }
      nGrid.push(nRow);
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const pMid = grid[r][c];
        const bucketIdx = sideTest((c + 0.5) / cols, pMid) ? 1 : 0;
        const b = regionBuckets[bucketIdx];
        const tris: Array<[number, number]> = [
          [r, c], [r, c + 1], [r + 1, c + 1],
          [r, c], [r + 1, c + 1], [r + 1, c]
        ];
        for (const [rr, cc] of tris) {
          const p = grid[rr][cc];
          const n = nGrid[rr][cc];
          b.pos.push(p.x, p.y, p.z);
          b.norm.push(n.x, n.y, n.z);
          b.uv.push(cc / cols, rr / rows);
        }
      }
    }
  }

  addMeshGridToBuckets(pelvisPos, (u) => {
    const absT = Math.abs((u - 0.5) * Math.PI * 2);
    return Math.abs(absT - Math.PI * 0.5) < 0.24;
  });

  const legRadScale = customerCategory === "kids" ? 0.76 : customerCategory === "women" ? 0.94 : 1.0;

  const buildLegGrid = (sign: -1 | 1) => {
    const legCols = 32;
    const grid: THREE.Vector3[][] = [];
    for (let r = 0; r <= vSegs; r++) {
      const t = r / vSegs;
      const y = THREE.MathUtils.lerp(bottomY, crotchY + 0.04 * prof.heightScale, t);
      const cx =
        sign *
        (isTrousers ? 0.215 - (1 - t) * 0.015 : 0.235 - (1 - t) * 0.025) *
        hipFactor;
      const topR = (isJammers ? 0.22 : 0.245) * legRadScale;
      const botR =
        (isTrousers ? 0.138 : isJammers ? 0.155 : isBoxing ? 0.275 : 0.235) * legRadScale;
      const kneeShape = isTrousers ? Math.sin(t * Math.PI) * 0.016 * legRadScale : 0;
      const rad = THREE.MathUtils.lerp(botR, topR, t) + kneeShape;

      const row: THREE.Vector3[] = [];
      for (let c = 0; c <= legCols; c++) {
        const th = (c / legCols - 0.5) * Math.PI * 2;
        const x = cx + Math.sin(th) * rad;
        const z = Math.cos(th) * rad * 0.92;
        row.push(new THREE.Vector3(x, y, z));
      }
      grid.push(row);
    }

    addMeshGridToBuckets(grid, (u) => {
      const theta = (u - 0.5) * Math.PI * 2;
      const outerTarget = sign * Math.PI * 0.5;
      return Math.abs(theta - outerTarget) < 0.26;
    });
  };

  buildLegGrid(-1);
  buildLegGrid(1);

  const mergedPos: number[] = [];
  const mergedNorm: number[] = [];
  const mergedUv: number[] = [];
  const mainShell = new THREE.BufferGeometry();
  let offset = 0;
  regionBuckets.forEach((b, matIdx) => {
    const count = b.pos.length / 3;
    if (count > 0) {
      mergedPos.push(...b.pos);
      mergedNorm.push(...b.norm);
      mergedUv.push(...b.uv);
      mainShell.addGroup(offset, count, matIdx);
      offset += count;
    }
  });
  mainShell.setAttribute("position", new THREE.Float32BufferAttribute(mergedPos, 3));
  mainShell.setAttribute("normal", new THREE.Float32BufferAttribute(mergedNorm, 3));
  mainShell.setAttribute("uv", new THREE.Float32BufferAttribute(mergedUv, 2));
  mainShell.setAttribute("uv2", mainShell.attributes.uv);
  mainShell.computeBoundingBox();

  const wbHeight = (isBoxing ? 0.17 : 0.12) * prof.trimScale;
  const wbHalfW = (isJammers ? 0.435 : 0.46) * waistFactor;
  const wbHalfD = (isJammers ? 0.245 : 0.265) * waistFactor;
  const wbPts: THREE.Vector3[] = [];
  for (let i = 0; i < 40; i++) {
    const th = (i / 40) * Math.PI * 2;
    wbPts.push(new THREE.Vector3(Math.sin(th) * wbHalfW, topY + wbHeight * 0.42, Math.cos(th) * wbHalfD));
  }
  const waistband = buildContourRingFromLoop(wbPts, wbHeight * 0.5, 12);

  const wbTrimPts = wbPts.map((p) => new THREE.Vector3(p.x * 1.01, topY + 0.005, p.z * 1.01));
  const waistbandTrim = buildContourRingFromLoop(wbTrimPts, 0.018 * prof.trimScale, 8);

  const buildLegHem = (sign: -1 | 1) => {
    const botR =
      (isTrousers ? 0.14 : isJammers ? 0.158 : isBoxing ? 0.278 : 0.238) * legRadScale;
    const cx = sign * (isTrousers ? 0.2 : 0.215) * hipFactor;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 28; i++) {
      const th = (i / 28) * Math.PI * 2;
      pts.push(new THREE.Vector3(cx + Math.sin(th) * botR, bottomY, Math.cos(th) * botR * 0.93));
    }
    return buildContourRingFromLoop(pts, 0.02 * prof.trimScale, 10);
  };

  let thighCrestPatch: THREE.BufferGeometry | null = null;
  if (!isTrousers) {
    const patchCols = 14;
    const patchRows = 12;
    const pPos: number[] = [];
    const pUv: number[] = [];
    const pIdx: number[] = [];
    const cx = 0.225 * hipFactor;
    const rPatch = (isJammers ? 0.185 : 0.244) * legRadScale;
    const yStart = bottomY + legLength * 0.14;
    const yEnd = bottomY + legLength * 0.72;

    for (let r = 0; r <= patchRows; r++) {
      const v = r / patchRows;
      const y = THREE.MathUtils.lerp(yStart, yEnd, v);
      for (let c = 0; c <= patchCols; c++) {
        const u = c / patchCols;
        const th = (u - 0.5) * 1.05;
        pPos.push(cx + Math.sin(th) * rPatch, y, Math.cos(th) * rPatch * 0.94);
        pUv.push(u, v);
      }
    }
    for (let r = 0; r < patchRows; r++) {
      for (let c = 0; c < patchCols; c++) {
        const a = r * (patchCols + 1) + c;
        const b = a + patchCols + 1;
        const cc = b + 1;
        const d = a + 1;
        pIdx.push(a, d, cc, a, cc, b);
      }
    }
    thighCrestPatch = new THREE.BufferGeometry();
    thighCrestPatch.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
    thighCrestPatch.setAttribute("uv", new THREE.Float32BufferAttribute(pUv, 2));
    thighCrestPatch.setIndex(pIdx);
    thighCrestPatch.computeVertexNormals();
  }

  return {
    mainShell,
    waistband,
    waistbandTrim,
    hemLeft: buildLegHem(-1),
    hemRight: buildLegHem(1),
    thighCrestPatch
  };
}

export function buildPleatedSkirtGeometrySet(
  customerCategory: CustomerCategoryId = "women"
): SkirtGeometrySet {
  const isKids = customerCategory === "kids";
  const wS = isKids ? 0.76 : 1.0;
  const hS = isKids ? 0.78 : 1.0;

  const uSegs = 108;
  const vSegs = 24;
  const topY = 0.42 * hS;
  const botY = -0.46 * hS;

  const posGrid: THREE.Vector3[][] = [];
  for (let iv = 0; iv <= vSegs; iv++) {
    const t = iv / vSegs;
    const y = THREE.MathUtils.lerp(botY, topY, t);
    const flare = 1 - t;
    const baseRx = THREE.MathUtils.lerp(0.68, 0.41, t) * wS;
    const baseRz = THREE.MathUtils.lerp(0.52, 0.28, t) * wS;

    const row: THREE.Vector3[] = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const th = (iu / uSegs - 0.5) * Math.PI * 2;
      const pleat = Math.sin(th * 18) * 0.032 * wS * Math.pow(flare, 0.85);
      const x = Math.sin(th) * (baseRx + pleat);
      const z = Math.cos(th) * (baseRz + pleat * 0.85);
      row.push(new THREE.Vector3(x, y, z));
    }
    posGrid.push(row);
  }

  const pos: number[] = [];
  const uvs: number[] = [];
  const skirtShell = new THREE.BufferGeometry();

  for (let iv = 0; iv <= vSegs; iv++) {
    for (let iu = 0; iu <= uSegs; iu++) {
      const p = posGrid[iv][iu];
      pos.push(p.x, p.y, p.z);
      uvs.push(iu / uSegs, iv / vSegs);
    }
  }

  const sideIndices: number[] = [];
  const bodyIndices: number[] = [];

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const isSide =
        Math.abs(iu - Math.round(uSegs * 0.25)) <= 1 ||
        Math.abs(iu - Math.round(uSegs * 0.75)) <= 1;
      const a = iv * (uSegs + 1) + iu;
      const b = a + uSegs + 1;
      const c = b + 1;
      const d = a + 1;
      const target = isSide ? sideIndices : bodyIndices;
      target.push(a, d, c, a, c, b);
    }
  }

  const combinedIndices = [...bodyIndices, ...sideIndices];
  skirtShell.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  skirtShell.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  skirtShell.setAttribute("uv2", skirtShell.attributes.uv);
  skirtShell.setIndex(combinedIndices);
  skirtShell.addGroup(0, bodyIndices.length, 0);
  skirtShell.addGroup(bodyIndices.length, sideIndices.length, 1);
  skirtShell.computeVertexNormals();

  const wbPos: number[] = [];
  const wbUv: number[] = [];
  const wbIdx: number[] = [];
  const wbSegs = 64;
  for (let row = 0; row <= 4; row++) {
    const rt = row / 4;
    const wy = THREE.MathUtils.lerp(topY - 0.006, topY + 0.088 * hS, rt);
    const bulge = Math.sin(rt * Math.PI) * 0.008;
    for (let col = 0; col <= wbSegs; col++) {
      const th = (col / wbSegs - 0.5) * Math.PI * 2;
      wbPos.push(Math.sin(th) * (0.418 * wS + bulge), wy, Math.cos(th) * (0.288 * wS + bulge));
      wbUv.push(col / wbSegs, rt);
    }
  }
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < wbSegs; col++) {
      const a = row * (wbSegs + 1) + col;
      const b = a + wbSegs + 1;
      const c = b + 1;
      const d = a + 1;
      wbIdx.push(a, d, c, a, c, b);
    }
  }
  const waistband = new THREE.BufferGeometry();
  waistband.setAttribute("position", new THREE.Float32BufferAttribute(wbPos, 3));
  waistband.setAttribute("uv", new THREE.Float32BufferAttribute(wbUv, 2));
  waistband.setAttribute("uv2", waistband.attributes.uv);
  waistband.setIndex(wbIdx);
  waistband.computeVertexNormals();

  const hemPts = posGrid[0].slice(0, uSegs);
  const hemBand = buildContourRingFromLoop(hemPts, 0.011 * (isKids ? 0.85 : 1), 10);

  const linerLeft = new THREE.CylinderGeometry(0.18 * wS, 0.165 * wS, 0.34 * hS, 24);
  linerLeft.translate(-0.18 * wS, -0.34 * hS, 0);
  const linerRight = new THREE.CylinderGeometry(0.18 * wS, 0.165 * wS, 0.34 * hS, 24);
  linerRight.translate(0.18 * wS, -0.34 * hS, 0);
  const innerLiner = mergeGeometries([linerLeft, linerRight], false);

  return {
    skirtShell,
    waistband,
    hemBand,
    innerLiner
  };
}

export function buildSwimsuitGeometrySet(
  customerCategory: CustomerCategoryId = "women"
): SwimsuitGeometrySet {
  const isKids = customerCategory === "kids";
  const isMen = customerCategory === "men";
  const wS = isKids ? 0.76 : isMen ? 1.06 : 1.0;
  const hS = isKids ? 0.78 : isMen ? 1.04 : 1.0;
  const dS = isKids ? 0.78 : isMen ? 1.02 : 1.0;
  const trimS = isKids ? 0.82 : 1.0;

  const uSegs = 64;
  const vSegs = 40;

  function evalSwimPoint(v: number, theta: number): THREE.Vector3 {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const absSin = Math.abs(sinT);
    const frontness = clamp(cosT, 0, 1);
    const backness = clamp(-cosT, 0, 1);

    const waistPinch = Math.exp(-Math.pow((v - 0.5) / 0.2, 2)) * (isKids ? 0.03 : isMen ? 0.04 : 0.075);
    const bustFull =
      Math.exp(-Math.pow((v - 0.78) / 0.14, 2)) *
      frontness *
      (isKids ? 0.014 : isMen ? 0.028 : 0.045);
    const hipCurve =
      Math.exp(-Math.pow((v - 0.24) / 0.2, 2)) * (isKids ? 0.02 : isMen ? 0.022 : 0.055);

    const rx = (0.38 - waistPinch + hipCurve + 0.03 * smoothstep(0.6, 0.9, v)) * wS;
    const rz = (0.21 - waistPinch * 0.45 + hipCurve * 0.5 + bustFull) * dS;

    const yBottom = (-0.74 + 0.34 * Math.pow(absSin, 1.55)) * hS;
    const yTop =
      (0.56 - 0.13 * Math.pow(frontness, 1.6) - 0.26 * Math.pow(backness, 1.8)) * hS;

    const y = THREE.MathUtils.lerp(yBottom, yTop, v);
    const x = sinT * rx;
    const z = cosT * rz;

    return new THREE.Vector3(x, y, z);
  }

  const posGrid: THREE.Vector3[][] = [];
  const normGrid: THREE.Vector3[][] = [];
  const eps = 0.015;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const pRow: THREE.Vector3[] = [];
    const nRow: THREE.Vector3[] = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const th = (iu / uSegs - 0.5) * Math.PI * 2;
      const p = evalSwimPoint(v, th);
      const dU = new THREE.Vector3().subVectors(
        evalSwimPoint(v, th + eps),
        evalSwimPoint(v, th - eps)
      );
      const dV = new THREE.Vector3().subVectors(
        evalSwimPoint(clamp(v + eps, 0, 1), th),
        evalSwimPoint(clamp(v - eps, 0, 1), th)
      );
      const n = new THREE.Vector3().crossVectors(dU, dV).normalize();
      if (n.lengthSq() < 0.001) n.set(Math.sin(th), 0, Math.cos(th)).normalize();
      pRow.push(p);
      nRow.push(n);
    }
    posGrid.push(pRow);
    normGrid.push(nRow);
  }

  const buckets = [
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] },
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] },
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] }
  ];

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const thMid = ((iu + 0.5) / uSegs - 0.5) * Math.PI * 2;
      const absT = Math.abs(thMid);
      const region =
        Math.abs(absT - Math.PI * 0.5) < 0.2
          ? 2
          : absT <= Math.PI * 0.5
            ? 0
            : 1;
      const b = buckets[region];
      const tris: Array<[number, number]> = [
        [iv, iu], [iv, iu + 1], [iv + 1, iu + 1],
        [iv, iu], [iv + 1, iu + 1], [iv + 1, iu]
      ];
      for (const [r, c] of tris) {
        const p = posGrid[r][c];
        const n = normGrid[r][c];
        b.pos.push(p.x, p.y, p.z);
        b.norm.push(n.x, n.y, n.z);
        if (region === 0) {
          b.uv.push(
            clamp(0.5 + p.x / (0.78 * wS), 0.04, 0.96),
            clamp((p.y + 0.74 * hS) / (1.32 * hS), 0.04, 0.96)
          );
        } else if (region === 1) {
          b.uv.push(
            clamp(0.5 - p.x / (0.78 * wS), 0.04, 0.96),
            clamp((p.y + 0.74 * hS) / (1.32 * hS), 0.04, 0.96)
          );
        } else {
          b.uv.push(0.5, r / vSegs);
        }
      }
    }
  }

  const bodyShell = new THREE.BufferGeometry();
  const mPos: number[] = [];
  const mNorm: number[] = [];
  const mUv: number[] = [];
  let vOff = 0;
  buckets.forEach((b, idx) => {
    const count = b.pos.length / 3;
    if (count > 0) {
      mPos.push(...b.pos);
      mNorm.push(...b.norm);
      mUv.push(...b.uv);
      bodyShell.addGroup(vOff, count, idx);
      vOff += count;
    }
  });
  bodyShell.setAttribute("position", new THREE.Float32BufferAttribute(mPos, 3));
  bodyShell.setAttribute("normal", new THREE.Float32BufferAttribute(mNorm, 3));
  bodyShell.setAttribute("uv", new THREE.Float32BufferAttribute(mUv, 2));
  bodyShell.setAttribute("uv2", bodyShell.attributes.uv);

  const makeStrap = (sign: -1 | 1) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.25 * wS, 0.48 * hS, 0.14 * dS),
      new THREE.Vector3(sign * 0.29 * wS, 0.68 * hS, 0.06 * dS),
      new THREE.Vector3(sign * 0.26 * wS, 0.72 * hS, -0.05 * dS),
      new THREE.Vector3(sign * 0.12 * wS, 0.51 * hS, -0.17 * dS),
      new THREE.Vector3(sign * 0.03 * wS, 0.31 * hS, -0.2 * dS)
    ]);
    const g = new THREE.TubeGeometry(curve, 28, 0.036 * trimS, 12, false);
    g.scale(1.15, 1, 0.52);
    return g;
  };
  const straps = mergeGeometries([makeStrap(-1), makeStrap(1)], false);

  const makeLegTrim = (sign: -1 | 1) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const th = sign * (0.08 + t * (Math.PI - 0.16));
      pts.push(evalSwimPoint(0, th));
    }
    const c = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(c, 22, 0.015 * trimS, 8, false);
  };

  const neckPts: THREE.Vector3[] = [];
  for (let i = 0; i < 40; i++) {
    neckPts.push(evalSwimPoint(1, (i / 40) * Math.PI * 2));
  }
  const neckTrim = buildContourRingFromLoop(neckPts, 0.015 * trimS, 8);

  const capScale = isKids ? 0.84 : 1.0;
  const capProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 0.56;
    const r = Math.sin(a) * 0.255 * capScale;
    const y = Math.cos(a) * 0.235 * capScale;
    capProfile.push(new THREE.Vector2(r, y));
  }
  const swimCap = new THREE.LatheGeometry(capProfile, 36);
  swimCap.translate(0, 0.88 * hS, 0);
  swimCap.computeVertexNormals();

  const swimCapBandPts: THREE.Vector3[] = [];
  for (let i = 0; i < 36; i++) {
    const th = (i / 36) * Math.PI * 2;
    swimCapBandPts.push(
      new THREE.Vector3(Math.sin(th) * 0.252 * capScale, 0.84 * hS, Math.cos(th) * 0.252 * capScale)
    );
  }
  const swimCapBand = buildContourRingFromLoop(swimCapBandPts, 0.014 * trimS, 10);

  return {
    bodyShell,
    straps,
    legTrimLeft: makeLegTrim(-1),
    legTrimRight: makeLegTrim(1),
    neckTrim,
    swimCap,
    swimCapBand
  };
}

export function buildDressGeometrySet(
  customerCategory: CustomerCategoryId = "women"
): DressGeometrySet {
  const isKids = customerCategory === "kids";
  const wS = isKids ? 0.77 : 1.0;
  const hS = isKids ? 0.78 : 1.0;
  const dS = isKids ? 0.8 : 1.0;
  const trimS = isKids ? 0.84 : 1.0;

  const uSegs = 84;
  const vSegs = 44;
  const yBot = -0.92 * hS;
  const yTop = 0.72 * hS;

  function evalDressPoint(v: number, theta: number): THREE.Vector3 {
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const absSin = Math.abs(sinT);
    const frontness = clamp(cosT, 0, 1);
    const backness = clamp(-cosT, 0, 1);

    const waistMask = Math.exp(-Math.pow((v - 0.44) / 0.14, 2)) * (isKids ? 0.025 : 0.055);
    const skirtFlare = smoothstep(0.44, 0.0, v);
    const bustLift =
      Math.exp(-Math.pow((v - 0.75) / 0.14, 2)) * frontness * (isKids ? 0.014 : 0.042);
    const upperShoulderTaper = 1 - smoothstep(0.84, 1.0, v) * 0.48;

    const baseRx =
      (0.39 - waistMask + 0.055 * smoothstep(0.48, 0.82, v) + 0.29 * skirtFlare) *
      upperShoulderTaper *
      wS;
    const baseRz =
      (0.215 - waistMask * 0.5 + bustLift + 0.21 * skirtFlare) *
      (1 - smoothstep(0.88, 1.0, v) * 0.25) *
      dS;

    const pleat = Math.sin(theta * 14) * 0.022 * wS * Math.pow(skirtFlare, 0.9);
    let x = sinT * (baseRx + pleat);
    let z = cosT * (baseRz + pleat * 0.85);

    if (v > 0.6) {
      const scoop = smoothstep(0.6, 1.0, v) * Math.pow(absSin, 2.2);
      x *= 1 - 0.24 * scoop;
    }

    const neckDipFront = 0.18 * hS * Math.pow(frontness, 1.8);
    const neckDipBack = 0.12 * hS * Math.pow(backness, 1.8);
    const yArchTop = yTop - 0.09 * hS * Math.pow(absSin, 1.5) - neckDipFront - neckDipBack;
    const y = THREE.MathUtils.lerp(yBot, yArchTop, v);

    return new THREE.Vector3(x, y, z);
  }

  const posGrid: THREE.Vector3[][] = [];
  const normGrid: THREE.Vector3[][] = [];
  const eps = 0.014;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const pRow: THREE.Vector3[] = [];
    const nRow: THREE.Vector3[] = [];
    for (let iu = 0; iu <= uSegs; iu++) {
      const th = (iu / uSegs - 0.5) * Math.PI * 2;
      const p = evalDressPoint(v, th);
      const dU = new THREE.Vector3().subVectors(
        evalDressPoint(v, th + eps),
        evalDressPoint(v, th - eps)
      );
      const dV = new THREE.Vector3().subVectors(
        evalDressPoint(clamp(v + eps, 0, 1), th),
        evalDressPoint(clamp(v - eps, 0, 1), th)
      );
      const n = new THREE.Vector3().crossVectors(dU, dV).normalize();
      if (n.lengthSq() < 0.001) n.set(Math.sin(th), 0, Math.cos(th)).normalize();
      pRow.push(p);
      nRow.push(n);
    }
    posGrid.push(pRow);
    normGrid.push(nRow);
  }

  const buckets = [
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] },
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] },
    { pos: [] as number[], norm: [] as number[], uv: [] as number[] }
  ];

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const thMid = ((iu + 0.5) / uSegs - 0.5) * Math.PI * 2;
      const absT = Math.abs(thMid);
      const region =
        Math.abs(absT - Math.PI * 0.5) < 0.16
          ? 2
          : absT <= Math.PI * 0.5
            ? 0
            : 1;
      const b = buckets[region];
      const tris: Array<[number, number]> = [
        [iv, iu], [iv, iu + 1], [iv + 1, iu + 1],
        [iv, iu], [iv + 1, iu + 1], [iv + 1, iu]
      ];
      for (const [r, c] of tris) {
        const p = posGrid[r][c];
        const n = normGrid[r][c];
        b.pos.push(p.x, p.y, p.z);
        b.norm.push(n.x, n.y, n.z);
        if (region === 0) {
          b.uv.push(
            clamp(0.5 + p.x / (0.92 * wS), 0.04, 0.96),
            clamp((p.y + 0.92 * hS) / (1.64 * hS), 0.04, 0.96)
          );
        } else if (region === 1) {
          b.uv.push(
            clamp(0.5 - p.x / (0.92 * wS), 0.04, 0.96),
            clamp((p.y + 0.92 * hS) / (1.64 * hS), 0.04, 0.96)
          );
        } else {
          b.uv.push(0.5, r / vSegs);
        }
      }
    }
  }

  const dressShell = new THREE.BufferGeometry();
  const mPos: number[] = [];
  const mNorm: number[] = [];
  const mUv: number[] = [];
  let vOff = 0;
  buckets.forEach((b, idx) => {
    const count = b.pos.length / 3;
    if (count > 0) {
      mPos.push(...b.pos);
      mNorm.push(...b.norm);
      mUv.push(...b.uv);
      dressShell.addGroup(vOff, count, idx);
      vOff += count;
    }
  });
  dressShell.setAttribute("position", new THREE.Float32BufferAttribute(mPos, 3));
  dressShell.setAttribute("normal", new THREE.Float32BufferAttribute(mNorm, 3));
  dressShell.setAttribute("uv", new THREE.Float32BufferAttribute(mUv, 2));
  dressShell.setAttribute("uv2", dressShell.attributes.uv);

  const waistPts: THREE.Vector3[] = [];
  const neckPts: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    const th = (i / 48) * Math.PI * 2;
    waistPts.push(evalDressPoint(0.44, th));
    neckPts.push(evalDressPoint(1.0, th));
  }
  const waistBelt = buildContourRingFromLoop(waistPts, 0.022 * trimS, 10);
  const neckTrim = buildContourRingFromLoop(neckPts, 0.018 * trimS, 10);
  const hemBand = buildContourRingFromLoop(posGrid[0].slice(0, uSegs), 0.014 * trimS, 10);

  const makeArmhole = (sign: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const thBase = sign * Math.PI * 0.5 + Math.cos(a) * 0.36;
      const vBase = clamp(0.79 + Math.sin(a) * 0.17, 0.62, 0.99);
      pts.push(evalDressPoint(vBase, thBase));
    }
    return buildContourRingFromLoop(pts, 0.016 * trimS, 8);
  };

  return {
    dressShell,
    waistBelt,
    neckTrim,
    armholeLeft: makeArmhole(-1),
    armholeRight: makeArmhole(1),
    hemBand
  };
}

/**
 * Pure inspection helper used in automated Node tests to validate silhouette & Men/Women/Kids distinction.
 */
export function inspectGarmentGeometrySignature(
  archetype: GarmentArchetype,
  sleeveStyle: SleeveStyle = "half",
  collarStyle: CollarStyle = "round",
  customerCategory: CustomerCategoryId = "men"
): GeometrySignature {
  let parts: THREE.BufferGeometry[] = [];
  if (archetype === "swimsuit") {
    const s = buildSwimsuitGeometrySet(customerCategory);
    parts = [s.bodyShell, s.straps, s.legTrimLeft, s.legTrimRight, s.neckTrim, s.swimCap, s.swimCapBand];
  } else if (archetype === "dress") {
    const s = buildDressGeometrySet(customerCategory);
    parts = [s.dressShell, s.waistBelt, s.neckTrim, s.armholeLeft, s.armholeRight, s.hemBand];
  } else if (archetype === "skirt") {
    const s = buildPleatedSkirtGeometrySet(customerCategory);
    parts = [s.skirtShell, s.waistband, s.hemBand, s.innerLiner];
  } else if (archetype === "shorts" || archetype === "jammers" || archetype === "trousers") {
    const s = buildLowerGarmentGeometrySet(archetype, undefined, customerCategory);
    parts = [s.mainShell, s.waistband, s.waistbandTrim, s.hemLeft, s.hemRight];
    if (s.thighCrestPatch) parts.push(s.thighCrestPatch);
  } else {
    const s = buildUpperGarmentGeometrySet(archetype, sleeveStyle, collarStyle, customerCategory);
    parts = [s.torsoShell, s.waistHem, s.collarRing];
    if (s.collarExtras) parts.push(s.collarExtras);
    if (s.leftSleeve) parts.push(s.leftSleeve);
    if (s.rightSleeve) parts.push(s.rightSleeve);
    if (s.leftCuff) parts.push(s.leftCuff);
    if (s.rightCuff) parts.push(s.rightCuff);
    if (s.armholeTrimLeft) parts.push(s.armholeTrimLeft);
    if (s.armholeTrimRight) parts.push(s.armholeTrimRight);
  }

  const unionBox = new THREE.Box3();
  let totalVertices = 0;
  let hasNormals = true;
  let hasUVs = true;

  for (const g of parts) {
    g.computeBoundingBox();
    if (g.boundingBox) unionBox.union(g.boundingBox);
    const posAttr = g.attributes.position;
    if (posAttr) totalVertices += posAttr.count;
    if (!g.attributes.normal) hasNormals = false;
    if (!g.attributes.uv) hasUVs = false;
    g.dispose();
  }

  const size = new THREE.Vector3();
  unionBox.getSize(size);

  return {
    archetype,
    customerCategory,
    partCount: parts.length,
    vertexCount: totalVertices,
    boundingBoxSize: [
      Number(size.x.toFixed(3)),
      Number(size.y.toFixed(3)),
      Number(size.z.toFixed(3))
    ],
    hasNormals,
    hasUVs
  };
}
