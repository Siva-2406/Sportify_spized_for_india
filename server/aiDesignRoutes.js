const { rateLimit } = require("express-rate-limit");
const { getActiveCatalogue } = require("./catalogueService");
const { getAIConfig } = require("./aiConfig");
const SUPPORTED_PATTERNS = [
  // 20 core procedural patterns
  "solid", "stripes", "horizontal", "pinstripes", "diagonal", "chevron",
  "gradient", "radialGradient", "twoToneSplit", "colorBlocks", "checks",
  "argyle", "triangles", "hexagons", "dotted", "wave", "zigzag",
  "camo", "digitalPixel", "brushSplatter",
  // Legacy sport-specific presets (backward compatible)
  "geometric", "honeycomb", "abstract", "grid", "speedlines",
  "chessboard", "target", "lightning", "tricolour"
];

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

function sanitizeDesignChanges(rawChanges = {}, allowedPatterns = SUPPORTED_PATTERNS) {
  const unsupported = [];
  const clean = rawChanges && typeof rawChanges === "object" && !Array.isArray(rawChanges)
    ? { ...rawChanges }
    : {};

  if (clean.patternId && !allowedPatterns.includes(clean.patternId)) {
    delete clean.patternId;
    unsupported.push("Requested pattern is not supported.");
  }

  if (clean.colours && typeof clean.colours === "object") {
    const nextColours = {};
    for (const [zone, val] of Object.entries(clean.colours)) {
      if (typeof val === "string" && HEX_COLOR_RE.test(val.trim())) {
        nextColours[zone] = val.trim().toUpperCase();
      } else {
        unsupported.push(`Ignored invalid colour for ${zone}.`);
      }
    }
    clean.colours = nextColours;
  }

  if (clean.text && typeof clean.text === "object") {
    if (typeof clean.text.playerName === "string") {
      clean.text.playerName = clean.text.playerName.trim().slice(0, 24);
    }
    if (typeof clean.text.playerNumber === "string") {
      clean.text.playerNumber = clean.text.playerNumber.replace(/[^0-9A-Za-z]/g, "").slice(0, 4);
    }
    if (typeof clean.text.teamName === "string") {
      clean.text.teamName = clean.text.teamName.trim().slice(0, 32);
    }
  }

  return { designChanges: clean, unsupported };
}

function registerAIDesignRoutes(app, requireAuth, db) {
  const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    message: {
      message: "Too many AI requests. Please try again later."
    }
  });

  app.post(
    "/api/ai/design/interpret",
    requireAuth,
    aiLimiter,
    async (req, res) => {
      try {
        const {
          sport,
          garmentId,
          userPrompt,
          currentDesign = {},
          conversationHistory = [],
          language = "en"
        } = req.body || {};

        if (
          typeof userPrompt !== "string" ||
          !userPrompt.trim() ||
          userPrompt.length > 1000
        ) {
          return res.status(400).json({
            message: "Enter a valid design prompt."
          });
        }

        const liveCatalogue = await getActiveCatalogue(db);

        const product = liveCatalogue.find(
          (p) => p.id === garmentId && p.sportSlug === sport
        );

        if (!product) {
          return res.status(404).json({
            message: "This sport or garment is currently unavailable."
          });
        }

        if (
          !currentDesign ||
          typeof currentDesign !== "object" ||
          Array.isArray(currentDesign) ||
          !Array.isArray(conversationHistory)
        ) {
          return res.status(400).json({
            message: "Invalid design data."
          });
        }
        const aiConfig = getAIConfig();

        if (!aiConfig.configured) {
          return res.status(503).json({
            code: "AI_NOT_CONFIGURED",
            message:
              "AI Design Assistant is disabled until AI_PROVIDER, GEMINI_API_KEY, and GEMINI_CHAT_MODEL are configured on the server."
          });
        }

        const { interpretDesignPrompt } = await import(
          "./ai/designInterpreter.js"
        );

        const sportConfig = {
          name: product.sport,
          slug: product.sportSlug,
          modelConfig: {
            allowedPatterns: SUPPORTED_PATTERNS
          }
        };

        const result = await interpretDesignPrompt({
          userPrompt: userPrompt.trim(),
          sportConfig,
          product,
          currentDesign,
          conversationHistory: conversationHistory
            .filter(
              (m) =>
                m &&
                ["user", "assistant"].includes(m.role) &&
                typeof m.content === "string"
            )
            .slice(-6)
            .map((m) => ({
              role: m.role,
              content: m.content.slice(0, 300)
            })),
          preferredLanguage: ["en", "ta", "hi", "te", "bn", "mr"]
            .includes(language) ? language : "en"
        });

        const sanitized = sanitizeDesignChanges(
          result.designChanges,
          sportConfig.modelConfig.allowedPatterns
        );
        result.designChanges = sanitized.designChanges;
        result.unsupportedRequests = [
          ...(Array.isArray(result.unsupportedRequests) ? result.unsupportedRequests : []),
          ...sanitized.unsupported
        ];

        return res.json(result);

      } catch (error) {
        console.error("AI design error:", error.name, error.statusCode || "");
        const status = [429, 503].includes(error.statusCode) ? error.statusCode : 503;

        return res.status(status).json({
          code: error.code || "AI_UNAVAILABLE",
          message:
            status === 429
              ? "AI quota reached. Please try again in a minute."
              : "AI Design Assistant is temporarily unavailable."
        });
      }
    }
  );
}

module.exports = { registerAIDesignRoutes, SUPPORTED_PATTERNS, sanitizeDesignChanges };
