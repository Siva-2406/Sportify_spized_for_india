const crypto = require("crypto");

function computeHash(content) {
  return crypto
    .createHash("sha256")
    .update(String(content))
    .digest("hex");
}

function chunkText(content, maxLength = 680, overlap = 90) {
  const text = String(content || "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return [];

  if (
    !Number.isInteger(maxLength) ||
    !Number.isInteger(overlap) ||
    maxLength <= 0 ||
    overlap < 0 ||
    overlap >= maxLength
  ) {
    throw new Error("Invalid chunk configuration.");
  }

  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + maxLength, text.length);

    if (end < text.length) {
      const boundary = text.lastIndexOf(" ", end);

      if (boundary > start + maxLength / 2) {
        end = boundary;
      }
    }

    const chunk = text.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= text.length) break;

    start = Math.max(start + 1, end - overlap);
  }

  return chunks;
}

function tokenize(text) {
  return String(text || "")
    .normalize("NFC")
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+/gu) || [];
}

module.exports = {
  computeHash,
  chunkText,
  tokenize
};