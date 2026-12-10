import { Type } from "@google/genai";
import { formatGeminiError, getGeminiClient } from "./geminiChatService.js";
import { detectLanguageFromInput, detectPromptInjection } from "./ragUtils.js";

export const ALLOWED_PATTERN_IDS = [
  "solid",
  "stripes",
  "horizontal",
  "diagonal",
  "gradient",
  "geometric",
  "abstract",
  "dotted",
  "camo",
  "wave",
  "grid",
  "honeycomb",
  "speedlines",
  "chessboard",
  "target",
  "lightning",
  "tricolour"
];

export const ALLOWED_FABRIC_IDS = [
  "polyester",
  "dryFit",
  "mesh",
  "lightweight",
  "microfiber",
  "cotton",
  "knit",
  "stretch",
  "smooth",
  "compression",
  "waterResistant"
];

export const ALLOWED_LOGO_PLACEMENTS = [
  "front",
  "back",
  "leftSleeve",
  "rightSleeve",
  "thighRight",
  "thighLeft"
];

const HEX_COLOR_RE = /^#[0-9A-F]{6}$/i;

function normalizeHex(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (HEX_COLOR_RE.test(trimmed)) return trimmed.toUpperCase();
  return null;
}

export function validateAndBuildDesignPatch({
  aiResult,
  sportConfig,
  product,
  currentDesign = {}
}) {
  const unsupportedRequests = Array.isArray(aiResult?.unsupportedRequests)
    ? aiResult.unsupportedRequests.map((x) => String(x || "").trim()).filter(Boolean)
    : [];
  const changeSummary = [];
  const patch = {};

  const garmentType = product?.garmentType || currentDesign?.garmentType || "jersey";
  const isBottomGarment = ["shorts", "trousers", "skirt", "jammers"].includes(garmentType);
  const isSwimwear = ["swimsuit", "jammers"].includes(garmentType);

  // 1. Validate panel colours
  const rawColours = aiResult?.colours || {};
  const colourKeys = [
    "body",
    "back",
    "leftSleeve",
    "rightSleeve",
    "collar",
    "cuffs",
    "sidePanels",
    "shoulders",
    "waistband",
    "secondary",
    "trim"
  ];

  const validColoursPatch = {};
  for (const key of colourKeys) {
    const hex = normalizeHex(rawColours[key]);
    if (!hex) continue;
    if ((key === "leftSleeve" || key === "rightSleeve" || key === "shoulders") && isBottomGarment) {
      unsupportedRequests.push(`${key} colour is not applicable to ${garmentType} garments.`);
      continue;
    }
    validColoursPatch[key] = hex;
  }

  // Mirror body -> back if user specified body colour without separately specifying back
  if (validColoursPatch.body && !validColoursPatch.back && aiResult?.syncBackWithBody !== false) {
    validColoursPatch.back = validColoursPatch.body;
  }

  if (Object.keys(validColoursPatch).length > 0) {
    patch.colours = validColoursPatch;
  }

  // 2. Validate patternId
  if (typeof aiResult?.patternId === "string" && aiResult.patternId.trim()) {
    const requestedPattern = aiResult.patternId.trim();
    const allowedForSport =
      Array.isArray(sportConfig?.modelConfig?.allowedPatterns) &&
      sportConfig.modelConfig.allowedPatterns.length > 0
        ? sportConfig.modelConfig.allowedPatterns
        : ALLOWED_PATTERN_IDS;

    if (allowedForSport.includes(requestedPattern)) {
      patch.patternId = requestedPattern;
    } else if (ALLOWED_PATTERN_IDS.includes(requestedPattern)) {
      // Allow known studio pattern safely if valid in UVTextureManager
      patch.patternId = requestedPattern;
    } else {
      unsupportedRequests.push(
        `Pattern "${requestedPattern}" is not available. Supported patterns include ${allowedForSport.join(", ")}.`
      );
    }
  }

  // 3. Validate sleeveStyle
  if (typeof aiResult?.sleeveStyle === "string" && aiResult.sleeveStyle.trim()) {
    const reqSleeve = aiResult.sleeveStyle.trim();
    const supportedSleeves = Array.isArray(product?.sleeveOptions) ? product.sleeveOptions : [];
    if (isBottomGarment || isSwimwear || supportedSleeves.length === 0) {
      unsupportedRequests.push(
        `Sleeve style changes are not supported on ${product?.garmentLabel || garmentType}.`
      );
    } else if (supportedSleeves.includes(reqSleeve)) {
      patch.sleeveStyle = reqSleeve;
    } else {
      unsupportedRequests.push(
        `Sleeve option "${reqSleeve}" is not supported on ${product?.name || garmentType}. Available: ${supportedSleeves.join(", ")}.`
      );
    }
  }

  // 4. Validate collarStyle
  if (typeof aiResult?.collarStyle === "string" && aiResult.collarStyle.trim()) {
    const reqCollar = aiResult.collarStyle.trim();
    const supportedCollars = Array.isArray(product?.collarOptions) ? product.collarOptions : [];
    if (isBottomGarment || isSwimwear || supportedCollars.length === 0) {
      unsupportedRequests.push(
        `Collar style changes are not supported on ${product?.garmentLabel || garmentType}.`
      );
    } else if (supportedCollars.includes(reqCollar)) {
      patch.collarStyle = reqCollar;
    } else {
      unsupportedRequests.push(
        `Collar "${reqCollar}" is not supported on ${product?.name || garmentType}. Available: ${supportedCollars.join(", ")}.`
      );
    }
  }

  // 5. Validate fit
  if (typeof aiResult?.fit === "string" && aiResult.fit.trim()) {
    const reqFit = aiResult.fit.trim().toLowerCase();
    const supportedFits = Array.isArray(product?.fits) ? product.fits : [];
    const matchedFit = supportedFits.find(
      (f) => f.toLowerCase() === reqFit || f.toLowerCase().includes(reqFit)
    );
    if (matchedFit) {
      patch.fit = matchedFit;
    } else if (supportedFits.length > 0) {
      unsupportedRequests.push(
        `Fit "${aiResult.fit}" is not available for ${product?.name || garmentType}. Supported fits: ${supportedFits.join(", ")}.`
      );
    }
  }

  // 6. Validate fabric
  if (typeof aiResult?.fabric === "string" && aiResult.fabric.trim()) {
    const reqFabric = aiResult.fabric.trim();
    const supportedFabrics = Array.isArray(sportConfig?.modelConfig?.supportedFabrics)
      ? sportConfig.modelConfig.supportedFabrics
      : ALLOWED_FABRIC_IDS;
    if (supportedFabrics.includes(reqFabric) || ALLOWED_FABRIC_IDS.includes(reqFabric)) {
      patch.fabric = reqFabric;
    } else {
      unsupportedRequests.push(
        `Fabric "${reqFabric}" is not supported for ${sportConfig?.name || "this sport"}.`
      );
    }
  }

  // 7. Validate size
  if (typeof aiResult?.size === "string" && aiResult.size.trim()) {
    const reqSize = aiResult.size.trim().toUpperCase();
    const supportedSizes = Array.isArray(product?.sizes)
      ? product.sizes
      : ["XS", "S", "M", "L", "XL", "XXL"];
    if (supportedSizes.includes(reqSize)) {
      patch.size = reqSize;
    } else {
      unsupportedRequests.push(
        `Size "${reqSize}" is not available for ${product?.name || garmentType}. Available sizes: ${supportedSizes.join(", ")}.`
      );
    }
  }

  // 8. Validate text config
  const rawText = aiResult?.text || {};
  const textPatch = {};
  if (typeof rawText.teamName === "string") {
    textPatch.teamName = rawText.teamName.trim().slice(0, 24);
  }
  if (typeof rawText.playerName === "string") {
    textPatch.playerName = rawText.playerName.trim().slice(0, 18);
  }
  if (rawText.playerNumber !== undefined && rawText.playerNumber !== null && rawText.playerNumber !== "") {
    if (String(sportConfig?.slug) === "chess" || garmentType === "skirt") {
      unsupportedRequests.push(
        `Jersey number printing is not supported on ${sportConfig?.name || garmentType} items.`
      );
    } else {
      const cleanNum = String(rawText.playerNumber).replace(/\D/g, "").slice(0, 3);
      if (cleanNum) textPatch.playerNumber = cleanNum;
    }
  } else if (rawText.playerNumber === "") {
    textPatch.playerNumber = "";
  }
  if (typeof rawText.sponsorText === "string") {
    textPatch.sponsorText = rawText.sponsorText.trim().slice(0, 24);
  }
  const textHex = normalizeHex(rawText.colour);
  if (textHex) textPatch.colour = textHex;
  const outlineHex = normalizeHex(rawText.outlineColour);
  if (outlineHex) textPatch.outlineColour = outlineHex;
  if (typeof rawText.showFrontNumber === "boolean") {
    textPatch.showFrontNumber = rawText.showFrontNumber;
  }

  if (Object.keys(textPatch).length > 0) {
    patch.text = textPatch;
  }

  // 9. Validate uploaded logo placement adjustments (never fabricate images!)
  const existingLogos = Array.isArray(currentDesign?.logos) ? currentDesign.logos : [];
  if (aiResult?.logoPlacementRequest && typeof aiResult.logoPlacementRequest === "object") {
    if (existingLogos.length === 0) {
      unsupportedRequests.push(
        "No uploaded team logo found yet. Please upload a PNG, JPG, WebP, or SVG logo in the Logos tab first, and I can position it for you."
      );
    } else {
      const targetPlacement = aiResult.logoPlacementRequest.placement;
      if (ALLOWED_LOGO_PLACEMENTS.includes(targetPlacement)) {
        const x = Number(aiResult.logoPlacementRequest.x);
        const y = Number(aiResult.logoPlacementRequest.y);
        const scale = Number(aiResult.logoPlacementRequest.scale);
        const index = Math.min(
          existingLogos.length - 1,
          Math.max(0, Number(aiResult.logoPlacementRequest.logoIndex) || 0)
        );
        patch.logoUpdate = {
          index,
          placement: targetPlacement,
          ...(Number.isFinite(x) ? { x: Math.min(88, Math.max(12, Math.round(x))) } : {}),
          ...(Number.isFinite(y) ? { y: Math.min(88, Math.max(12, Math.round(y))) } : {}),
          ...(Number.isFinite(scale) ? { scale: Math.min(2, Math.max(0.35, scale)) } : {})
        };
      }
    }
  }

  if (Array.isArray(aiResult?.changes)) {
    for (const c of aiResult.changes) {
      const s = String(c || "").trim();
      if (s) changeSummary.push(s);
    }
  }

  return {
    designChanges: patch,
    changeSummary,
    unsupportedRequests: [...new Set(unsupportedRequests)]
  };
}

