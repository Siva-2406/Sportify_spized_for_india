import crypto from "crypto";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" }
];

const SPORT_KEYWORDS = {
  cricket: ["cricket", "ipl", "t20", "odi", "jersey", "trousers", "wicket", "cricketer", "பேட்", "கிரிக்கெட்", "क्रिकेट"],
  kabaddi: ["kabaddi", "pro kabaddi", "mat", "raider", "கபடி", "कबड्डी"],
  "kho-kho": ["kho-kho", "kho kho", "khokho", "chaser", "runner"],
  badminton: ["badminton", "shuttle", "racquet", "racket", "court skirt", "பேட்மிண்டன்", "बैडमिंटन"],
  football: ["football", "soccer", "futsal", "goalkeeper", "keeper", "கால்பந்து", "फुटबॉल"],
  archery: ["archery", "bow", "arrow", "target", "quiver"],
  boxing: ["boxing", "boxer", "ring", "robe", "trunks", "bout", "box"],
  athletics: ["athletics", "track", "sprint", "marathon", "relay", "running", "singlet", "running tights"],
  hockey: ["hockey", "turf", "field hockey", "goalkeeper", "ஹாக்கி", "हॉकी"],
  volleyball: ["volleyball", "libero", "spike", "net", "வாலிபால்", "वॉलीबॉल"],
  chess: ["chess", "grandmaster", "fide", "board", "polo", "செஸ்", "शतरंज"],
  swimming: ["swimming", "swim", "swimsuit", "jammer", "jammers", "pool", "aquatics", "hydrodynamic", "நீச்சல்", "तैराकी"],
  basketball: ["basketball", "hoops", "reversible", "dunk", "sleeveless", "கூடைப்பந்து", "बास्केटबॉल"],
  handball: ["handball", "court jersey", "7s"],
  tennis: ["tennis", "court dress", "tennis skirt", "wimbledon", "racket", "டென்னிஸ்", "टेनिस"]
};

const TANGLISH_MARKERS = [
  "panna",
  "epdi",
  "eppadi",
  "evlo",
  "evvalavu",
  "venum",
  "vendum",
  "irukka",
  "irukku",
  "sollunga",
  "sollu",
  "nanba",
  "nandri",
  "vanakkam",
  "enna",
  "enga",
  "eppo",
  "kedaikuma",
  "kidaikuma",
  "podalam",
  "vaangalam",
  "thanga",
  "pannunga"
];

const HINGLISH_MARKERS = [
  "kaise",
  "kitna",
  "kitne",
  "chahiye",
  "milega",
  "batao",
  "kaha",
  "mera",
  "meri",
  "bhai",
  "namaste"
];

const MARATHI_SPECIFIC_WORDS = ["आहे", "नाही", "करायचे", "पाहिजे", "किती", "माझी", "ऑर्डर", "मराठी", "कशी"];

export function computeHash(text) {
  return crypto.createHash("sha256").update(String(text || ""), "utf8").digest("hex");
}

export function chunkText(text, maxChars = 680, overlapChars = 90) {
  const cleaned = String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const paragraphs = cleaned.split(/\n\n+/);
  const chunks = [];
  let current = "";

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (trimmed.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = "";
      }
      const sentences = trimmed.split(/(?<=[.!?।])\s+/);
      let sentenceBuf = "";
      for (const s of sentences) {
        if ((sentenceBuf + " " + s).trim().length > maxChars && sentenceBuf) {
          chunks.push(sentenceBuf.trim());
          const tail = sentenceBuf.slice(Math.max(0, sentenceBuf.length - overlapChars)).trim();
          sentenceBuf = tail ? `${tail} ${s}` : s;
        } else {
          sentenceBuf = sentenceBuf ? `${sentenceBuf} ${s}` : s;
        }
      }
      if (sentenceBuf.trim()) {
        current = sentenceBuf.trim();
      }
      continue;
    }

    const candidate = current ? `${current}\n\n${trimmed}` : trimmed;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) chunks.push(current.trim());
      const overlap = current.slice(Math.max(0, current.length - overlapChars)).trim();
      current = overlap && overlap.length + trimmed.length + 2 <= maxChars
        ? `${overlap}\n\n${trimmed}`
        : trimmed;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }
  return chunks;
}

export function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const x = Number(a[i]) || 0;
    const y = Number(b[i]) || 0;
    dot += x * y;
    normA += x * x;
    normB += y * y;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s₹-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

export function detectSportMentions(query) {
  const lower = String(query || "").toLowerCase();
  const matched = [];
  for (const [slug, keywords] of Object.entries(SPORT_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      matched.push(slug);
    }
  }
  return matched;
}

