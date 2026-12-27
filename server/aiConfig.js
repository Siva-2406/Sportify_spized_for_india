function getAIConfig() {
  const rawProvider = (process.env.AI_PROVIDER || "").trim().toLowerCase();
  const hasGeminiKey = Boolean((process.env.GEMINI_API_KEY || "").trim());
  const isProduction = process.env.NODE_ENV === "production";

  // Explicit opt-out or Ollama selection
  if (rawProvider === "none") {
    return { provider: "none", model: null, configured: false };
  }

  if (rawProvider === "ollama") {
    return {
      provider: "ollama",
      model: (process.env.OLLAMA_MODEL || "llama3.2:3b").trim(),
      configured: !isProduction
    };
  }

  // Use Gemini when explicitly selected OR automatically when GEMINI_API_KEY is present
  if (rawProvider === "gemini" || (!rawProvider && hasGeminiKey)) {
    const model = (process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash").trim();
    return {
      provider: "gemini",
      model: model || "gemini-2.5-flash",
      configured: hasGeminiKey && Boolean(model)
    };
  }

  return {
    provider: "none",
    model: null,
    configured: false
  };
}

module.exports = { getAIConfig };
