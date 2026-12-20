const crypto = require("crypto");
const { computeHash } = require("./knowledgeUtils");
const {
  createKnowledgeStorage
} = require("./knowledgeStorage");

const {
  createKnowledgeIndexer
} = require("./knowledgeIndexer");

const {
  getEmbeddingConfig
} = require("./embeddingProvider");

function registerAdminKnowledgeRoutes(
  app,
  db,
  requireAuth,
  requireAdmin
) {
  const storage = createKnowledgeStorage(db);
  const indexer = createKnowledgeIndexer(db);
  app.delete(
    "/api/admin/chat/knowledge/documents/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { id } = req.params;
  
        if (
          !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
        ) {
          return res.status(400).json({
            message: "Invalid document ID."
         });
        }
  
        const [result] = await db.execute(`
          UPDATE chat_knowledge_documents
          SET is_active = FALSE
          WHERE id = ?
            AND is_active = TRUE
        `, [id]);
  
        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Knowledge document not found."
          });
        }

        return res.json({
          success: true,
          requiresSync: true,
          message: "Knowledge document deleted successfully."
        });
  
      } catch (error) {
        console.error(
          "Knowledge document deletion error:",
          error.name
        );
  
        return res.status(500).json({
          message: "Unable to delete knowledge document."
        });
      }
    }
  );
  app.post(
    "/api/admin/chat/knowledge/upload",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const {
          title,
          filename = null,
          sportSlug = null,
          content
        } = req.body || {};
  
        if (
          typeof title !== "string" ||
          title.trim().length < 3 ||
          title.trim().length > 255 ||
          typeof content !== "string" ||
          content.trim().length < 10 ||
          Buffer.byteLength(content, "utf8") > 400 * 1024
        ) {
          return res.status(400).json({
            message: "Enter valid document details. Maximum content size is 400 KB."
          });
        }
  
        if (
          filename !== null &&
          (
            typeof filename !== "string" ||
            filename.length > 255 ||
            !/\.(txt|md|markdown|csv|json)$/i.test(filename)
          )
        ) {
          return res.status(400).json({
            message: "Unsupported document format."
          });
        }
  
        if (
          sportSlug !== null &&
          (
            typeof sportSlug !== "string" ||
            sportSlug.length > 100
          )
        ) {
          return res.status(400).json({
           message: "Invalid sport category."
          });
        }
 
        const normalizedSport =
          sportSlug?.trim() || null;
  
        if (normalizedSport) {
          const [sports] = await db.execute(`
            SELECT sport_slug
            FROM catalog_sports
            WHERE sport_slug = ?
              AND is_active = TRUE
          `, [normalizedSport]);
  
          if (!sports.length) {
            return res.status(400).json({
              message: "Sport category is unavailable."
            });
          }
        }
  
        const cleanContent = content.trim();
        const contentHash = computeHash(cleanContent);
  
        const [existing] = await db.execute(`
          SELECT id
          FROM chat_knowledge_documents
          WHERE content_hash = ?
            AND sport_slug <=> ?
            AND is_active = TRUE
          LIMIT 1
        `, [contentHash, normalizedSport]);
  
        if (existing.length) {
          return res.status(409).json({
            message: "This document already exists."
          });
        }
  
        const id = crypto.randomUUID();
  
        await db.execute(`
          INSERT INTO chat_knowledge_documents (
            id,
            title,
            filename,
            sport_slug,
            content,
            content_hash,
            is_active
          )
          VALUES (?, ?, ?, ?, ?, ?, TRUE)
        `, [
          id,
          title.trim(),
          filename,
          normalizedSport,
          cleanContent,
          contentHash
        ]);
  
        return res.status(201).json({
          success: true,
          requiresSync: true,
          document: {
            id,
            title: title.trim(),
            filename,
            sportSlug: normalizedSport
          },
          message: "Document uploaded. Synchronize knowledge to update Disek."
        });
 
      } catch (error) {
        console.error(
          "Knowledge document upload error:",
          error.name
        );
  
        return res.status(500).json({
          message: "Unable to upload knowledge document."
        });
      }
    }
  );
  app.delete(
    "/api/admin/chat/knowledge/faq/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { id } = req.params;
  
        if (
          !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
        ) {
          return res.status(400).json({
            message: "Invalid FAQ ID."
          });
        }
  
        const [result] = await db.execute(`
          UPDATE chat_knowledge_faqs
          SET is_active = FALSE
          WHERE id = ?
            AND is_active = TRUE
        `, [id]);
  
        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "FAQ not found."
          });
        }
  
        return res.json({
          success: true,
          requiresSync: true,
          message: "FAQ deleted successfully."
        });
  
      } catch (error) {
         console.error(
          "FAQ deletion error:",
          error.name
        );
  
        return res.status(500).json({
          message: "Unable to delete FAQ."
        });
      }
    }
  );
  app.patch(
    "/api/admin/chat/knowledge/faq/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { id } = req.params;
  
        const {
          question,
          answer,
          sportSlug = null
        } = req.body || {};
  
        if (
          typeof question !== "string" ||
          question.trim().length < 5 ||
          question.trim().length > 500 ||
          typeof answer !== "string" ||
          answer.trim().length < 5 ||
          answer.trim().length > 5000
        ) {
          return res.status(400).json({
            message: "Enter a valid question and answer."
          });
        }
  
        if (
          sportSlug !== null &&
          (
            typeof sportSlug !== "string" ||
            sportSlug.length > 100
          )
        ) {
          return res.status(400).json({
            message: "Invalid sport category."
          });
        }
  
        const normalizedSport =
          sportSlug?.trim() || null;
  
        if (normalizedSport) {
          const [sports] = await db.execute(`
            SELECT sport_slug
            FROM catalog_sports
            WHERE sport_slug = ?
              AND is_active = TRUE
          `, [normalizedSport]);
  
          if (!sports.length) {
            return res.status(400).json({
              message: "Sport category is unavailable."
            });
          }
        }
  
        const [result] = await db.execute(`
          UPDATE chat_knowledge_faqs
          SET question = ?,
              answer = ?,
              sport_slug = ?
          WHERE id = ?
            AND is_active = TRUE
        `, [
          question.trim(),
          answer.trim(),
          normalizedSport,
          id
        ]);
  
        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "FAQ not found."
          });
        }
  
        return res.json({
          success: true,
          requiresSync: true,
          faq: {
            id,
            question: question.trim(),
            answer: answer.trim(),
            sportSlug: normalizedSport
          },
          message: "FAQ updated. Synchronize knowledge to refresh the index."
        });
  
      } catch (error) {
        console.error(
          "FAQ update error:",
          error.name
        );
  
        return res.status(500).json({
          message: "Unable to update FAQ."
        });
      }
    }
  );
  app.post(
    "/api/admin/chat/knowledge/faq",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const {
          question,
          answer,
          sportSlug = null
        } = req.body || {};
  
        if (
          typeof question !== "string" ||
          question.trim().length < 5 ||
          question.trim().length > 500 ||
          typeof answer !== "string" ||
          answer.trim().length < 5 ||
          answer.trim().length > 5000
        ) {
          return res.status(400).json({
            message: "Enter a valid question and answer."
          });
        }
  
        if (
          sportSlug !== null &&
          (
            typeof sportSlug !== "string" ||
            sportSlug.length > 100
          )
        ) {
          return res.status(400).json({
            message: "Invalid sport category."
          });
        }
  
        const normalizedSport =
          sportSlug?.trim() || null;
  
        if (normalizedSport) {
          const [sports] = await db.execute(`
            SELECT sport_slug
            FROM catalog_sports
            WHERE sport_slug = ?
              AND is_active = TRUE
          `, [normalizedSport]);
  
          if (!sports.length) {
            return res.status(400).json({
              message: "Sport category is unavailable."
            });
          }
        }
  
        const id = crypto.randomUUID();
 
        await db.execute(`
          INSERT INTO chat_knowledge_faqs (
            id,
            question,
            answer,
            sport_slug,
            is_active
          )
           VALUES (?, ?, ?, ?, TRUE)
        `, [
          id,
          question.trim(),
          answer.trim(),
          normalizedSport
        ]);
  
        return res.status(201).json({
          success: true,
          requiresSync: true,
          faq: {
            id,
            question: question.trim(),
            answer: answer.trim(),
            sportSlug: normalizedSport
          },
          message: "FAQ created. Synchronize knowledge to make it available to Disek."
        });
  
      } catch (error) {
        console.error(
          "FAQ creation error:",
          error.name
        );
   
        return res.status(500).json({
          message: "Unable to create FAQ."
        });
      }
    }
  );
  app.patch(
    "/api/admin/chat/knowledge/sources/:sourceKey",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        const { sourceKey } = req.params;
        const { enabled } = req.body || {};
    
        if (typeof enabled !== "boolean") {
          return res.status(400).json({
            message: "Enabled must be a boolean value."
          });
        }
  
        if (sourceKey === "policies" && enabled) {
          return res.status(400).json({
            message: "Store policies are not configured yet."
          });
        }
  
        const [result] = await db.execute(`
          UPDATE chat_knowledge_sources
          SET is_enabled = ?
          WHERE source_key = ?
        `, [enabled, sourceKey]);
  
        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Knowledge source not found."
          });
        }
   
        return res.json({
          success: true,
          sourceKey,
          enabled,
          requiresSync: enabled,
          message: enabled
            ? "Knowledge source enabled. Synchronize to update the index."
            : "Knowledge source disabled."
        });
  
      } catch (error) {
        console.error(
          "Knowledge source update error:",
          error.name
        );
  
        return res.status(500).json({
          message: "Unable to update knowledge source."
        });
      }
    }
  );
  app.post(
    "/api/admin/chat/knowledge/sync",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        if (indexer.isSyncing()) {
          return res.status(409).json({
            success: false,
            message: "Knowledge synchronization is already running."
          });
        }
  
        const syncTask = indexer.syncKnowledge();
  
        syncTask
          .then(result => {
            if (!result.success) {
              console.warn(
                "Knowledge synchronization failed:",
                result.status
              );
            }
          })
          .catch(error => {
            console.error(
              "Knowledge synchronization error:",
              error.name
            );
          });

        return res.status(202).json({
          success: true,
          syncing: true,
          message: "Knowledge synchronization started."
        });
  
      } catch (error) {
        console.error(
          "Knowledge sync request error:",
          error.name
        );
  
        return res.status(500).json({
          success: false,
          message: "Unable to start knowledge synchronization."
        });
      }
    }
  );
  app.get(
    "/api/admin/chat/knowledge",
    requireAuth,
    requireAdmin,
    async (req, res) => {
      try {
        res.set("Cache-Control", "no-store");

        const config = getEmbeddingConfig();

        const [
          sources,
          faqs,
          documents,
          syncLogs,
          chunkResult
        ] = await Promise.all([
          storage.getSources(),
          storage.getActiveFAQs(),
          storage.getActiveDocuments(),
          storage.getSyncLogs(),

          db.execute(`
            SELECT
              source_key AS sourceKey,
              COUNT(*) AS chunkCount,
              SUM(
                CASE
                  WHEN embedding IS NOT NULL
                    AND embedding_model = ?
                  THEN 1
                  ELSE 0
                END
              ) AS vectorCount
            FROM chat_knowledge_chunks
            GROUP BY source_key
          `, [config.modelKey || null])
        ]);

        const [chunkRows] = chunkResult;

        const sourceStats = sources.map(source => {
          const stats = chunkRows.find(
            row => row.sourceKey === source.sourceKey
          );

          return {
            ...source,
            chunkCount: Number(stats?.chunkCount || 0),
            vectorCount: Number(stats?.vectorCount || 0)
          };
        });

        const enabledSources = sourceStats.filter(
          source => source.enabled
        );

        const chunkCount = enabledSources.reduce(
          (sum, source) => sum + source.chunkCount,
          0
        );

        const vectorCount = enabledSources.reduce(
          (sum, source) => sum + source.vectorCount,
          0
        );

        const lastSuccessfulSync = syncLogs.find(
          log =>
            log.status === "success" ||
            log.status === "partial"
        );

        res.json({
          sources: sourceStats,
          faqs,
          uploadedDocuments: documents.map(doc => ({
            id: doc.id,
            title: doc.title,
            filename: doc.filename,
            sportSlug: doc.sportSlug,
            preview: doc.content.slice(0, 180),
            updatedAt: doc.updatedAt
          })),
          syncLogs,
          chunkCount,
          vectorCount,
          lastSyncedAt:
            lastSuccessfulSync?.createdAt || null,
          syncing: indexer.isSyncing(),
          embeddingConfigured: config.configured,
          embeddingModel: config.modelKey
        });

      } catch (error) {
        console.error(
          "Knowledge overview error:",
          error.name
        );

        res.status(500).json({
          message: "Unable to load knowledge overview."
        });
      }
    }
  );
}

module.exports = {
  registerAdminKnowledgeRoutes
};