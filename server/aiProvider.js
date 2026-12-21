const { getAIConfig } = require("./aiConfig");

const MAX_SAFE_TOKENS = 1500;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

function createAIError(message, statusCode = 503, code = "AI_ERROR") {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

async function fetchWithRetry(url, options, maxRetries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;
      if (RETRYABLE_STATUSES.has(response.status) && attempt < maxRetries) {
        const delayMs = 400 * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      if (response.status === 429) {
        throw createAIError("AI quota reached. Please try again in a minute.", 429, "AI_QUOTA");
      }
      if (response.status === 401 || response.status === 403) {
        throw createAIError("AI provider authentication failed. Check server API key configuration.", 503, "AI_AUTH");
      }
      throw createAIError(`AI provider request failed (${response.status}).`, 503, "AI_UPSTREAM");
    } catch (err) {
      lastError = err;
      if (err.code && err.code !== "AI_UPSTREAM") throw err;
      if (attempt < maxRetries) {
        const delayMs = 400 * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastError || createAIError("Unable to reach AI provider.", 503, "AI_NETWORK");
}

async function generateAIResponse({
  systemPrompt,
  messages = [],
  schema = null,
  temperature = 0.3,
  maxTokens = 1024
}) {
  const config = getAIConfig();
  const safeMaxTokens = Math.min(MAX_SAFE_TOKENS, Math.max(64, Number(maxTokens) || 1024));

  if (!config.configured) {
    throw createAIError(
      "AI service is not configured. Set AI_PROVIDER, GEMINI_API_KEY, and GEMINI_CHAT_MODEL on the server.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  if (config.provider === "ollama") {
    return generateOllamaResponse(
      config, systemPrompt, messages,
      schema, temperature, safeMaxTokens
    );
  }

  if (config.provider === "gemini") {
    return generateGeminiResponse(
      config, systemPrompt, messages,
      schema, temperature, safeMaxTokens
    );
  }

  throw createAIError("Unsupported AI provider.", 503, "AI_UNSUPPORTED");
}

async function generateOllamaResponse(
  config, systemPrompt, messages,
  schema, temperature, maxTokens
) {
  const baseUrl = (
    process.env.OLLAMA_BASE_URL ||
    "http://127.0.0.1:11434"
  ).replace(/\/+$/, "");

  const response = await fetch(
    `${baseUrl}/api/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          ...messages
        ],
        stream: false,
        ...(schema ? { format: schema } : {}),
        options: {
          temperature,
          num_predict: schema ? maxTokens : 400
        }
      }),
      signal: AbortSignal.timeout(120000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `Ollama request failed: ${response.status}`
    );
  }

  const data = await response.json();
  const text = data.message?.content?.trim();

  if (!text) {
    throw new Error("Ollama returned an empty response.");
  }

  return text;
}

async function generateGeminiResponse(
  config, systemPrompt, messages,
  schema, temperature, maxTokens
) {
  const model = encodeURIComponent(
    config.model.replace(/^models\//, "")
  );

  const contents = messages.map((message) => ({
    role:
      message.role === "assistant"
        ? "model"
        : "user",
    parts: [
      {
        text: String(message.content || "")
      }
    ]
  }));

  const response = await fetchWithRetry(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY.trim()
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          ...(schema
            ? {
                responseMimeType: "application/json",
                responseJsonSchema: schema
              }
            : {})
        }
      }),
      signal: AbortSignal.timeout(30000)
    }
  );

  const data = await response.json();

  const text = data.candidates?.[0]?.content?.parts
    ?.filter((part) => !part.thought)
    .map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}

module.exports = { generateAIResponse, fetchWithRetry, MAX_SAFE_TOKENS };