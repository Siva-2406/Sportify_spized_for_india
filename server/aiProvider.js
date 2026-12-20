const { getAIConfig } = require("./aiConfig");

async function generateAIResponse({
  systemPrompt,
  messages = [],
  schema = null,
  temperature = 0.3,
  maxTokens = 1024
}) {
  const config = getAIConfig();

  if (!config.configured) {
    throw new Error("AI provider is not configured.");
  }

  if (config.provider === "ollama") {
    return generateOllamaResponse(
      config, systemPrompt, messages,
      schema, temperature, maxTokens
    );
  }

  if (config.provider === "gemini") {
    return generateGeminiResponse(
      config, systemPrompt, messages,
      schema, temperature, maxTokens
    );
  }

  throw new Error("Unsupported AI provider.");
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

  const response = await fetch(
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

  if (!response.ok) {
    throw new Error(
      `Gemini request failed: ${response.status}`
    );
  }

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

module.exports = { generateAIResponse };