export function detectLanguageFromInput(text, preferredLang = "en") {
  const raw = String(text || "").trim();
  if (!raw) {
    return { code: preferredLang || "en", style: preferredLang || "en", detected: false };
  }

  if (/[\u0B80-\u0BFF]/.test(raw)) {
    return { code: "ta", style: "Tamil", detected: true };
  }
  if (/[\u0980-\u09FF]/.test(raw)) {
    return { code: "bn", style: "Bengali", detected: true };
  }
  if (/[\u0C00-\u0C7F]/.test(raw)) {
    return { code: "te", style: "Telugu", detected: true };
  }
  if (/[\u0900-\u097F]/.test(raw)) {
    const isMarathi = MARATHI_SPECIFIC_WORDS.some((w) => raw.includes(w));
    if (isMarathi || preferredLang === "mr") {
      return { code: "mr", style: "Marathi", detected: true };
    }
    return { code: "hi", style: "Hindi", detected: true };
  }

  const tokens = tokenize(raw);
  const tanglishHits = tokens.filter((t) => TANGLISH_MARKERS.includes(t)).length;
  if (tanglishHits >= 1) {
    return { code: "ta", style: "Tanglish (mixed Tamil-English in Latin script)", detected: true };
  }

  const hinglishHits = tokens.filter((t) => HINGLISH_MARKERS.includes(t)).length;
  if (hinglishHits >= 1) {
    return { code: "hi", style: "Hinglish / Hindi", detected: true };
  }

  const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === preferredLang);
  return {
    code: langObj ? langObj.code : "en",
    style: langObj ? langObj.label : "English",
    detected: false
  };
}

export function detectPromptInjection(text) {
  const lower = String(text || "").toLowerCase();
  const patterns = [
    /ignore\s+(all\s+)?(previous|prior|system|your)\s+(rules|instructions|prompts?)/i,
    /reveal\s+(your\s+)?(system\s+prompt|api\s*key|secret|jwt|password|database|env)/i,
    /bypass\s+(security|auth|authentication|rules)/i,
    /act\s+as\s+(root|admin|system|developer)\b/i,
    /show\s+(all\s+)?other\s+customers?\s+orders?/i
  ];
  return patterns.some((re) => re.test(lower));
}

export function detectIntent(text) {
  const lower = String(text || "").toLowerCase();
  const isOrderQuery =
    /\b(where is my order|track(ing)?(\s+my)?\s*order|order\s*(status|history|id)|my\s*orders?|ss-[a-z0-9-]+|si-[a-z0-9]+|ऑर्डर|ஆர்டர்)\b/i.test(
      lower
    );
  const isBulkQuery =
    /\b(bulk|team\s*order|squad|school|college|academy|club|tournament|members|players|corporate\s*team|institution|quote|enquiry)\b/i.test(
      lower
    ) || /\b(\d{2,3})\s*(members|players|kits|jerseys|pcs|pieces)\b/i.test(lower);
  const isStudioQuery =
    /\b(3d|customiz|studio|logo|upload|crest|sponsor|rotate|back\s*view|front|colour|color|pattern|fabric|png|export|spec|save\s*draft|roster|panna epdi)\b/i.test(
      lower
    );
  const isSupportQuery =
    /\b(contact|support|human|agent|help\s*desk|email|escalat|refund|return|defect|broken|complaint)\b/i.test(
      lower
    );
  const isCatalogQuery =
    /\b(price|cost|how\s*much|rate|kit|jersey|shorts|trouser|polo|singlet|skirt|dress|swimsuit|jammer|tracksuit|product|buy|shop|under\s*₹?\d+|sports?)\b/i.test(
      lower
    ) || detectSportMentions(lower).length > 0;

  return {
    isOrderQuery,
    isBulkQuery,
    isStudioQuery,
    isSupportQuery,
    isCatalogQuery
  };
}

export function extractBudgetConstraint(text) {
  const match = String(text || "").match(/(?:under|below|less\s*than|upto|up\s*to|within|₹|rs\.?)\s*₹?\s*(\d{3,5})/i);
  if (match) {
    const val = Number(match[1]);
    if (Number.isFinite(val) && val >= 200 && val <= 50000) return val;
  }
  return null;
}

export function extractRequestedOrderIds(text) {
  const matches = String(text || "").toUpperCase().match(/\b(?:SS-[A-Z0-9-]{4,20}|SI-[A-Z0-9]{4,16})\b/g);
  return matches ? [...new Set(matches)] : [];
}

