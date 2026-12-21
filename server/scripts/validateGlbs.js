/**
 * CLI GLB Model Validator for Sportify 3D Customization Studio.
 * Validates header, UV coordinates (TEXCOORD_0), mesh/material names,
 * Draco compression, embedded image count, and file-size budgets.
 */
const fs = require("fs");
const path = require("path");

const MODELS_DIR = path.join(__dirname, "..", "..", "client", "public", "models");
const MAX_WARN_BYTES = 2 * 1024 * 1024; // 2 MB warning threshold

function validateGlb(filePath) {
  const buf = fs.readFileSync(filePath);
  const rel = path.relative(MODELS_DIR, filePath).replace(/\\/g, "/");
  const issues = [];

  if (buf.length < 20) {
    return { file: rel, sizeKb: buf.length / 1024, ok: false, issues: ["File too small to be a valid GLB."] };
  }
  const magic = buf.toString("ascii", 0, 4);
  const version = buf.readUInt32LE(4);
  if (magic !== "glTF" || version !== 2) {
    return { file: rel, sizeKb: buf.length / 1024, ok: false, issues: [`Invalid GLB header (${magic} v${version}).`] };
  }

  const chunkLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString("utf8", 20, 20 + chunkLen));
  const meshes = gltf.meshes || [];
  const materials = (gltf.materials || []).map((m, i) => m.name || `mat_${i}`);
  const extensions = gltf.extensionsUsed || [];
  const images = gltf.images || [];

  let missingUvCount = 0;
  for (const mesh of meshes) {
    for (const prim of mesh.primitives || []) {
      if (!prim.attributes || !prim.attributes.TEXCOORD_0) missingUvCount++;
    }
  }

  if (missingUvCount > 0) issues.push(`Missing TEXCOORD_0 UVs on ${missingUvCount} primitive(s).`);
  if (buf.length > MAX_WARN_BYTES) issues.push(`Large file (${(buf.length / 1024 / 1024).toFixed(2)} MB > 2.0 MB target; consider Draco compression).`);
  if (images.length > 0) issues.push(`Contains ${images.length} embedded image(s); verify sizes <= 1024px.`);

  return {
    file: rel,
    sizeKb: Number((buf.length / 1024).toFixed(1)),
    meshes: meshes.length,
    materials: materials.length,
    draco: extensions.includes("KHR_draco_mesh_compression"),
    ok: missingUvCount === 0,
    issues
  };
}

function main() {
  if (!fs.existsSync(MODELS_DIR)) {
    console.error("Models directory not found:", MODELS_DIR);
    process.exit(1);
  }
  const files = fs.readdirSync(MODELS_DIR).filter((f) => f.toLowerCase().endsWith(".glb")).sort();
  let failed = 0;
  let totalBytes = 0;

  console.log(`Validating ${files.length} GLB model(s) in client/public/models...\n`);
  for (const f of files) {
    const full = path.join(MODELS_DIR, f);
    totalBytes += fs.statSync(full).size;
    const res = validateGlb(full);
    if (!res.ok) failed++;
    const status = res.ok ? (res.issues.length ? "WARN" : "PASS") : "FAIL";
    console.log(`[${status}] ${res.file} (${res.sizeKb} KB, ${res.meshes} meshes, ${res.materials} mats, draco:${res.draco})`);
    for (const msg of res.issues) console.log(`       - ${msg}`);
  }

  console.log(`\nSummary: ${files.length - failed}/${files.length} passed UV/header checks. Total: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
  if (failed > 0) process.exit(1);
}

main();
