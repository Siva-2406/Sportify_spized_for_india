const { getAIConfig } = require("./aiConfig");

function getEmbeddingConfig() {
  const aiConfig = getAIConfig();

  const model =
    aiConfig.provider === "ollama"
      ? process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text"
      : aiConfig.provider === "gemini"
        ? process.env.GEMINI_EMBEDDING_MODEL?.trim()
        : null;

  return {
    provider: aiConfig.provider,
    model: model || null,
    configured: Boolean(aiConfig.configured && model),
    modelKey: model
      ? `${aiConfig.provider}:${model}`
      : null
  };
}

function validateEmbedding(vector) {
  if (
    !Array.isArray(vector) ||
    vector.length === 0 ||
    !vector.every(Number.isFinite) ||
    !vector.some(value => value !== 0)
  ) {
    throw new Error("Invalid embedding response.");
  }

  return vector;
}

async function generateEmbedding(text, task = "document") {
  const config = getEmbeddingConfig();

  if (!config.configured) {
    throw new Error("Embedding provider is not configured.");
  }

  const content = String(text || "").trim();

  if (!content) {
    throw new Error("Embedding input cannot be empty.");
  }

  if (config.provider === "ollama") {
    const baseUrl = (
      process.env.OLLAMA_BASE_URL ||
      "http://127.0.0.1:11434"
    ).replace(/\/+$/, "");

    const prefix =
      task === "query"
        ? "search_query: "
        : "search_document: ";

    const response = await fetch(`${baseUrl}/api/embed`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.model,
        input: prefix + content
      }),
      signal: AbortSignal.timeout(30000)
    });

    if (!response.ok) {
      throw new Error(
        `Ollama embedding failed: ${response.status}`
      );
    }

    const data = await response.json();

    return validateEmbedding(data.embeddings?.[0]);
  }

  if (config.provider === "gemini") {
    const model = config.model.replace(/^models\//, "");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:embedContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY.trim()
        },
        body: JSON.stringify({
          model: `models/${model}`,
          content: {
            parts: [{ text: content }]
          },
          taskType:
            task === "query"
              ? "RETRIEVAL_QUERY"
              : "RETRIEVAL_DOCUMENT"
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    if (!response.ok) {
      throw new Error(
        `Gemini embedding failed: ${response.status}`
      );
    }

    const data = await response.json();

    return validateEmbedding(data.embedding?.values);
  }

  throw new Error("Unsupported embedding provider.");
}

module.exports = {
  getEmbeddingConfig,
  generateEmbedding
};