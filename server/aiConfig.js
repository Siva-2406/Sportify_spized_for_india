function getAIConfig() {
  const provider = (
    process.env.AI_PROVIDER || "none"
  ).trim().toLowerCase();

  const isProduction =
    process.env.NODE_ENV === "production";

  if (provider === "gemini") {
    const model = (
      process.env.GEMINI_CHAT_MODEL || ""
    ).trim();

    return {
      provider: "gemini",
      model: model || null,
      configured: Boolean(
        process.env.GEMINI_API_KEY?.trim() &&
        model
      )
    };
  }

  if (provider === "ollama") {
    return {
      provider: "ollama",
      model:
        process.env.OLLAMA_MODEL ||
        "llama3.2:3b",
      configured: !isProduction
    };
  }

  return {
    provider: "none",
    model: null,
    configured: false
  };
}

module.exports = { getAIConfig };