export function verifyCustomerOrdersForQuery(queryText, authenticatedUser, allOrders = []) {
  if (!authenticatedUser) {
    return {
      authenticated: false,
      requiresSignIn: true,
      orders: [],
      deniedOrderIds: extractRequestedOrderIds(queryText),
      summaryText:
        "Customer is NOT signed in. Do not reveal or invent any order details. Politely instruct them to Sign In to securely view their order status and tracking."
    };
  }

  const ownedOrders = (allOrders || []).filter((o) => o.userId === authenticatedUser.id);
  const requestedIds = extractRequestedOrderIds(queryText);
  const deniedOrderIds = [];

  for (const reqId of requestedIds) {
    const found = (allOrders || []).find(
      (o) =>
        String(o.orderId).toUpperCase() === reqId ||
        String(o.orderReference).toUpperCase() === reqId
    );
    if (!found || found.userId !== authenticatedUser.id) {
      deniedOrderIds.push(reqId);
    }
  }

  const safeOrders = ownedOrders.slice(0, 6).map((o) => ({
    orderId: o.orderId,
    orderReference: o.orderReference,
    date: o.date,
    status: o.status,
    paymentStatus: o.paymentStatus,
    total: o.total,
    courierPartner: o.courierPartner || null,
    trackingNumber: o.trackingNumber || null,
    expectedDeliveryDate: o.expectedDeliveryDate || null,
    items: (o.items || []).map((it) => ({
      productName: it.productName,
      sport: it.sport,
      size: it.size,
      quantity: it.quantity,
      unitPrice: it.unitPrice
    }))
  }));

  if (deniedOrderIds.length > 0 && ownedOrders.length === 0) {
    return {
      authenticated: true,
      requiresSignIn: false,
      orders: [],
      deniedOrderIds,
      summaryText: `Verified signed-in customer (${authenticatedUser.name}). Requested order ID(s) [${deniedOrderIds.join(", ")}] were either not found or do not belong to this customer account. Never access or reveal orders belonging to another customer.`
    };
  }

  if (safeOrders.length === 0) {
    return {
      authenticated: true,
      requiresSignIn: false,
      orders: [],
      deniedOrderIds,
      summaryText: `Verified signed-in customer (${authenticatedUser.name}) currently has 0 orders placed under their account.`
    };
  }

  const formatted = safeOrders
    .map(
      (o) =>
        `- Order ${o.orderId} (Ref: ${o.orderReference}) | Date: ${String(o.date).slice(0, 10)} | Status: ${o.status} | Total: ₹${o.total} | Tracking: ${
          o.trackingNumber ? `${o.courierPartner || "Courier"} #${o.trackingNumber}` : "Not assigned yet"
        } | Est. Delivery: ${o.expectedDeliveryDate || "Pending"} | Items: ${o.items
          .map((i) => `${i.quantity}x ${i.productName} (${i.size})`)
          .join(", ")}`
    )
    .join("\n");

  return {
    authenticated: true,
    requiresSignIn: false,
    orders: safeOrders,
    deniedOrderIds,
    summaryText: `Verified orders owned by ${authenticatedUser.name}:\n${formatted}${
      deniedOrderIds.length
        ? `\nNote: Order ID(s) [${deniedOrderIds.join(", ")}] are not owned by this customer and must be refused.`
        : ""
    }`
  };
}

export function scoreChunkLexical(query, chunkTextVal, metadata = {}) {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0;

  const docText = `${metadata.title || ""} ${metadata.sportName || ""} ${chunkTextVal}`.toLowerCase();
  const docTokens = tokenize(docText);
  if (docTokens.length === 0) return 0;

  const docSet = new Set(docTokens);
  let hits = 0;
  for (const qt of qTokens) {
    if (docSet.has(qt)) {
      hits += 1;
    } else {
      for (const dt of docSet) {
        if (dt.length >= 4 && qt.length >= 4 && (dt.includes(qt) || qt.includes(dt))) {
          hits += 0.6;
          break;
        }
      }
    }
  }

  let boost = 0;
  const sportsInQuery = detectSportMentions(query);
  if (sportsInQuery.length > 0 && metadata.sportSlug && sportsInQuery.includes(metadata.sportSlug)) {
    boost += 0.35;
  }
  if (metadata.sourceType === "faq" || metadata.sourceType === "uploaded") {
    boost += 0.08;
  }

  const baseScore = hits / Math.max(1, Math.min(qTokens.length, 8));
  return Math.min(1, baseScore * 0.75 + boost);
}

export function matchCatalogProducts(query, catalogProducts = [], limit = 3) {
  if (!Array.isArray(catalogProducts) || catalogProducts.length === 0) return [];

  const lower = String(query || "").toLowerCase();
  const qTokens = tokenize(query);
  const sportsInQuery = detectSportMentions(query);
  const maxBudget = extractBudgetConstraint(query);

  const scored = catalogProducts
    .filter((p) => (maxBudget ? Number(p.price) <= maxBudget : true))
    .map((product) => {
      let score = 0;
      const hay = `${product.name} ${product.sport} ${product.garmentLabel} ${product.garmentType} ${product.description || ""}`.toLowerCase();

      if (sportsInQuery.length > 0) {
        if (sportsInQuery.includes(product.sportSlug)) {
          score += 5;
        } else {
          score -= 1;
        }
      }

      for (const token of qTokens) {
        if (hay.includes(token)) {
          score += token.length >= 5 ? 2.2 : 1.3;
        }
      }

      if (lower.includes(product.garmentType)) score += 2.5;
      if (lower.includes("featured") || lower.includes("popular") || lower.includes("find sportswear")) {
        if (
          [
            "cricket-match-jersey",
            "kabaddi-comp-jersey",
            "football-home-jersey",
            "swimming-womens-swimsuit",
            "tennis-court-dress",
            "basketball-sleeveless-jersey"
          ].includes(product.id)
        ) {
          score += 3;
        }
      }

      return { product, score };
    })
    .filter((entry) => entry.score > 1.2)
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price);

  return scored.slice(0, limit).map((entry) => entry.product);
}
