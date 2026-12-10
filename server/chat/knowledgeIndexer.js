import fs from "fs";
import path from "path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "url";
import { BRAND } from "../../src/constants/brand.js";
import { CATEGORY_SIZE_CHARTS, SIZE_CHARTS } from "../../src/constants/sizeCharts.js";
import { CUSTOMER_CATEGORIES } from "../../src/constants/customerCategories.js";
import {
  chunkText,
  computeHash,
  cosineSimilarity,
  detectSportMentions,
  scoreChunkLexical
} from "./ragUtils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../..");

if (typeof registerHooks === "function") {
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (
        (specifier.startsWith("./") || specifier.startsWith("../")) &&
        !path.extname(specifier) &&
        context?.parentURL?.includes("/src/features/Sports/")
      ) {
        const parentPath = fileURLToPath(context.parentURL);
        const candidateJs = path.resolve(path.dirname(parentPath), `${specifier}.js`);
        if (fs.existsSync(candidateJs)) {
          return nextResolve(pathToFileURL(candidateJs).href, context);
        }
      }
      return nextResolve(specifier, context);
    }
  });
}

const SPORT_CONFIG_FILES = [
  "src/features/Sports/Cricket/data/cricketConfig.js",
  "src/features/Sports/Kabaddi/data/kabaddiConfig.js",
  "src/features/Sports/KhoKho/data/khoKhoConfig.js",
  "src/features/Sports/Badminton/data/badmintonConfig.js",
  "src/features/Sports/Football/data/footballConfig.js",
  "src/features/Sports/Archery/data/archeryConfig.js",
  "src/features/Sports/Boxing/data/boxingConfig.js",
  "src/features/Sports/Athletics/data/athleticsConfig.js",
  "src/features/Sports/Hockey/data/hockeyConfig.js",
  "src/features/Sports/Volleyball/data/volleyballConfig.js",
  "src/features/Sports/Chess/data/chessConfig.js",
  "src/features/Sports/Swimming/data/swimmingConfig.js",
  "src/features/Sports/Basketball/data/basketballConfig.js",
  "src/features/Sports/Handball/data/handballConfig.js",
  "src/features/Sports/Tennis/data/tennisConfig.js"
];

const INITIAL_FAQS = [
  {
    id: "faq-sports",
    question: "Which sports can I customize on Sportify India?",
    answer:
      "Sportify India covers 15 dedicated sports: Cricket, Kabaddi, Kho-Kho, Badminton, Football, Archery, Boxing, Athletics, Hockey, Volleyball, Chess, Swimming, Basketball, Handball, and Tennis. Each sport has its own 3D Customizer Studio and curated apparel.",
    sportSlug: null,
    enabled: true
  },
  {
    id: "faq-3d-studio",
    question: "How does 3D customization work?",
    answer:
      "Open the 3D Studio for any sport, pick a garment and one of 5 starter templates, switch Front/Back/Left/Right/3-4 camera views or drag 360°, customize body/sleeve/collar/side-panel colours, choose from 17 patterns and 11 PBR fabric profiles, add player name/number and uploaded logos, save drafts or export JSON specs/PNG previews, and add single or team-roster kits to your cart.",
    sportSlug: null,
    enabled: true
  },
  {
    id: "faq-logo-upload",
    question: "How do I upload my team logo or sponsor crest?",
    answer:
      "Inside the 3D Studio, click the Logos tab in the customization rail, upload a PNG, JPG, WebP, or sanitized SVG file (under 4 MB recommended), choose placement (Left Chest, Center Chest, Back, or Sleeves), and adjust scale, position, rotation, and layer order.",
    sportSlug: null,
    enabled: true
  },
  {
    id: "faq-pricing",
    question: "How are Sportify India prices and print customization charges calculated?",
    answer:
      "All prices are in Indian Rupees (INR ₹). Base garment prices range by sport and garment type (for example ₹799 to ₹2,299). Optional custom back player name printing adds ₹100 per garment, and custom jersey number printing adds ₹50 per garment. Standard shipping is ₹99, and orders of ₹2,000 or more qualify for free shipping across serviceable Indian PIN codes.",
    sportSlug: null,
    enabled: true
  },
  {
    id: "faq-bulk-roster",
    question: "Can I order custom jerseys for an entire team, school, college, or academy?",
    answer:
      "Yes. In the 3D Studio you can use the Team Roster tab to enter individual player names, unique jersey numbers, Captain tags, and sizes in one order, or submit a Bulk Team Enquiry on the Contact page for large multi-sport institutional squads.",
    sportSlug: null,
    enabled: true
  }
];

