import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { inspectGarmentGeometrySignature } from "../engine/ModelLoader/parametricGarments";
import { FABRIC_PROFILES } from "../engine/MaterialManager/MaterialManager";
import { PATTERN_LIBRARY } from "../engine/UVTextureManager/UVTextureManager";
import { GARMENT_ASSET_MANIFEST } from "../assets/manifest";
import {
  generateSportAssetValidationReport,
  sanitizeSvgMarkup,
  validateUploadedArtwork
} from "../engine/ModelValidator";
import {
  applyPanelColour,
  buildDesignExportSpec,
  calculateDesignPricing,
  createInitialDesign,
  findDuplicateRosterNumber,
  reorderLogoLayer,
  useCustomizerStore
} from "../store/customizerStore";
import { applyAIDesignPatch, hasAIDesignChanges } from "../utils/aiDesignMerge";

import { archeryConfig } from "../../Sports/Archery/data/archeryConfig";
import { athleticsConfig } from "../../Sports/Athletics/data/athleticsConfig";
import { badmintonConfig } from "../../Sports/Badminton/data/badmintonConfig";
import { basketballConfig } from "../../Sports/Basketball/data/basketballConfig";
import { boxingConfig } from "../../Sports/Boxing/data/boxingConfig";
import { chessConfig } from "../../Sports/Chess/data/chessConfig";
import { cricketConfig } from "../../Sports/Cricket/data/cricketConfig";
import { footballConfig } from "../../Sports/Football/data/footballConfig";
import { handballConfig } from "../../Sports/Handball/data/handballConfig";
import { hockeyConfig } from "../../Sports/Hockey/data/hockeyConfig";
import { kabaddiConfig } from "../../Sports/Kabaddi/data/kabaddiConfig";
import { khoKhoConfig } from "../../Sports/KhoKho/data/khoKhoConfig";
import { swimmingConfig } from "../../Sports/Swimming/data/swimmingConfig";
import { tennisConfig } from "../../Sports/Tennis/data/tennisConfig";
import { volleyballConfig } from "../../Sports/Volleyball/data/volleyballConfig";
import type { GarmentArchetype, LogoLayer } from "../types/garment.types";

const ALL_SPORT_CONFIGS = [
  cricketConfig,
  kabaddiConfig,
  khoKhoConfig,
  badmintonConfig,
  footballConfig,
  archeryConfig,
  boxingConfig,
  athleticsConfig,
  hockeyConfig,
  volleyballConfig,
  chessConfig,
  swimmingConfig,
  basketballConfig,
  handballConfig,
  tennisConfig
];

test("Parametric 3D geometries generate smooth anatomical meshes with distinct silhouettes", () => {
  const archetypes: GarmentArchetype[] = [
    "jersey",
    "singlet",
    "polo",
    "tracksuit",
    "shorts",
    "trousers",
    "skirt",
    "dress",
    "swimsuit",
    "jammers"
  ];

  const signatures: Record<string, ReturnType<typeof inspectGarmentGeometrySignature>> = {};
  for (const archetype of archetypes) {
    const sig = inspectGarmentGeometrySignature(
      archetype,
      archetype === "singlet" ? "sleeveless" : archetype === "tracksuit" ? "full" : "half",
      archetype === "polo" ? "polo" : archetype === "tracksuit" ? "zip" : "round"
    );
    signatures[archetype] = sig;
    assert.equal(sig.hasNormals, true, `${archetype} must compute vertex normals`);
    assert.equal(sig.hasUVs, true, `${archetype} must include UV coordinates`);
    assert.ok(sig.vertexCount > 500, `${archetype} must be high-resolution (>500 vertices), got ${sig.vertexCount}`);
    assert.ok(sig.boundingBoxSize[0] > 0.4, `${archetype} width should be non-zero`);
    assert.ok(sig.boundingBoxSize[1] > 0.6, `${archetype} height should be non-zero`);
    assert.ok(sig.boundingBoxSize[2] > 0.25, `${archetype} depth should be non-zero`);
  }

  // Distinctiveness checks: sleeveless singlet & one-piece swimsuit must be narrower in X than sleeved jersey
  assert.ok(
    signatures.swimsuit.boundingBoxSize[0] < signatures.jersey.boundingBoxSize[0] - 0.5,
    "Swimsuit must be narrower than sleeved jersey (no T-shirt fallback)"
  );
  assert.ok(
    signatures.singlet.boundingBoxSize[0] < signatures.jersey.boundingBoxSize[0] - 0.35,
    "Singlet must be narrower than sleeved jersey"
  );
  // Trousers taller than shorts & jammers
  assert.ok(
    signatures.trousers.boundingBoxSize[1] > signatures.shorts.boundingBoxSize[1] + 0.5,
    "Trousers must be taller than shorts"
  );
  // Pleated skirt wider at flared hem than waisted jammers
  assert.ok(
    signatures.skirt.boundingBoxSize[0] > signatures.jammers.boundingBoxSize[0],
    "Pleated skirt flare should exceed swim jammers width"
  );
});

