-- Additive Migration 008: Seed default knowledge sources for Disek AI chatbot
-- (Renamed from Repo A 007_chat_knowledge.sql; removed hardcoded USE statement for cloud DB compatibility.)

INSERT INTO chat_knowledge_sources
    (source_key, source_name, is_enabled)
VALUES
    ('catalogue', 'Live Product Catalogue', TRUE),
    ('sports', 'Sports and Garment Information', TRUE),
    ('studio', 'Customization Studio Guide', TRUE),
    ('policies', 'Store Policies', FALSE),
    ('faq', 'Frequently Asked Questions', TRUE),
    ('uploaded', 'Uploaded Documents', TRUE)
ON DUPLICATE KEY UPDATE
    source_key = source_key;