function extractExportedObject(mod) {
  const keys = Object.keys(mod || {});
  for (const key of keys) {
    if (key.endsWith("Config") && mod[key]) {
      return mod[key];
    }
  }
  return null;
}

export class SportifyKnowledgeIndexer {
  constructor({ embedFn = null } = {}) {
    this.embedFn = embedFn;
    this.chunks = [];
    this.embeddingCache = new Map(); // contentHash -> number[]
    this.sources = {
      catalog: { key: "catalog", label: "Product Catalog (86 Kits)", enabled: true, docCount: 0 },
      sports: { key: "sports", label: "15 Sport Divisions & Templates", enabled: true, docCount: 0 },
      studio: { key: "studio", label: "3D Customizer Studio Guide", enabled: true, docCount: 0 },
      policies: { key: "policies", label: "Shipping, Privacy, Terms & Sizing", enabled: true, docCount: 0 },
      faq: { key: "faq", label: "Approved FAQs", enabled: true, docCount: 0 },
      uploaded: { key: "uploaded", label: "Admin Uploaded Documents", enabled: true, docCount: 0 }
    };
    this.faqs = INITIAL_FAQS.map((f) => ({
      ...f,
      updatedAt: new Date().toISOString()
    }));
    this.uploadedDocs = [];
    this.indexingLogs = [];
    this.docVersions = new Map(); // docId -> { version, hash }
    this.syncVersion = 0;
    this.lastSyncedAt = null;
    this.catalogProducts = [];
    this.sportSummaries = [];
    this.sportConfigsBySlug = new Map();
    this.syncTimer = null;
  }

  setEmbedFn(embedFn) {
    this.embedFn = embedFn;
  }