const DESIGN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    assistantMessage: {
      type: Type.STRING,
      description: "Friendly short confirmation message in the user's language explaining the updated 3D garment."
    },
    colours: {
      type: Type.OBJECT,
      description: "Only include panel hex colours (#RRGGBB) the user wants to change. Omit unchanged zones.",
      properties: {
        body: { type: Type.STRING },
        back: { type: Type.STRING },
        leftSleeve: { type: Type.STRING },
        rightSleeve: { type: Type.STRING },
        collar: { type: Type.STRING },
        cuffs: { type: Type.STRING },
        sidePanels: { type: Type.STRING },
        shoulders: { type: Type.STRING },
        waistband: { type: Type.STRING },
        secondary: { type: Type.STRING },
        trim: { type: Type.STRING }
      }
    },
    syncBackWithBody: { type: Type.BOOLEAN },
    patternId: { type: Type.STRING },
    sleeveStyle: { type: Type.STRING },
    collarStyle: { type: Type.STRING },
    fit: { type: Type.STRING },
    fabric: { type: Type.STRING },
    size: { type: Type.STRING },
    text: {
      type: Type.OBJECT,
      properties: {
        teamName: { type: Type.STRING },
        playerName: { type: Type.STRING },
        playerNumber: { type: Type.STRING },
        sponsorText: { type: Type.STRING },
        colour: { type: Type.STRING },
        outlineColour: { type: Type.STRING },
        showFrontNumber: { type: Type.BOOLEAN }
      }
    },
    logoPlacementRequest: {
      type: Type.OBJECT,
      description: "Only set when user explicitly asks to move/reposition an ALREADY UPLOADED logo.",
      properties: {
        logoIndex: { type: Type.INTEGER },
        placement: { type: Type.STRING },
        x: { type: Type.NUMBER },
        y: { type: Type.NUMBER },
        scale: { type: Type.NUMBER }
      }
    },
    changes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Concise bullet summary of applied customization changes."
    },
    unsupportedRequests: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List any part of the user's request not supported by this garment."
    }
  },
  required: ["assistantMessage", "changes", "unsupportedRequests"]
};

