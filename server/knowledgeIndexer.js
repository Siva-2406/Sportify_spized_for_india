const crypto = require("crypto");
const { getActiveCatalogue } = require("./catalogueService");
const { createKnowledgeStorage } = require("./knowledgeStorage");
const { computeHash, chunkText } = require("./knowledgeUtils");
const {
    getEmbeddingConfig,
    generateEmbedding
} = require("./embeddingProvider");
const { buildStaticKnowledgeDocuments } = require("./disekKnowledgeBase");
const MAX_KNOWLEDGE_CHUNKS = 1500;
const MAX_EMBEDDING_FAILURES = 3;
const MAX_EMBEDDING_TIME_MS = 180000;
function createKnowledgeIndexer(db) {
    const storage = createKnowledgeStorage(db);
    let syncInProgress = false;
    async function collectDocuments() {
        const sources = await storage.getSources();

        const enabledSources = new Set(
            sources
                .filter(source => source.enabled)
                .map(source => source.sourceKey)
        );

        const documents = [];
        const products =
            enabledSources.has("catalogue") ||
                enabledSources.has("sports")
                ? await getActiveCatalogue(db)
                : [];
        if (enabledSources.has("sports")) {
            const sports = new Map();

            for (const product of products) {
                const slug = product.sportSlug;

                if (!slug) continue;

                if (!sports.has(slug)) {
                    sports.set(slug, {
                        name: product.sportName || product.sport || slug,
                        products: []
                    });
                }

                sports.get(slug).products.push(product);
            }

            for (const [slug, sport] of sports) {
                const garmentDetails = sport.products.map(product =>
                    [
                        `Product: ${product.name}`,
                        `Garment: ${product.garmentLabel || product.garmentType || ""}`,
                        `Sizes: ${(product.sizes || []).join(", ")}`,
                        `Fabric: ${product.defaultFabric || ""}`,
                        `Fits: ${(product.fits || []).join(", ")}`,
                        `Collars: ${(product.collarOptions || []).join(", ")}`,
                        `Sleeves: ${(product.sleeveOptions || []).join(", ")}`
                    ].join(". ")
                );

                documents.push({
                    sourceKey: "sports",
                    documentRef: `sport:${slug}`,
                    title: `${sport.name} Sportswear Category`,
                    sportSlug: slug,
                    content: [
                        `Sport: ${sport.name}`,
                        `Category page: /sports/${slug}`,
                        `Available garments: ${sport.products.length}`,
                        ...garmentDetails
                    ].join("\n")
                });
            }
        }
        if (enabledSources.has("catalogue")) {
            for (const product of products) {
                documents.push({
                    sourceKey: "catalogue",
                    documentRef: `product:${product.id}`,
                    title: product.name,
                    sportSlug: product.sportSlug,
                    content: [
                        `Product: ${product.name}`,
                        `Sport: ${product.sport}`,
                        `Garment: ${product.garmentType || ""}`,
                        `Product ID: ${product.id}`
                    ].join("\n")
                });
            }
        }
        if (enabledSources.has("studio")) {
            const studioGuides = [
                {
                    key: "getting-started",
                    title: "Getting Started with Customization",
                    content: [
                        "Select a sport and an available garment.",
                        "Open the customization studio.",
                        "Choose garment colours and supported patterns.",
                        "Preview your design before adding it to the cart."
                    ].join("\n")
                },
                {
                    key: "garment-options",
                    title: "Garment Customization Options",
                    content: [
                        "Customization options depend on the selected garment.",
                        "Available options may include body colours, sleeve colours, collar colours and patterns.",
                        "Select supported fabric, fit, sleeve style and size.",
                        "Check the selected product for available options."
                    ].join("\n")
                },
                {
                    key: "personalization",
                    title: "Names, Numbers and Team Logos",
                    content: [
                        "Personalize supported garments with player names and jersey numbers.",
                        "Upload team logos using the available logo controls.",
                        "Adjust logo placement and preview the design.",
                        "Use the team roster feature for multiple players."
                    ].join("\n")
                },
                {
                    key: "design-library",
                    title: "Saving and Managing Designs",
                    content: [
                        "Signed-in customers can save designs to their design library.",
                        "Customers can reopen, edit, duplicate or delete saved designs.",
                        "Saved designs can be submitted for admin review.",
                        "Designs requiring changes can be revised and resubmitted."
                    ].join("\n")
                },
                {
                    key: "checkout",
                    title: "Customized Garment Checkout",
                    content: [
                        "Select the required size and quantity.",
                        "Review customization details before adding garments to the cart.",
                        "Current product prices and customization charges are calculated by the store.",
                        "Review the final checkout total before placing an order."
                    ].join("\n")
                }
            ];

            for (const guide of studioGuides) {
                documents.push({
                    sourceKey: "studio",
                    documentRef: `studio:${guide.key}`,
                    title: guide.title,
                    sportSlug: null,
                    content: guide.content
                });
            }
        }
        if (enabledSources.has("faq")) {
            const faqs = await storage.getActiveFAQs();

            for (const faq of faqs) {
                documents.push({
                    sourceKey: "faq",
                    documentRef: `faq:${faq.id}`,
                    title: faq.question.slice(0, 255),
                    sportSlug: faq.sportSlug,
                    content: `Question: ${faq.question}\nAnswer: ${faq.answer}`
                });
            }
        }

        if (enabledSources.has("uploaded")) {
            const uploaded = await storage.getActiveDocuments();

            for (const doc of uploaded) {
                documents.push({
                    sourceKey: "uploaded",
                    documentRef: `document:${doc.id}`,
                    title: doc.title,
                    sportSlug: doc.sportSlug,
                    content: doc.content
                });
            }
        }

        // Verified website routes, policies, size guide & team/bulk guides
        for (const doc of buildStaticKnowledgeDocuments()) {
            if (enabledSources.has(doc.sourceKey)) {
                documents.push(doc);
            }
        }

        return documents;
    }

    function buildChunks(documents) {
        const chunks = [];
        const seen = new Set();

        for (const doc of documents) {
            const parts = chunkText(doc.content);

            for (const content of parts) {
                const contentHash = computeHash(content);

                const uniqueKey = [
                    doc.sourceKey,
                    doc.documentRef,
                    contentHash
                ].join(":");

                if (seen.has(uniqueKey)) continue;

                seen.add(uniqueKey);

                chunks.push({
                    id: crypto.randomUUID(),
                    sourceKey: doc.sourceKey,
                    documentRef: doc.documentRef,
                    title: doc.title,
                    sportSlug: doc.sportSlug || null,
                    content,
                    contentHash
                });
            }
        }

        return chunks;
    }
    async function getEmbeddingCache(modelKey) {
        const cache = new Map();

        if (!modelKey) return cache;

        const [rows] = await db.execute(`
      SELECT
        content_hash AS contentHash,
        embedding
      FROM chat_knowledge_chunks
      WHERE embedding_model = ?
        AND embedding IS NOT NULL
    `, [modelKey]);

        for (const row of rows) {
            try {
                const vector =
                    typeof row.embedding === "string"
                        ? JSON.parse(row.embedding)
                        : row.embedding;

                if (
                    Array.isArray(vector) &&
                    vector.length > 0 &&
                    vector.every(Number.isFinite) &&
                    vector.some(value => value !== 0)
                ) {
                    cache.set(row.contentHash, vector);
                }
            } catch {
                // Ignore invalid cached embeddings.
            }
        }

        return cache;
    }
    async function attachEmbeddings(chunks) {
        const config = getEmbeddingConfig();
        const embeddingAllowed =
            config.configured &&
            config.modelKey.startsWith("ollama:");
        const cache = await getEmbeddingCache(
            embeddingAllowed ? config.modelKey : null
        );

        let generated = 0;
        let reused = 0;
        let failed = 0;
        let skipped = 0;
        let consecutiveFailures = 0;

        const startedAt = Date.now();

        for (const chunk of chunks) {
            chunk.embedding = null;
            chunk.embeddingModel = null;

            if (!embeddingAllowed) {
                skipped++;
                continue;
            }

            const cachedVector = cache.get(chunk.contentHash);

            if (cachedVector) {
                chunk.embedding = cachedVector;
                chunk.embeddingModel = config.modelKey;
                reused++;
                continue;
            }

            const timeExceeded =
                Date.now() - startedAt >= MAX_EMBEDDING_TIME_MS;

            if (
                consecutiveFailures >= MAX_EMBEDDING_FAILURES ||
                timeExceeded
            ) {
                skipped++;
                continue;
            }

            try {
                const vector = await generateEmbedding(
                    chunk.content,
                    "document"
                );

                cache.set(chunk.contentHash, vector);

                chunk.embedding = vector;
                chunk.embeddingModel = config.modelKey;

                generated++;
                consecutiveFailures = 0;

            } catch (error) {
                failed++;
                consecutiveFailures++;

                console.warn(
                    "Knowledge embedding failed:",
                    error.name
                );
            }
        }

        return {
            chunks,
            generated,
            reused,
            failed,
            skipped
        };
    }
    async function replaceKnowledgeChunks(chunks) {
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            await connection.execute(`
        DELETE FROM chat_knowledge_chunks
      `);
            for (const chunk of chunks) {
                await connection.execute(`
          INSERT INTO chat_knowledge_chunks (
            id,
            source_key,
            document_ref,
            title,
            sport_slug,
            content,
            content_hash,
            embedding,
            embedding_model
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
                    chunk.id,
                    chunk.sourceKey,
                    chunk.documentRef,
                    chunk.title,
                    chunk.sportSlug,
                    chunk.content,
                    chunk.contentHash,
                    chunk.embedding
                        ? JSON.stringify(chunk.embedding)
                        : null,
                    chunk.embeddingModel
                ]);
            }
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
    async function writeSyncLog(
        status,
        message,
        documentCount = 0,
        chunkCount = 0
    ) {
        await db.execute(`
        INSERT INTO chat_knowledge_sync_logs (
          id,
          status,
          message,
          document_count,
          chunk_count
        )
        VALUES (?, ?, ?, ?, ?)
      `, [
            crypto.randomUUID(),
            status,
            message,
            documentCount,
            chunkCount
        ]);
    }
    async function syncKnowledge() {
        if (syncInProgress) {
            return {
                success: false,
                status: "busy",
                message: "Knowledge synchronization is already running."
            };
        }

        syncInProgress = true;

        let documentCount = 0;
        let chunkCount = 0;
        let committed = false;

        try {
            const documents = await collectDocuments();
            documentCount = documents.length;

            const chunks = buildChunks(documents);
            chunkCount = chunks.length;
            if (chunkCount > MAX_KNOWLEDGE_CHUNKS) {
                throw new Error(
                    "Knowledge index exceeds the maximum chunk limit."
                );
            }
            const result = await attachEmbeddings(chunks);

            await replaceKnowledgeChunks(result.chunks);
            committed = true;

            const vectorCount = result.chunks.filter(
                chunk => chunk.embedding !== null
            ).length;

            const status =
                vectorCount < chunkCount
                    ? "partial"
                    : "success";

            const message =
                `Indexed ${documentCount} documents and ` +
                `${chunkCount} chunks. ` +
                `Generated: ${result.generated}, ` +
                `Reused: ${result.reused}, ` +
                `Failed: ${result.failed}, ` +
                `Skipped: ${result.skipped}.`;
            let logSaved = true;

            try {
                await writeSyncLog(
                    status,
                    message,
                    documentCount,
                    chunkCount
                );
            } catch {
                logSaved = false;
                console.warn("Knowledge sync log could not be saved.");
            }

            return {
                success: true,
                status,
                message,
                documentCount,
                chunkCount,
                vectorCount,
                generated: result.generated,
                reused: result.reused,
                failed: result.failed,
                skipped: result.skipped,
                logSaved
            };

        } catch (error) {
            console.error("Knowledge sync failed:", error.name);

            try {
                await writeSyncLog(
                    "failed",
                    "Knowledge synchronization failed.",
                    documentCount,
                    chunkCount
                );
            } catch {
                console.warn("Failed to save knowledge sync log.");
            }

            return {
                success: false,
                status: "failed",
                message: committed
                    ? "Index updated, but synchronization reporting failed."
                    : "Knowledge synchronization failed."
            };

        } finally {
            syncInProgress = false;
        }
    }

    function isSyncing() {
        return syncInProgress;
    }

    return {
        collectDocuments,
        buildChunks,
        syncKnowledge,
        isSyncing
    };
}

module.exports = { createKnowledgeIndexer };