test("15-Sport Zod asset manifest matches all 15 sport catalogs 1-to-1 and reports honest GLB status", () => {
  const report = generateSportAssetValidationReport(ALL_SPORT_CONFIGS);

  assert.equal(report.totalSports, 15);
  assert.equal(report.passedSports, 15, `Expected 15/15 sports passing; failures: ${JSON.stringify(report.entries.filter((e) => !e.passed))}`);
  assert.equal(report.verifiedGlbAssets, 0, "No .glb binaries are bundled yet; count must be reported honestly as 0");
  assert.ok(report.parametricPrototypes >= 45, "All sport garments should be documented parametric prototypes");

  for (const entry of report.entries) {
    assert.equal(entry.passed, true, `${entry.sportName} failed validation: ${entry.issues.join("; ")}`);
    assert.equal(entry.issues.length, 0);
  }
});

test("SVG sanitizer strips dangerous scripts/events/foreignObject while preserving valid SVG", () => {
  const unsafeSvg = `<svg viewBox="0 0 100 100" onload="alert(1)"><script>fetch('http://evil')</script><foreignObject><div>x</div></foreignObject><circle cx="50" cy="50" r="40" onclick="hack()" fill="#FF671F"/></svg>`;
  const res = sanitizeSvgMarkup(unsafeSvg);

  assert.equal(res.valid, true);
  assert.ok(res.sanitized);
  assert.ok(!res.sanitized!.includes("<script"));
  assert.ok(!res.sanitized!.includes("onload"));
  assert.ok(!res.sanitized!.includes("onclick"));
  assert.ok(!res.sanitized!.includes("foreignObject"));
  assert.ok(res.sanitized!.includes("<circle"));
  assert.ok(res.dataUrl?.startsWith("data:image/svg+xml;charset=utf-8,"));

  const rejectedInvalidMime = validateUploadedArtwork({ name: "bad.exe", type: "application/x-msdownload", size: 500 });
  assert.equal(rejectedInvalidMime.valid, false);

  const rejectedTooLarge = validateUploadedArtwork({ name: "huge.png", type: "image/png", size: 4 * 1024 * 1024 });
  assert.equal(rejectedTooLarge.valid, false);

  const acceptedPng = validateUploadedArtwork({ name: "crest.png", type: "image/png", size: 120000 });
  assert.equal(acceptedPng.valid, true);
});

test("Panel colour isolation mutates only targeted garment region", () => {
  const initial = createInitialDesign(cricketConfig);
  const afterLeft = applyPanelColour(initial.colours, "leftSleeve", "#FF671F");

  assert.equal(afterLeft.leftSleeve, "#FF671F");
  assert.equal(afterLeft.rightSleeve, initial.colours.rightSleeve, "Right sleeve must remain isolated from left sleeve");
  assert.equal(afterLeft.body, initial.colours.body, "Front body must remain isolated from left sleeve");
  assert.equal(afterLeft.back, initial.colours.back, "Back body must remain isolated");
});

