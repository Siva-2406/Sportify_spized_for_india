const ALLOWED_PATTERNS = [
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
  "speedlines",
  "chessboard",
  "target",
  "lightning",
  "tricolour"
];

async function generateDesigns(prompt, sport) {
  const schema = {
    type: "object",
    properties: {
      designs: {
        type: "array",
        minItems: 3,
        maxItems: 3,
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            primaryColor: { type: "string" },
            secondaryColor: { type: "string" },
            pattern: {
              type: "string",
              enum: ALLOWED_PATTERNS
            },
            description: { type: "string" }
          },
          required: [
            "name",
            "primaryColor",
            "secondaryColor",
            "pattern",
            "description"
          ]
        }
      }
    },
    required: ["designs"]
  };

  const response = await fetch(
    "http://127.0.0.1:11434/api/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3.2:3b",
        stream: false,
        format: schema,
        messages: [
          {
            role: "system",
            content: `You are a professional sportswear designer.
Generate exactly 3 distinct jersey designs.
Use valid six-digit hexadecimal colors.
Use only these patterns: ${ALLOWED_PATTERNS.join(", ")}.
Return structured JSON without comments.`
          },
          {
            role: "user",
            content: `Sport: ${sport}\nDesign request: ${prompt}`
          }
        ],
        options: {
          temperature: 0.4,
          num_predict: 1000
        }
      }),
      signal: AbortSignal.timeout(120000)
    }
  );

  if (!response.ok) {
    throw new Error("AI model is unavailable.");
  }

  const data = await response.json();
  const result = JSON.parse(data.message.content);

  const validColor = /^#[0-9A-Fa-f]{6}$/;

  if (
    !Array.isArray(result.designs) ||
    result.designs.length !== 3
  ) {
    throw new Error("Invalid AI design response.");
  }

  for (const design of result.designs) {
    if (
      !design ||
      typeof design.name !== "string" ||
      !design.name.trim() ||
      typeof design.description !== "string" ||
      !validColor.test(design.primaryColor) ||
      !validColor.test(design.secondaryColor) ||
      !ALLOWED_PATTERNS.includes(design.pattern)
    ) {
      throw new Error("Invalid AI design properties.");
    }
  }

  return result.designs;
}

module.exports = { generateDesigns };