  addLog(entry) {
    this.indexingLogs.unshift({
      id: `IDX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry
    });
    if (this.indexingLogs.length > 40) {
      this.indexingLogs.length = 40;
    }
  }

  async extractWebsiteDocuments() {
    const docs = [];

    // 1. Live Server Catalog JSON
    const catalogPath = path.join(ROOT_DIR, "src/data/serverCatalog.json");
    const catalogRaw = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
    const enrichedProducts = [];

    // 2. All 15 Sport Configs
    const loadedSports = [];
    for (const relPath of SPORT_CONFIG_FILES) {
      const fullPath = path.join(ROOT_DIR, relPath);
      if (!fs.existsSync(fullPath)) continue;
      const mod = await import(pathToFileURL(fullPath).href);
      const cfg = extractExportedObject(mod);
      if (!cfg) continue;
      loadedSports.push(cfg);
      this.sportConfigsBySlug.set(cfg.slug, cfg);
      for (const prod of cfg.products || []) {
        enrichedProducts.push({
          ...prod,
          sportName: cfg.name,
          sportSlug: cfg.slug
        });
      }
    }

    this.catalogProducts = enrichedProducts.length > 0 ? enrichedProducts : catalogRaw;
    this.sportSummaries = loadedSports.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      categoryTag: s.categoryTag,
      shortDescription: s.shortDescription,
      productCount: (s.products || []).length,
      templateCount: (s.templates || []).length
    }));

    if (this.sources.sports.enabled) {
      docs.push({
        docId: "homepage-overview",
        sourceType: "sports",
        sourceUrl: "/",
        title: "Sportify India Platform Overview",
        sportSlug: null,
        sportName: null,
        content: [
          `Brand: ${BRAND.name}. Tagline: ${BRAND.tagline} (${BRAND.secondaryTagline}).`,
          `Currency: ${BRAND.currency} (${BRAND.currencySymbol}).`,
          `Sportify India serves individual athletes, school teams, college squads, academies, professional & amateur clubs, corporate teams, and tournament organizers across India.`,
          `Coverage: 15 Indian Sports (Cricket, Kabaddi, Kho-Kho, Badminton, Football, Archery, Boxing, Athletics, Hockey, Volleyball, Chess, Swimming, Basketball, Handball, Tennis), ${this.catalogProducts.length} customizable garments, and 75 editable 3D templates (5 per sport).`,
          `Languages supported: English, Tamil (தமிழ்), Hindi (हिन्दी), Bengali (বাংলা), Marathi (मराठी), and Telugu (తెలుగు).`,
          `Support contact: ${BRAND.supportEmail}, Operations Base: ${BRAND.supportCity}, Pan-India PIN code delivery.`
        ].join("\n")
      });

      for (const sport of loadedSports) {
        const templateNames = (sport.templates || []).map((t) => t.name).join(", ");
        const garmentNames = (sport.products || [])
          .map((p) => `${p.name} (${p.garmentLabel}, ₹${p.price})`)
          .join("; ");
        docs.push({
          docId: `sport-${sport.slug}`,
          sourceType: "sports",
          sourceUrl: `/sports/${sport.slug}`,
          title: `${sport.name} Sportswear Category`,
          sportSlug: sport.slug,
          sportName: sport.name,
          content: [
            `Sport: ${sport.name} (${sport.categoryTag}). Route: /sports/${sport.slug} | 3D Studio: /customize/${sport.slug}.`,
            `Overview: ${sport.shortDescription} ${sport.heroDescription || ""}`,
            `Available 3D Starter Templates (${(sport.templates || []).length}): ${templateNames}.`,
            `Supported Fabric Profiles: ${(sport.modelConfig?.supportedFabrics || []).join(", ") || "mesh, polyester, dryFit"}.`,
            `Allowed Patterns: ${(sport.modelConfig?.allowedPatterns || []).join(", ") || "solid, diagonal, tricolour"}.`,
            `Garments in ${sport.name}: ${garmentNames}.`
          ].join("\n")
        });
      }
    }

    if (this.sources.catalog.enabled) {
      for (const p of this.catalogProducts) {
        docs.push({
          docId: `product-${p.id}`,
          sourceType: "catalog",
          sourceUrl: `/products/${p.id}`,
          title: `${p.name} (${p.sportName || p.sport})`,
          sportSlug: p.sportSlug,
          sportName: p.sportName || p.sport,
          content: [
            `Product: ${p.name} | ID: ${p.id} | Sport: ${p.sportName || p.sport}.`,
            `Garment Type: ${p.garmentLabel || p.garmentType} | Price: ₹${p.price} INR.`,
            `Available Indian Sizes: ${(p.sizes || []).join(", ")}.`,
            `Default Fabric: ${p.defaultFabric || "mesh"}. Fits: ${(p.fits || ["Regular Fit"]).join(", ")}.`,
            p.collarOptions ? `Collar Options: ${p.collarOptions.join(", ")}.` : "",
            p.sleeveOptions ? `Sleeve Options: ${p.sleeveOptions.join(", ")}.` : "",
            `Description: ${p.description || ""}`,
            `Links: Product Page /products/${p.id} | Customize in 3D /customize/${p.sportSlug}/${p.id}.`
          ]
            .filter(Boolean)
            .join("\n")
        });
      }
    }

    if (this.sources.studio.enabled) {
      docs.push({
        docId: "studio-3d-capabilities",
        sourceType: "studio",
        sourceUrl: "/customize/cricket",
        title: "Sportify 3D Customization Studio Capabilities",
        sportSlug: null,
        sportName: null,
        content: [
          `Sportify 3D Studio Features (route /customize/:sportSlug/:productId):`,
          `1. Camera & 3D Views: Interactive 360-degree drag rotation, scroll zoom, Zoom In/Out buttons, Front, Back, Left, Right, and 3/4 camera presets, Reset camera, Spin toggle, Studio/Stadium/Daylight lighting presets, Fullscreen mode, and a 2D Blueprint toggle (automatic 2D fallback on low-WebGL devices).`,
          `2. Garment & Silhouette Controls: Switch garments within the sport, choose Collar styles (Round Neck, V-Neck, Polo Collar, Stand Zip where supported), Sleeve styles (Half, Full, Sleeveless), Fit styles, and Indian Sizes (XS to 3XL depending on garment). Basketball also supports a Reversible Home Side A / Reverse Side B toggle.`,
          `3. Panel-by-Panel Colour Customization: Independent colour controls for Body, Back, Sleeves, Collar, Side Panels, Shoulders, Trim, and Waistband, with Indian Tricolour and athletic palette presets plus recent colour history.`,
          `4. Patterns & PBR Fabrics: 17 live UV patterns (Solid Clean, Vertical Stripes, Horizontal Bands, Diagonal Slash, Athletic Gradient, Geometric Facets, Abstract Motion, Micro Dot Matrix, Tactical Camo, Aquatic Wave, Court Grid, Honeycomb Hex, Speed Lines, Chessboard Squares, Archery Target Rings, Kabaddi Lightning, Tricolour Sash) and 11 PBR fabric profiles including Pro Sublimated Polyester, Dry-Fit Micro-Pique, Breathable Pinhole Mesh, Featherlight Aeroweave, Ultra-Fine Microfiber, and Combed Pique Cotton.`,
          `5. Team Text & Player Numbering: Customize Team Name, Player Name (+₹${BRAND.namePrintFee} per garment), and Player Number (+₹${BRAND.numberPrintFee} per garment), plus font & colour selection.`,
          `6. Logo & Sponsor Upload: Upload PNG, JPG, JPEG, WebP, or sanitized SVG crests/sponsors under Logos tab; place on Left Chest, Center Chest, Back, Left Sleeve, or Right Sleeve; adjust scale, X/Y offset, rotation, duplicate, or reorder layers.`,
          `7. Team Roster & Export: Add multiple players with individual sizes, names, numbers, Captain badge, and duplicate-number protection under the Team Roster tab. Save drafts locally, Download PNG Preview snapshot, Export JSON Design Specification, and Add Single Kit or Full Roster to Cart.`,
          `Note: Garments render as anatomically sculpted procedural 3D meshes with optional external .glb drop-in architecture.`
        ].join("\n")
      });
    }

    if (this.sources.policies.enabled) {
      const sizeText = Object.entries(CATEGORY_SIZE_CHARTS)
        .map(([catId, group]) => {
          const catMeta = CUSTOMER_CATEGORIES[catId];
          const groupCharts = Object.values(group)
            .map(
              (chart) =>
                `${chart.label}: Columns [${chart.columns.join(" | ")}]. Rows: ${chart.rows
                  .map((r) => r.join(" "))
                  .join("; ")}.`
            )
            .join("\n");
          return `${catMeta.label} (${catMeta.badgeNote}): ${catMeta.description}\n${groupCharts}`;
        })
        .join("\n\n");

      docs.push({
        docId: "shipping-returns-pricing",
        sourceType: "policies",
        sourceUrl: "/shipping-returns",
        title: "Shipping, Returns, Checkout & Policies",
        sportSlug: null,
        sportName: null,
        content: [
          `Pricing & Print Charges: All storefront prices are in INR (₹). Optional player name print adds ₹${BRAND.namePrintFee}/kit; player number print adds ₹${BRAND.numberPrintFee}/kit.`,
          `Shipping Policy: Orders of ₹${BRAND.freeShippingThreshold.toLocaleString("en-IN")} or above qualify for FREE standard shipping across serviceable Indian PIN codes. Orders under ₹${BRAND.freeShippingThreshold.toLocaleString("en-IN")} carry a flat ₹${BRAND.standardShippingFee} shipping charge shown transparently at checkout.`,
          `Checkout & Delivery Details: Checkout requires customer name, email, 10-digit Indian mobile number, street address, city, Indian state/UT, and 6-digit Indian PIN code. Supported order modes currently implemented are Cash on Delivery (COD) and Demo Checkout Confirmation (no live payment gateway card collection is active unless configured).`,
          `Order Tracking & Cancellation: Signed-in customers can view order status and tracking at /orders. Orders in "Order Placed" or "Confirmed" status can be cancelled online; orders in production/shipped/delivered cannot be cancelled online.`,
          `Returns & Defect Resolution: Because custom teamwear is made to order, verify centimetre sizing before checkout. For print errors, wrong delivered size, or manufacturing defects, email ${BRAND.supportEmail} with your Order ID within 7 days of delivery.`,
          `Contact & Bulk Team Enquiries (/contact): Submit institutional, school, college, club, corporate, or academy enquiries online or email ${BRAND.supportEmail} (${BRAND.supportCity}).`
        ].join("\n")
      });

      docs.push({
        docId: "indian-size-guide",
        sourceType: "policies",
        sourceUrl: "/size-guide",
        title: "Indian Centimetre Size Guide (Men, Women & Kids)",
        sportSlug: null,
        sportName: null,
        content: sizeText || Object.values(SIZE_CHARTS).map((c) => c.label).join(", ")
      });

      docs.push({
        docId: "privacy-and-terms",
        sourceType: "policies",
        sourceUrl: "/privacy",
        title: "Privacy Policy, Terms & Account Storage",
        sportSlug: null,
        sportName: null,
        content: [
          `Privacy Policy (/privacy): Customer accounts and placed orders persist via the backend API. Draft 3D designs, Wishlist items, saved checkout addresses, and bulk enquiry drafts are saved in browser local storage unless submitted. Uploaded logos are rendered locally inside the browser canvas.`,
          `Terms & Conditions (/terms): By uploading team logos, crests, or sponsor graphics, customers confirm permission from the rights holder. No unapproved bulk discounts are promised automatically unless specified.`,
          `Reviews (/reviews): Verified purchase badges appear on reviews from authenticated accounts whose orders contain that product.`
        ].join("\n")
      });
    }

    if (this.sources.faq.enabled) {
      for (const faq of this.faqs) {
        if (!faq.enabled) continue;
        docs.push({
          docId: `faq-${faq.id}`,
          sourceType: "faq",
          sourceUrl: "/faq",
          title: `FAQ: ${faq.question}`,
          sportSlug: faq.sportSlug || null,
          sportName: null,
          content: `Question: ${faq.question}\nAnswer: ${faq.answer}`
        });
      }
    }

    if (this.sources.uploaded.enabled) {
      for (const doc of this.uploadedDocs) {
        if (!doc.enabled) continue;
        docs.push({
          docId: `upload-${doc.id}`,
          sourceType: "uploaded",
          sourceUrl: doc.sourceUrl || "/about",
          title: doc.title,
          sportSlug: doc.sportSlug || null,
          sportName: null,
          content: doc.content
        });
      }
    }

    return docs;
  }

  async syncKnowledgeIndex({ force = false, reason = "manual" } = {}) {
    try {
      const docs = await this.extractWebsiteDocuments();
      const nextChunks = [];
      const seenHashes = new Set();
      let addedDocs = 0;
      let updatedDocs = 0;
      let unchangedDocs = 0;
      let duplicatesSkipped = 0;

      Object.values(this.sources).forEach((s) => {
        s.docCount = 0;
      });

      for (const doc of docs) {
        const docHash = computeHash(`${doc.title}\n${doc.content}`);
        const prevMeta = this.docVersions.get(doc.docId);
        let version = prevMeta ? prevMeta.version : 1;

        if (!prevMeta) {
          addedDocs += 1;
        } else if (prevMeta.hash !== docHash) {
          version = prevMeta.version + 1;
          updatedDocs += 1;
        } else {
          unchangedDocs += 1;
        }

        this.docVersions.set(doc.docId, { version, hash: docHash });
        if (this.sources[doc.sourceType]) {
          this.sources[doc.sourceType].docCount += 1;
        }

        const pieces = chunkText(doc.content, 680, 90);
        pieces.forEach((piece, idx) => {
          const chunkHash = computeHash(`${doc.title}::${piece}`);
          if (seenHashes.has(chunkHash)) {
            duplicatesSkipped += 1;
            return;
          }
          seenHashes.add(chunkHash);
          nextChunks.push({
            id: `${doc.docId}#${idx + 1}`,
            docId: doc.docId,
            version,
            contentHash: chunkHash,
            sourceType: doc.sourceType,
            sourceUrl: doc.sourceUrl,
            title: doc.title,
            sportSlug: doc.sportSlug,
            sportName: doc.sportName,
            text: piece
          });
        });
      }

      // Compute embeddings selectively for uncached chunks if embedFn is configured
      let embeddingsGenerated = 0;
      let embeddingError = null;
      if (typeof this.embedFn === "function") {
        const missing = nextChunks.filter(
          (c) => force || !this.embeddingCache.has(c.contentHash)
        );
        const batchSize = 24;
        for (let i = 0; i < missing.length; i += batchSize) {
          const batch = missing.slice(i, i + batchSize);
          try {
            const vectors = await this.embedFn(batch.map((b) => `${b.title}\n${b.text}`));
            batch.forEach((item, idx) => {
              if (Array.isArray(vectors?.[idx]) && vectors[idx].length > 0) {
                this.embeddingCache.set(item.contentHash, vectors[idx]);
                embeddingsGenerated += 1;
              }
            });
          } catch (err) {
            embeddingError = err?.message || "Embedding generation partial failure";
            break;
          }
        }
      }

      this.chunks = nextChunks.map((c) => ({
        ...c,
        embedding: this.embeddingCache.get(c.contentHash) || null
      }));
      this.syncVersion += 1;
      this.lastSyncedAt = new Date().toISOString();

      this.addLog({
        status: embeddingError ? "partial" : "success",
        reason,
        version: this.syncVersion,
        totalDocs: docs.length,
        totalChunks: this.chunks.length,
        addedDocs,
        updatedDocs,
        unchangedDocs,
        duplicatesSkipped,
        embeddingsGenerated,
        error: embeddingError
      });

      return {
        success: true,
        syncVersion: this.syncVersion,
        lastSyncedAt: this.lastSyncedAt,
        totalDocs: docs.length,
        totalChunks: this.chunks.length,
        addedDocs,
        updatedDocs,
        unchangedDocs,
        duplicatesSkipped,
        embeddingsGenerated,
        embeddingError
      };
    } catch (err) {
      this.addLog({
        status: "failed",
        reason,
        version: this.syncVersion,
        error: err?.message || "Knowledge indexing failed"
      });
      throw err;
    }
  }

  startScheduledSync(intervalMs = 30 * 60 * 1000) {
    if (this.syncTimer) clearInterval(this.syncTimer);
    this.syncTimer = setInterval(() => {
      this.syncKnowledgeIndex({ force: false, reason: "scheduled" }).catch((err) => {
        console.error("Scheduled RAG sync failed:", err?.message);
      });
    }, intervalMs);
    if (typeof this.syncTimer.unref === "function") {
      this.syncTimer.unref();
    }
  }

  async retrieveRelevantChunks(query, { topK = 6, queryEmbedFn = null } = {}) {
    if (this.chunks.length === 0) {
      await this.syncKnowledgeIndex({ reason: "lazy-init" });
    }

    let queryVector = null;
    const hasVectors = this.chunks.some((c) => Array.isArray(c.embedding));
    if (hasVectors && typeof queryEmbedFn === "function") {
      try {
        const res = await queryEmbedFn([query]);
        if (Array.isArray(res?.[0])) {
          queryVector = res[0];
        }
      } catch {
        queryVector = null;
      }
    }

    const mentionedSports = detectSportMentions(query);
    const scored = this.chunks.map((chunk) => {
      const lexical = scoreChunkLexical(query, chunk.text, chunk);
      const vectorScore =
        queryVector && Array.isArray(chunk.embedding)
          ? Math.max(0, cosineSimilarity(queryVector, chunk.embedding))
          : 0;
      const sportBonus =
        mentionedSports.length > 0 && chunk.sportSlug && mentionedSports.includes(chunk.sportSlug)
          ? 0.2
          : 0;
      const combined = queryVector ? vectorScore * 0.6 + lexical * 0.4 + sportBonus : lexical + sportBonus;
      return { chunk, score: combined };
    });

    return scored
      .filter((item) => item.score > 0.08)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((item) => ({
        id: item.chunk.id,
        title: item.chunk.title,
        sourceType: item.chunk.sourceType,
        sourceUrl: item.chunk.sourceUrl,
        sportSlug: item.chunk.sportSlug,
        version: item.chunk.version,
        score: Number(item.score.toFixed(3)),
        text: item.chunk.text
      }));
  }

  getAdminState() {
    return {
      syncVersion: this.syncVersion,
      lastSyncedAt: this.lastSyncedAt,
      totalChunks: this.chunks.length,
      vectorIndexedChunks: this.chunks.filter((c) => Array.isArray(c.embedding)).length,
      sources: Object.values(this.sources),
      faqs: this.faqs,
      uploadedDocs: this.uploadedDocs.map(({ content, ...meta }) => ({
        ...meta,
        preview: String(content || "").slice(0, 180)
      })),
      indexingLogs: this.indexingLogs
    };
  }
}