test("Logo layer reordering, pricing breakdown, and JSON export spec work deterministically", () => {
  const logos: LogoLayer[] = [
    {
      id: "l1",
      name: "crest.png",
      slotLabel: "Left Chest",
      placement: "front",
      x: 34,
      y: 28,
      scale: 0.7,
      rotation: 0,
      dataUrl: "data:image/png;base64,AAA"
    },
    {
      id: "l2",
      name: "sponsor.png",
      slotLabel: "Center Chest",
      placement: "front",
      x: 50,
      y: 44,
      scale: 0.9,
      rotation: 0,
      dataUrl: "data:image/png;base64,BBB"
    }
  ];

  const reorderedUp = reorderLogoLayer(logos, "l1", "up");
  assert.deepEqual(
    reorderedUp.map((l) => l.id),
    ["l2", "l1"]
  );

  const baseDesign = createInitialDesign(cricketConfig);
  baseDesign.text.playerName = "SHARMA";
  baseDesign.text.playerNumber = "45";
  baseDesign.quantity = 2;

  const pricing = calculateDesignPricing(baseDesign);
  assert.equal(pricing.nameCharge, 100);
  assert.equal(pricing.numberCharge, 50);
  assert.equal(pricing.effectiveQuantity, 2);
  assert.equal(pricing.unitPrice, baseDesign.basePrice + 150);
  assert.equal(pricing.estimatedTotal, (baseDesign.basePrice + 150) * 2);

  baseDesign.logos = reorderedUp;
  const spec = buildDesignExportSpec(baseDesign);
  assert.equal(spec.schemaVersion, "2.0.0");
  assert.equal(spec.logos.length, 2);
  assert.equal(spec.logos[0].hasEmbeddedArtwork, true);
  assert.equal("dataUrl" in spec.logos[0], false, "Raw dataUrl blobs must be stripped from JSON spec export");
});

test("Zustand customizer store handles init, isolated colouring, undo/redo, and logo duplication", () => {
  const initial = createInitialDesign(swimmingConfig);
  useCustomizerStore.getState().initDesign(initial);

  const initialRightSleeve = useCustomizerStore.getState().design!.colours.rightSleeve;
  useCustomizerStore.getState().setColourZone("leftSleeve", "#046A38");

  assert.equal(useCustomizerStore.getState().design!.colours.leftSleeve, "#046A38");
  assert.equal(useCustomizerStore.getState().design!.colours.rightSleeve, initialRightSleeve);

  useCustomizerStore.getState().undo();
  assert.equal(useCustomizerStore.getState().design!.colours.leftSleeve, initial.colours.leftSleeve);

  useCustomizerStore.getState().redo();
  assert.equal(useCustomizerStore.getState().design!.colours.leftSleeve, "#046A38");

  useCustomizerStore.getState().addLogo({
    id: "crest-1",
    name: "team.png",
    slotLabel: "Left Chest",
    placement: "front",
    x: 34,
    y: 28,
    scale: 0.7,
    rotation: 0,
    dataUrl: "data:image/png;base64,CCC"
  });
  useCustomizerStore.getState().duplicateLogo("crest-1");
  assert.equal(useCustomizerStore.getState().design!.logos.length, 2);
});

test("Fabric profiles and pattern library include microfiber, cotton, and honeycomb", () => {
  assert.ok(FABRIC_PROFILES.microfiber, "FABRIC_PROFILES must include microfiber");
  assert.ok(FABRIC_PROFILES.cotton, "FABRIC_PROFILES must include cotton");
  assert.equal(Object.keys(FABRIC_PROFILES).length >= 11, true);

  const patternIds = PATTERN_LIBRARY.map((p) => p.id);
  assert.ok(patternIds.includes("honeycomb"), "PATTERN_LIBRARY must include honeycomb");
  assert.ok(patternIds.includes("tricolour"), "PATTERN_LIBRARY must include tricolour");
  assert.ok(patternIds.length >= 17);
});

