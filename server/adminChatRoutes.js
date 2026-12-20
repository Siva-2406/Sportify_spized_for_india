const {
  isChatbotEnabled,
  setChatbotEnabled
} = require("./settingsService");
const { getAIConfig } = require("./aiConfig");
function registerAdminChatRoutes(
  app,
  db,
  requireAuth,
  requireAdmin
) {
  app.get(
    "/api/admin/chat/stats",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        res.set("Cache-Control", "no-store");

        const [[conversations]] = await db.execute(`
          SELECT
            COUNT(*) AS totalConversations,
            COUNT(DISTINCT user_id) AS uniqueUsers
          FROM chat_conversations
        `);

        const [[messages]] = await db.execute(`
          SELECT
            COUNT(*) AS totalMessages,
            COUNT(CASE WHEN role = 'user'
              THEN 1 END) AS userMessages,
            COUNT(CASE WHEN role = 'assistant'
              THEN 1 END) AS assistantMessages,
            COUNT(CASE WHEN role = 'assistant'
              AND feedback = 'up'
              THEN 1 END) AS helpful,
            COUNT(CASE WHEN role = 'assistant'
              AND feedback = 'down'
              THEN 1 END) AS unhelpful
          FROM chat_messages
        `);

        const [activity] = await db.execute(`
          SELECT
            DATE_FORMAT(created_at, '%Y-%m-%d') AS date,
            COUNT(*) AS messages
          FROM chat_messages
          WHERE created_at >= CURDATE() - INTERVAL 6 DAY
          GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
          ORDER BY date ASC
        `);

        const helpful = Number(messages.helpful);
        const unhelpful = Number(messages.unhelpful);
        const totalFeedback = helpful + unhelpful;

        const satisfactionRate = totalFeedback
          ? Math.round((helpful / totalFeedback) * 100)
          : null;
        const enabled = await isChatbotEnabled(db);
        const aiConfig = getAIConfig();
        const aiConfigured = enabled && aiConfig.configured;

        res.json({
          overview: {
            totalConversations: Number(
              conversations.totalConversations
            ),
            uniqueUsers: Number(
              conversations.uniqueUsers
            ),
            totalMessages: Number(messages.totalMessages),
            userMessages: Number(messages.userMessages),
            assistantMessages: Number(
              messages.assistantMessages
            ),
            helpful,
            unhelpful,
            totalFeedback,
            satisfactionRate
          },
          activity,
          service: {
            botName: "Disek",
            enabled,
            provider: aiConfig.provider,
            model: aiConfig.model,
            aiConfigured
          }
        });
      } catch (error) {
        console.error(
          "Admin chat statistics error:",
          error.name
        );

        res.status(500).json({
          message: "Unable to load chatbot statistics."
        });
      }
    }
  );

  app.patch(
    "/api/admin/chat/settings",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { enabled } = req.body || {};

        if (typeof enabled !== "boolean") {
          return res.status(400).json({
            message: "Enabled must be a boolean."
          });
        }

        const updated = await setChatbotEnabled(
          db,
          enabled
        );

        res.json({
          success: true,
          enabled: updated,
          message: updated
            ? "Disek chatbot enabled."
            : "Disek chatbot disabled."
        });

      } catch (error) {
        console.error(
          "Chatbot settings error:",
          error.name
        );

        res.status(500).json({
          message: "Unable to update chatbot settings."
        });
      }
    }
  );
}

module.exports = { registerAdminChatRoutes };