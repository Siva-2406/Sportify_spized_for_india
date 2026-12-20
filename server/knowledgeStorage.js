function createKnowledgeStorage(db) {

  async function getSources() {
    const [rows] = await db.execute(`
      SELECT
        source_key AS sourceKey,
        source_name AS sourceName,
        is_enabled AS enabled,
        updated_at AS updatedAt
      FROM chat_knowledge_sources
      ORDER BY source_key
    `);

    return rows.map(row => ({
      ...row,
      enabled: Boolean(row.enabled)
    }));
  }

  async function getActiveFAQs() {
    const [rows] = await db.execute(`
      SELECT
        id,
        question,
        answer,
        sport_slug AS sportSlug,
        updated_at AS updatedAt
      FROM chat_knowledge_faqs
      WHERE is_active = TRUE
      ORDER BY updated_at DESC
    `);

    return rows;
  }

  async function getActiveDocuments() {
    const [rows] = await db.execute(`
      SELECT
        id,
        title,
        filename,
        sport_slug AS sportSlug,
        content,
        content_hash AS contentHash,
        updated_at AS updatedAt
      FROM chat_knowledge_documents
      WHERE is_active = TRUE
      ORDER BY updated_at DESC
    `);

    return rows;
  }

  async function getSyncLogs() {
    const [rows] = await db.execute(`
      SELECT
        id,
        status,
        message,
        document_count AS documentCount,
        chunk_count AS chunkCount,
        created_at AS createdAt
      FROM chat_knowledge_sync_logs
      ORDER BY created_at DESC
      LIMIT 40
    `);

    return rows;
  }

  return {
    getSources,
    getActiveFAQs,
    getActiveDocuments,
    getSyncLogs
  };
}

module.exports = { createKnowledgeStorage };