test("Team roster enforces unique jersey numbers, Captain toggle, and smart duplication", () => {
  const initial = createInitialDesign(cricketConfig);
  useCustomizerStore.getState().initDesign(initial);

  useCustomizerStore.getState().addRosterPlayer({
    id: "p1",
    name: "GILL",
    number: "77",
    size: "M",
    isCaptain: false
  });
  useCustomizerStore.getState().addRosterPlayer({
    id: "p2",
    name: "JADEJA",
    number: "8",
    size: "L",
    isCaptain: false
  });

  const currentRoster = useCustomizerStore.getState().design!.teamRoster || [];
  assert.ok(findDuplicateRosterNumber(currentRoster, "77"));
  assert.equal(findDuplicateRosterNumber(currentRoster, "77", "p1"), null);
  assert.equal(findDuplicateRosterNumber(currentRoster, ""), null);

  useCustomizerStore.getState().toggleCaptainRosterPlayer("p1");
  assert.equal(useCustomizerStore.getState().design!.teamRoster![0].isCaptain, true);

  useCustomizerStore.getState().duplicateRosterPlayer("p1");
  const updatedRoster = useCustomizerStore.getState().design!.teamRoster!;
  assert.equal(updatedRoster.length, 3);
  assert.equal(updatedRoster[2].number, "78");
  assert.equal(updatedRoster[2].isCaptain, false);
});

test("All 15 sport configs, manifest, and serverCatalog.json stay synced at 86 products", () => {
  const catalogProducts = ALL_SPORT_CONFIGS.flatMap((s) => s.products);
  const manifestGarments = Object.values(GARMENT_ASSET_MANIFEST).flatMap((m) => m.garments);
  const serverCatalog = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), "src/data/serverCatalog.json"), "utf8")
  );

  assert.equal(ALL_SPORT_CONFIGS.length, 15);
  assert.equal(catalogProducts.length, 86);
  assert.equal(manifestGarments.length, 86);
  assert.equal(serverCatalog.length, 86);

  const serverIds = new Set(serverCatalog.map((item: { id: string }) => item.id));
  for (const prod of catalogProducts) {
    assert.ok(serverIds.has(prod.id), `serverCatalog.json missing product ${prod.id}`);
  }
});

test("AI Design patch merge updates only requested properties and repositions existing uploaded logos without overwriting unrelated fields", () => {
  const base = createInitialDesign(cricketConfig);
  base.logos = [
    {
      id: "crest-ai",
      name: "crest.png",
      slotLabel: "Left Chest",
      placement: "front",
      x: 34,
      y: 28,
      scale: 0.7,
      rotation: 0,
      dataUrl: "data:image/png;base64,AAA"
    }
  ];
  base.text.playerName = "DHONI";
  base.text.playerNumber = "7";

  assert.equal(hasAIDesignChanges({}), false);
  const patch = {
    colours: { body: "#1D4ED8", secondary: "#FF671F" },
    patternId: "diagonal" as const,
    logoUpdate: { index: 0, placement: "front" as const, x: 50, y: 36, scale: 0.9 }
  };
  assert.equal(hasAIDesignChanges(patch), true);

  const merged = applyAIDesignPatch(base, patch);
  assert.equal(merged.colours.body, "#1D4ED8");
  assert.equal(merged.colours.secondary, "#FF671F");
  assert.equal(merged.colours.trim, base.colours.trim);
  assert.equal(merged.patternId, "diagonal");
  assert.equal(merged.text.playerName, "DHONI");
  assert.equal(merged.text.playerNumber, "7");
  assert.equal(merged.logos[0].x, 50);
  assert.equal(merged.logos[0].y, 36);
  assert.equal(merged.logos[0].scale, 0.9);
  assert.equal(merged.logos[0].dataUrl, "data:image/png;base64,AAA");
});


