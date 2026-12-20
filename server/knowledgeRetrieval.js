const { tokenize } = require("./knowledgeUtils");
const {
  createKnowledgeIndexer
} = require("./knowledgeIndexer");
const {
  getEmbeddingConfig,
  generateEmbedding
} = require("./embeddingProvider");

function cosineSimilarity(a, b) {
  if (
    !Array.isArray(a) ||
    !Array.isArray(b) ||
    a.length === 0 ||
    a.length !== b.length
  ) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    if (
      !Number.isFinite(a[i]) ||
      !Number.isFinite(b[i])
    ) {
      return 0;
    }

    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (!normA || !normB) return 0;

  const similarity =
    dot / (Math.sqrt(normA) * Math.sqrt(normB));

  return Number.isFinite(similarity)
    ? Math.max(0, Math.min(1, similarity))
    : 0;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are",
  "i", "me", "my", "you", "your",
  "of", "to", "for", "in", "on",
  "can", "do", "does", "how",
  "what", "which", "and", "or"
]);

function lexicalScore(query, content) {
  const queryTokens = [
    ...new Set(
      tokenize(query).filter(
        token => !STOP_WORDS.has(token)
      )
    )
  ];

  if (!queryTokens.length) return 0;

  const contentTokens = new Set(
    tokenize(content)
  );

  let matches = 0;

  for (const token of queryTokens) {
    if (contentTokens.has(token)) {
      matches++;
    }
  }

  return matches / queryTokens.length;
}

function parseEmbedding(value) {
  try {
    const vector =
      typeof value === "string"
        ? JSON.parse(value)
        : value;

    if (
      Array.isArray(vector) &&
      vector.length > 0 &&
      vector.every(Number.isFinite) &&
      vector.some(value => value !== 0)
    ) {
      return vector;
    }

    return null;

  } catch {
    return null;
  }
}
function createKnowledgeRetrieval(db) {
  const indexer = createKnowledgeIndexer(db);

  async function getActiveChunks() {
    const [rows] = await db.execute(`
      SELECT
        c.id,
        c.source_key AS sourceKey,
        c.document_ref AS documentRef,
        c.title,
        c.sport_slug AS sportSlug,
        c.content,
        c.content_hash AS contentHash,
        c.embedding,
        c.embedding_model AS embeddingModel
      FROM chat_knowledge_chunks c
      INNER JOIN chat_knowledge_sources s
        ON c.source_key = s.source_key
      WHERE s.is_enabled = TRUE
    `);
  
    const documents = await indexer.collectDocuments();
    const currentChunks = indexer.buildChunks(documents);
    
    function getChunkKey(chunk) {
      return JSON.stringify([
        chunk.sourceKey,
        chunk.documentRef,
        chunk.contentHash,
        chunk.title,
        chunk.sportSlug || null
      ]);
    }
  
    const validKeys = new Set(
      currentChunks.map(getChunkKey)
    );
  
    return rows.filter(chunk =>
      validKeys.has(getChunkKey(chunk))
    );
  }
  async function retrieveRelevantChunks(query, topK = 6) {
    const question = String(query || "").trim();
  
    if (!question) return [];
  
    const limit = Number.isInteger(topK)
      ? Math.max(1, Math.min(topK, 10))
      : 6;
  
    const chunks = await getActiveChunks();
  
    if (!chunks.length) return [];
  
    const config = getEmbeddingConfig();
  
    let queryVector = null;
  
    const hasCompatibleVectors = chunks.some(
      chunk =>
        chunk.embeddingModel === config.modelKey &&
        parseEmbedding(chunk.embedding) !== null
    );
 
    if (config.configured && hasCompatibleVectors) {
      try {
        queryVector = await generateEmbedding(
          question,
          "query"
        );
      } catch (error) {
        console.warn(
          "Query embedding unavailable. Using lexical search."
        );
      }
    }
  
    const scored = chunks.map(chunk => {
      const lexical = lexicalScore(
        question,
        `${chunk.title}\n${chunk.content}`
      );
  
      const vector =
        chunk.embeddingModel === config.modelKey
          ? parseEmbedding(chunk.embedding)
          : null;

      const canCompare =
        queryVector &&
        vector &&
       queryVector.length === vector.length;
 
      const semantic = canCompare
        ? cosineSimilarity(queryVector, vector)
        : 0;
  
      const score = canCompare
        ? semantic * 0.6 + lexical * 0.4
        : lexical;
   
      return {
        id: chunk.id,
        title: chunk.title,
        sourceKey: chunk.sourceKey,
        documentRef: chunk.documentRef,
        sportSlug: chunk.sportSlug,
        content: chunk.content,
        score,
        lexicalScore: lexical,
        semanticScore: semantic
      };
    });
  
    return scored
      .filter(item => item.score >= 0.2)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => ({
        ...item,
        score: Number(item.score.toFixed(3))
      }));
  }
  return {
    getActiveChunks,
    retrieveRelevantChunks
  };
}
module.exports = {
  cosineSimilarity,
  lexicalScore,
  parseEmbedding,
  createKnowledgeRetrieval
};