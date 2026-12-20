const { rateLimit } = require("express-rate-limit");
const { getActiveCatalogue } = require("./catalogueService");
const { getAIConfig } = require("./aiConfig");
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
            message: "AI service is not configured yet."
          });
        }

        const { interpretDesignPrompt } = await import(
          "./ai/designInterpreter.js"
        );

        const sportConfig = {
          name: product.sport,
          slug: product.sportSlug,
          modelConfig: {
            allowedPatterns: [
              "solid", "stripes", "horizontal",
              "diagonal", "gradient", "geometric",
              "honeycomb", "abstract", "dotted", "camo", "wave",
              "grid", "speedlines", "chessboard",
              "target", "lightning", "tricolour"
            ]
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

        if (
          result.designChanges?.patternId &&
          !sportConfig.modelConfig.allowedPatterns.includes(
            result.designChanges.patternId
          )
        ) {
          delete result.designChanges.patternId;
          result.unsupportedRequests.push(
            "Requested pattern is not supported."
          );
        }

        return res.json(result);

      } catch (error) {
        console.error("AI design error:", error.name, error.statusCode);

        return res.status(503).json({
          message: "AI Design Assistant is temporarily unavailable."
        });
      }
    }
  );
}

module.exports = { registerAIDesignRoutes };
