-- Additive Migration 007: Reconstructed Knowledge Base tables for Disek AI RAG chatbot
-- Matches exact columns queried by server/knowledgeStorage.js, server/adminKnowledgeRoutes.js,
-- server/knowledgeIndexer.js, and server/knowledgeRetrieval.js.
-- Compatible with MySQL 8.0+, TiDB Cloud, and Railway MySQL.

CREATE TABLE IF NOT EXISTS chat_knowledge_sources (
    source_key VARCHAR(64) PRIMARY KEY,
    source_name VARCHAR(150) NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS chat_knowledge_faqs (
    id VARCHAR(64) PRIMARY KEY,
    question VARCHAR(500) NOT NULL,
    answer TEXT NOT NULL,
    sport_slug VARCHAR(100) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kb_faqs_active (is_active, updated_at),
    INDEX idx_kb_faqs_sport (sport_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS chat_knowledge_documents (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    filename VARCHAR(255) NULL,
    sport_slug VARCHAR(100) NULL,
    content LONGTEXT NOT NULL,
    content_hash CHAR(64) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kb_docs_hash (content_hash, sport_slug, is_active),
    INDEX idx_kb_docs_active (is_active, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS chat_knowledge_chunks (
    id VARCHAR(64) PRIMARY KEY,
    source_key VARCHAR(64) NOT NULL,
    document_ref VARCHAR(191) NOT NULL,
    title VARCHAR(255) NOT NULL,
    sport_slug VARCHAR(100) NULL,
    content TEXT NOT NULL,
    content_hash CHAR(64) NOT NULL,
    embedding JSON NULL,
    embedding_model VARCHAR(120) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_kb_chunks_source (source_key),
    INDEX idx_kb_chunks_hash_model (content_hash, embedding_model),
    CONSTRAINT fk_kb_chunks_source
        FOREIGN KEY (source_key)
        REFERENCES chat_knowledge_sources(source_key)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS chat_knowledge_sync_logs (
    id VARCHAR(64) PRIMARY KEY,
    status VARCHAR(32) NOT NULL,
    message VARCHAR(500) NOT NULL,
    document_count INT NOT NULL DEFAULT 0,
    chunk_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_kb_sync_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