export async function interpretDesignPrompt({
  userPrompt,
  sportConfig,
  product,
  currentDesign,
  conversationHistory = [],
  preferredLanguage = "en"
}) {
  if (detectPromptInjection(userPrompt)) {
    return {
      assistantMessage:
        "I can only help customize supported garment colours, patterns, sleeves, collars, fabrics, text, and uploaded logo placement.",
      designChanges: {},
      changeSummary: [],
      unsupportedRequests: ["Security policy: Prompt override attempts are ignored."]
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error(
      "AI Design Assistant requires GEMINI_API_KEY configured on the server."
    );
    err.statusCode = 503;
    throw err;
  }

  const langInfo = detectLanguageFromInput(userPrompt, preferredLanguage);
  const supportedPatterns =
    sportConfig?.modelConfig?.allowedPatterns || ALLOWED_PATTERN_IDS;
  const supportedFabrics =
    sportConfig?.modelConfig?.supportedFabrics || ALLOWED_FABRIC_IDS;
  const supportedSleeves = product?.sleeveOptions || [];
  const supportedCollars = product?.collarOptions || [];
  const supportedFits = product?.fits || ["Athletic Fit"];
  const supportedSizes = product?.sizes || ["XS", "S", "M", "L", "XL", "XXL"];

  const compactCurrent = {
    sport: sportConfig?.name,
    product: product?.name,
    garmentType: product?.garmentType,
    colours: currentDesign?.colours || {},
    patternId: currentDesign?.patternId,
    sleeveStyle: currentDesign?.sleeveStyle,
    collarStyle: currentDesign?.collarStyle,
    fit: currentDesign?.fit,
    fabric: currentDesign?.fabric,
    size: currentDesign?.size,
    text: {
      teamName: currentDesign?.text?.teamName || "",
      playerName: currentDesign?.text?.playerName || "",
      playerNumber: currentDesign?.text?.playerNumber || "",
      colour: currentDesign?.text?.colour || "#FFFFFF"
    },
    uploadedLogoCount: Array.isArray(currentDesign?.logos) ? currentDesign.logos.length : 0
  };

  const recentHistory = (conversationHistory || [])
    .slice(-6)
    .map((m) => `${m.role === "assistant" ? "AI" : "User"}: ${String(m.content || "").slice(0, 300)}`)
    .join("\n");

  const systemInstruction = `You are the Sportify India AI 3D Sportswear Design Assistant.
Convert the customer's natural-language design instruction (in English, Tamil, Tanglish, Hindi, Bengali, Marathi, or Telugu) into a PARTIAL JSON update for the active 3D garment.

CRITICAL RULES:
1. PARTIAL MODIFICATIONS ONLY: Only include properties in colours/patternId/sleeveStyle/collarStyle/fit/fabric/size/text that the customer asked to change or that naturally belong to a complete new theme they requested. NEVER reset unrelated fields.
2. INCREMENTAL REFINEMENT: Consider the CURRENT DESIGN STATE. For example, if current body colour is #1D4ED8 and the user says "make the blue slightly darker", return a darker shade like #0A2463. If user says "remove stripes", set patternId to "solid".
3. STRICT ALLOWLISTS for the active garment (${sportConfig?.name} - ${product?.name}, garmentType=${product?.garmentType}):
   - Allowed patternId values: ${supportedPatterns.join(", ")} (all UV patterns: ${ALLOWED_PATTERN_IDS.join(", ")})
   - Allowed sleeveStyle values: ${supportedSleeves.length > 0 ? supportedSleeves.join(", ") : "NONE (do not set sleeveStyle; explain in unsupportedRequests if requested)"}
   - Allowed collarStyle values: ${supportedCollars.length > 0 ? supportedCollars.join(", ") : "NONE (do not set collarStyle; explain in unsupportedRequests if requested)"}
   - Allowed fit values: ${supportedFits.join(", ")}
   - Allowed fabric values: ${supportedFabrics.join(", ")}
   - Allowed size values: ${supportedSizes.join(", ")}
   - Use accurate 6-digit hex codes (#RRGGBB) for colours (e.g. Royal Blue #1D4ED8, Navy #0D1B2A, Saffron Orange #FF671F, India Green #046A38, Gold #D4AF37, Black #111827, White #FFFFFF, Crimson Red #DC2626).
   - For patterns that render accent shapes using secondary colour (stripes, diagonal, speedlines, honeycomb), set colours.secondary (e.g. white stripes -> colours.secondary: "#FFFFFF").
   - For "sleeves" colour changes, set BOTH colours.leftSleeve and colours.rightSleeve.
4. NEVER fabricate uploaded logos. Only set logoPlacementRequest if uploadedLogoCount > 0 (left chest = front x:64 y:34, center chest = front x:50 y:36, upper back = back x:50 y:24). If uploadedLogoCount === 0 and user asks to place their logo, add a helpful note in unsupportedRequests.
5. Reply in ${langInfo.style} inside assistantMessage.`;

  const promptPayload = `ACTIVE GARMENT CONSTRAINTS:
Sport: ${sportConfig?.name} (${sportConfig?.slug})
Garment: ${product?.name} (${product?.id}, type: ${product?.garmentType})

CURRENT DESIGN STATE:
${JSON.stringify(compactCurrent, null, 2)}

${recentHistory ? `RECENT DESIGN CONVERSATION:\n${recentHistory}\n` : ""}
CUSTOMER DESIGN REQUEST:
${userPrompt}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: promptPayload,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: DESIGN_RESPONSE_SCHEMA,
        abortSignal: controller.signal
      }
    });

    const parsed = JSON.parse((response.text || "{}").trim());
    const validated = validateAndBuildDesignPatch({
      aiResult: parsed,
      sportConfig,
      product,
      currentDesign
    });

    return {
      assistantMessage:
        String(parsed.assistantMessage || "").trim() ||
        "Updated your 3D garment preview.",
      ...validated
    };
  } catch (err) {
    throw formatGeminiError(err);
  } finally {
    clearTimeout(timeout);
  }
}
