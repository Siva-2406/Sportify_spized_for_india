# 3D Garment Model Specification — DISEK – Spized for India

This specification defines the exact requirements for GLB models loaded by the DISEK 3D Customization Studio (`client/src/features/Customizer/`).

## 1. Current Verified GLB Inventory (21 files, 16.21 MB total)

All 21 files reside in `client/public/models/`, pass glTF 2.0 header validation, contain `TEXCOORD_0` UVs, and embed zero raster textures (`imgs: 0` — procedural canvas textures are painted at runtime).

| File | Size (KB) | Meshes | Key Material Zones | Current Status |
| --- | ---: | ---: | --- | --- |
| `base_round_half.glb` | 726.0 | 7 | `front`, `back`, `side_panels`, `shoulders`, `waistHem`, `collarRing`, `leftSleeve`, `rightSleeve`, `leftCuff`, `rightCuff` | `prototype` |
| `base_vneck_half.glb` | 726.0 | 7 | Same 10 zones | `prototype` |
| `base_vneck_full.glb` | 750.7 | 7 | Same 10 zones | `prototype` |
| `base_sleeveless.glb` | 660.1 | 5 | `front`, `back`, `side_panels`, `shoulders`, `waistHem`, `collarRing`, `armholeTrimLeft`, `armholeTrimRight` | `prototype` |
| `base_tracksuit.glb` | 817.7 | 8 | 11 zones (+ `collarExtras`) | `prototype` |
| `base_shorts.glb` | 684.4 | 6 | `body`, `side_panels`, `waistband`, `waistbandTrim`, `hemLeft`, `hemRight`, `thighCrestPatch` | `prototype` |
| `base_jammers.glb` | 684.4 | 6 | Same 7 zones | `prototype` |
| `base_trousers.glb` | 675.2 | 5 | `body`, `side_panels`, `waistband`, `waistbandTrim`, `hemLeft`, `hemRight` | `prototype` |
| `base_skirt.glb` | 244.4 | 4 | `body`, `side_panels`, `waistband`, `hemBand`, `innerLiner` | `prototype` |
| `base_dress.glb` | 948.2 | 6 | `front`, `back`, `side_panels`, `waistBelt`, `neckTrim`, `armholeLeft`, `armholeRight`, `hemBand` | `prototype` |
| `base_swimsuit.glb` | 655.1 | 7 | `front`, `back`, `side_panels`, `straps`, `legTrimLeft`, `legTrimRight`, `neckTrim`, `swimCap`, `swimCapBand` | `prototype` |
| `t-shirt_polo_lengan_pendek.glb` | 1561.5 | 17 | `Front_FRONT_2234`, `Back_FRONT_2239`, `Collar_FRONT_2229`, `Upper_Left/Right`, `Lower_Left/Right`, `Button_FRONT_2249`, `PT_FABRIC_FRONT_2281`, `Material115145`, `Pocket_FRONT_2244` | `ready` (CC BY 4.0) |
| `polo_full_sleeve.glb` | 1273.1 | 17 | Same 11 zones | `prototype` |
| `polo_full_sleeve_refined.glb` | 1273.2 | 17 | Same 11 zones | `ready` |
| `jersey_polo_sleeveless.glb` | 2093.8 | 13 | 7 zones (+ armhole meshes) | `prototype` |
| `jersey_customizable.glb` | 661.4 | 1 | `front`, `back`, `leftSleeve`, `rightSleeve`, `collarRing`, `neckStrip` | `prototype` |
| `jersey_vneck_half.glb` | 661.4 | 1 | Same 6 zones | `prototype` |
| `jersey_round_neck_sleeveless.glb` | 567.4 | 3 | Same 6 zones (+ armhole meshes) | `prototype` |
| `jersey_vneck_sleeveless.glb` | 567.4 | 3 | Same 6 zones (+ armhole meshes) | `prototype` |
| `jersey_premium_full.glb` | 182.5 | 1 | `front`, `back`, `leftSleeve`, `rightSleeve`, `collarRing`, `leftCuff`, `rightCuff` | `ready` (CC BY 4.0) |
| `jersey_vneck_full.glb` | 182.5 | 1 | Same 7 zones | `prototype` |

## 2. Minimal GLB List to Supply for Missing/Dedicated Silhouettes

All **15 current sports** (`archery`, `athletics`, `badminton`, `basketball`, `boxing`, `chess`, `cricket`, `football`, `handball`, `hockey`, `kabaddi`, `kho-kho`, `swimming`, `tennis`, `volleyball`) already map to the archetypes above. To upgrade to dedicated production-quality silhouettes (or cover additional sports like Cycling, Rugby, Running, Table Tennis), supply:

1. `cycling_jersey.glb` (optional — tight aero cut, back pockets, zip collar)
2. `rugby_jersey.glb` (optional — reinforced collar & raglan sleeve)
3. `hoodie.glb` (optional — team travel hoodie)
4. `cricket_jersey_pro.glb` (recommended — dedicated pro cricket match jersey with collar/placket meshes)

## 3. Artist Requirements (glTF 2.0 / GLB)

- **Format:** Binary glTF 2.0 (`.glb`), single file per garment.
- **Coordinate System:** Y-up, facing `+Z`, centered at origin, normalized scale (~2.0 units tall for tops).
- **UVs:** Required (`TEXCOORD_0`) on every primitive, non-overlapping islands per material zone, mapped cleanly inside `[0, 1]`.
- **Required Material Names (Tops):** `front`, `back`, `leftSleeve`, `rightSleeve`, `collarRing`, `side_panels`, `waistHem`, `leftCuff`, `rightCuff`.
- **Required Material Names (Bottoms):** `body`, `side_panels`, `waistband`, `waistbandTrim`, `hemLeft`, `hemRight`.
- **Polygon Budget:** 15,000 – 45,000 triangles (target < 25,000 for smooth mid-range mobile FPS).
- **File Size Budget:** `< 2.0 MB` raw (prefer `< 800 KB` with Draco `KHR_draco_mesh_compression`).
- **Textures:** Do not embed oversized PNG/JPEG textures (`> 1024px`). Leave albedo flat white so the runtime procedural pattern & logo engine renders cleanly.
- **Licensing:** Only original assets or clear free commercial licenses (CC0 / CC BY 4.0). Record every addition in `client/public/models/CREDITS.md`.

## 4. Validation Checklist

Run the automated CLI validator from `server/`:
```powershell
node scripts/validateGlbs.js
```
Confirm zero missing UVs, zero oversized embedded textures, and acceptable file size before marking a garment `ready`.
