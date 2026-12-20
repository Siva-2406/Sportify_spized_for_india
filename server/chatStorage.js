const crypto = require("crypto");

function createChatStorage(db) {

  async function createConversation(
    userId,
    title = "New Conversation"
  ) {
    const id = crypto.randomUUID();

    await db.execute(
      `INSERT INTO chat_conversations
       (id, user_id, title)
       VALUES (?, ?, ?)`,
      [id, userId, title.slice(0, 150)]
    );

    return { id, title, messages: [] };
  }

  async function getConversations(userId) {
    const [rows] = await db.execute(
      `SELECT c.id, c.title,
        (SELECT COUNT(*)
         FROM chat_messages m
         WHERE m.conversation_id = c.id)
         AS messageCount
       FROM chat_conversations c
       WHERE c.user_id = ?
       ORDER BY c.updated_at DESC, c.id DESC
       LIMIT 10`,
      [userId]
    );

    return rows;
  }

  function parseJSON(value) {
    if (!value) return [];
    return typeof value === "string"
      ? JSON.parse(value)
      : value;
  }

  async function getConversation(userId, id) {
    const [rows] = await db.execute(
      `SELECT id, title
       FROM chat_conversations
       WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    if (!rows.length) return null;

    const [messages] = await db.execute(
      `SELECT m.*
       FROM chat_messages m
       JOIN chat_conversations c
         ON c.id = m.conversation_id
       WHERE c.id = ? AND c.user_id = ?
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 40`,
      [id, userId]
    );

    return {
      ...rows[0],
      messages: messages.reverse().map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        recommendedProducts:
          parseJSON(m.recommended_products),
        quickActions:
          parseJSON(m.quick_actions),
        createdAt: m.created_at,
        feedback: m.feedback
          ? {
              helpful: m.feedback === "up",
              reason: m.feedback_reason || ""
            }
          : null
      }))
    };
  }

  async function saveExchange(
    userId,
    conversationId,
    userMessage,
    assistantMessage
  ) {
    const conn = await db.getConnection();

    try {
      await conn.beginTransaction();

      const [rows] = await conn.execute(
        `SELECT id FROM chat_conversations
         WHERE id = ? AND user_id = ?
         FOR UPDATE`,
        [conversationId, userId]
      );

      if (!rows.length) {
        throw new Error("Conversation not found");
      }

      await conn.execute(
        `INSERT INTO chat_messages
         (id, conversation_id, role, content)
         VALUES (?, ?, 'user', ?)`,
        [
          crypto.randomUUID(),
          conversationId,
          userMessage
        ]
      );

      await conn.execute(
        `INSERT INTO chat_messages
         (id, conversation_id, role, content,
          recommended_products, quick_actions,
          created_at)
         VALUES (?, ?, 'assistant', ?, ?, ?,
          CURRENT_TIMESTAMP(3) + INTERVAL 1000 MICROSECOND)`,
        [
          assistantMessage.id,
          conversationId,
          assistantMessage.content,
          JSON.stringify(
            assistantMessage.recommendedProducts || []
          ),
          JSON.stringify(
            assistantMessage.quickActions || []
          )
        ]
      );

      await conn.execute(
        `UPDATE chat_conversations
         SET updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND user_id = ?`,
        [conversationId, userId]
      );

      await conn.commit();

    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  async function deleteHistory(userId, id) {
    if (id) {
      await db.execute(
        `DELETE FROM chat_conversations
         WHERE user_id = ? AND id = ?`,
        [userId, id]
      );
    } else {
      await db.execute(
        `DELETE FROM chat_conversations
         WHERE user_id = ?`,
        [userId]
      );
    }
  }

  return {
    createConversation,
    getConversations,
    getConversation,
    saveExchange,
    deleteHistory
  };
}

module.exports = { createChatStorage };