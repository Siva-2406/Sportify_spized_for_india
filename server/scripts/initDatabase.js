/**
 * Idempotent database bootstrap & additive seed script.
 * Safe to run on every deploy (e.g. Railway preDeployCommand):
 * - Creates missing tables with CREATE TABLE IF NOT EXISTS
 * - Adds missing columns ONLY after checking INFORMATION_SCHEMA.COLUMNS
 * - Seeds 15 catalog_sports, chatbot_enabled setting, 6 chat_knowledge_sources,
 *   and 86 catalog_products using ON DUPLICATE KEY UPDATE (preserves existing data!)
 * - NEVER creates demo/admin users or drops/overwrites any data.
 */
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const mysql = require("mysql2/promise");
const catalogue = require("../catalogue.json");

function getSslConfig() {
  const flag = String(process.env.DB_SSL || "").trim().toLowerCase();
  if (flag === "true" || flag === "1" || flag === "require") {
    return {
      minVersion: "TLSv1.2",
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false"
    };
  }
  return undefined;
}

async function ensureColumn(conn, dbName, table, column, definition) {
  const [rows] = await conn.execute(
    `SELECT COUNT(*) AS cnt
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, table, column]
  );
  if (Number(rows[0].cnt) === 0) {
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    console.log(`Added missing column ${table}.${column}`);
  }
}

async function main() {
  const dbName = process.env.DB_NAME;
  if (!process.env.DB_HOST || !dbName) {
    console.error("Missing DB_HOST or DB_NAME; skipping database init.");
    process.exit(1);
  }

  let conn;
  try {
    conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: dbName,
      ...(getSslConfig() ? { ssl: getSslConfig() } : {})
    });

    console.log(`Connected to MySQL database "${dbName}". Ensuring schema...`);

    const statements = [
      // Core tables
      `CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NULL,
        role ENUM('customer', 'admin', 'production', 'team', 'support') NOT NULL DEFAULT 'customer',
        google_sub VARCHAR(255) NULL UNIQUE,
        picture_url VARCHAR(512) NULL,
        email_verified BOOLEAN NOT NULL DEFAULT FALSE,
        auth_provider ENUM('local', 'google', 'hybrid') NOT NULL DEFAULT 'local',
        preferred_language VARCHAR(8) NOT NULL DEFAULT 'en',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        last_login_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        customer_details JSON NOT NULL,
        items JSON NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        shipping DECIMAL(10,2) DEFAULT 0,
        total DECIMAL(10,2) NOT NULL,
        payment_method VARCHAR(30) NOT NULL,
        payment_status VARCHAR(30) DEFAULT 'Pending',
        status VARCHAR(30) DEFAULT 'Order Placed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        request_id VARCHAR(64) DEFAULT NULL,
        request_hash CHAR(64) DEFAULT NULL,
        order_reference VARCHAR(64) NULL,
        discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        courier_partner VARCHAR(100) NULL,
        tracking_number VARCHAR(100) NULL,
        expected_delivery_date DATE NULL,
        cancellation_reason VARCHAR(255) NULL,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_order_request (user_id, request_id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS order_status_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) NOT NULL,
        stage VARCHAR(50) NOT NULL,
        status VARCHAR(30) NOT NULL,
        note VARCHAR(255) NULL,
        changed_by_user_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_order_history_order_id (order_id),
        CONSTRAINT fk_order_history_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) NOT NULL,
        provider VARCHAR(40) NOT NULL,
        provider_order_id VARCHAR(120) NULL,
        transaction_id VARCHAR(120) NULL,
        amount DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        status VARCHAR(30) NOT NULL DEFAULT 'Pending',
        paid_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_payments_order_id (order_id),
        CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Catalogue
      `CREATE TABLE IF NOT EXISTS catalog_products (
        product_id VARCHAR(150) NOT NULL,
        name VARCHAR(255) NOT NULL,
        sport_slug VARCHAR(100) NOT NULL,
        garment_type VARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        product_data JSON NOT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (product_id),
        KEY idx_catalog_sport (sport_slug),
        KEY idx_catalog_active (is_active),
        CONSTRAINT catalog_products_chk_1 CHECK (price >= 0)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS catalog_sports (
        sport_slug VARCHAR(100) NOT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (sport_slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Chat
      `CREATE TABLE IF NOT EXISTS chat_conversations (
        id VARCHAR(36) PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_chat_user (user_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS chat_messages (
        id VARCHAR(36) PRIMARY KEY,
        conversation_id VARCHAR(36) NOT NULL,
        role ENUM('user', 'assistant') NOT NULL,
        content TEXT NOT NULL,
        recommended_products JSON,
        quick_actions JSON,
        feedback ENUM('up', 'down') DEFAULT NULL,
        feedback_reason VARCHAR(200) DEFAULT NULL,
        created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3),
        INDEX idx_chat_messages (conversation_id, created_at),
        FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Reviews
      `CREATE TABLE IF NOT EXISTS product_reviews (
        id VARCHAR(64) PRIMARY KEY,
        user_id INT NOT NULL,
        product_id VARCHAR(150) NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        sport_slug VARCHAR(100) NOT NULL,
        sport_name VARCHAR(100) NOT NULL,
        rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
        title VARCHAR(120) NOT NULL,
        comment TEXT NOT NULL,
        fit_feedback ENUM('runs_small', 'true_to_size', 'runs_large') NULL,
        verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
        status ENUM('approved', 'pending', 'hidden', 'rejected') NOT NULL DEFAULT 'pending',
        helpful_count INT NOT NULL DEFAULT 0,
        report_count INT NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_product_review (user_id, product_id),
        INDEX idx_reviews_sport_status (sport_slug, status, created_at),
        INDEX idx_reviews_product_status (product_id, status, created_at),
        CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS review_photos (
        id VARCHAR(64) PRIMARY KEY,
        review_id VARCHAR(64) NOT NULL,
        image_data LONGTEXT NOT NULL,
        sort_order TINYINT NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_review_photos_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS review_helpful_votes (
        review_id VARCHAR(64) NOT NULL,
        user_id INT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (review_id, user_id),
        CONSTRAINT fk_review_votes_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE,
        CONSTRAINT fk_review_votes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS review_reports (
        id VARCHAR(64) PRIMARY KEY,
        review_id VARCHAR(64) NOT NULL,
        reporter_user_id INT NOT NULL,
        reason VARCHAR(200) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_review_reporter (review_id, reporter_user_id),
        CONSTRAINT fk_review_reports_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE,
        CONSTRAINT fk_review_reports_user FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS review_moderation_logs (
        id VARCHAR(64) PRIMARY KEY,
        review_id VARCHAR(64) NOT NULL,
        admin_user_id INT NULL,
        previous_status VARCHAR(24) NOT NULL,
        new_status VARCHAR(24) NOT NULL,
        note VARCHAR(255) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_review_moderation_review (review_id),
        INDEX idx_review_moderation_date (created_at),
        CONSTRAINT fk_review_mod_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Custom designs
      `CREATE TABLE IF NOT EXISTS custom_designs (
        design_id VARCHAR(64) PRIMARY KEY,
        user_id INT NOT NULL,
        product_id VARCHAR(150) NOT NULL,
        title VARCHAR(150) NOT NULL,
        design_data JSON NOT NULL,
        preview_data LONGTEXT NULL,
        review_status ENUM('draft','pending','approved','revision_requested') NOT NULL DEFAULT 'draft',
        review_version INT UNSIGNED NOT NULL DEFAULT 0,
        review_notes VARCHAR(1000) NULL,
        reviewed_by INT NULL,
        submitted_at DATETIME NULL,
        reviewed_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_design_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_design_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_design_user (user_id, updated_at),
        INDEX idx_design_status (review_status, submitted_at),
        INDEX idx_design_product (product_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS design_review_logs (
        id VARCHAR(64) PRIMARY KEY,
        design_id VARCHAR(64) NOT NULL,
        admin_user_id INT NULL,
        previous_status VARCHAR(30) NOT NULL,
        new_status VARCHAR(30) NOT NULL,
        notes VARCHAR(1000) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_design_log_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_design_log (design_id, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // App settings
      `CREATE TABLE IF NOT EXISTS app_settings (
        setting_key VARCHAR(100) PRIMARY KEY,
        setting_value VARCHAR(255) NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Knowledge base (reconstructed migration 007)
      `CREATE TABLE IF NOT EXISTS chat_knowledge_sources (
        source_key VARCHAR(64) PRIMARY KEY,
        source_name VARCHAR(150) NOT NULL,
        is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS chat_knowledge_faqs (
        id VARCHAR(64) PRIMARY KEY,
        question VARCHAR(500) NOT NULL,
        answer TEXT NOT NULL,
        sport_slug VARCHAR(100) NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_kb_faqs_active (is_active, updated_at),
        INDEX idx_kb_faqs_sport (sport_slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS chat_knowledge_documents (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        filename VARCHAR(255) NULL,
        sport_slug VARCHAR(100) NULL,
        content LONGTEXT NOT NULL,
        content_hash CHAR(64) NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_kb_docs_hash (content_hash, sport_slug, is_active),
        INDEX idx_kb_docs_active (is_active, updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS chat_knowledge_chunks (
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
        CONSTRAINT fk_kb_chunks_source FOREIGN KEY (source_key) REFERENCES chat_knowledge_sources(source_key) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS chat_knowledge_sync_logs (
        id VARCHAR(64) PRIMARY KEY,
        status VARCHAR(32) NOT NULL,
        message VARCHAR(500) NOT NULL,
        document_count INT NOT NULL DEFAULT 0,
        chunk_count INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_kb_sync_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Admin notifications
      `CREATE TABLE IF NOT EXISTS admin_notification_reads (
        admin_user_id INT NOT NULL,
        notification_id VARCHAR(191) NOT NULL,
        read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (admin_user_id, notification_id),
        CONSTRAINT fk_notification_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS admin_notification_preferences (
        admin_user_id INT PRIMARY KEY,
        order_alerts BOOLEAN NOT NULL DEFAULT TRUE,
        review_alerts BOOLEAN NOT NULL DEFAULT TRUE,
        design_alerts BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_notification_preferences_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Audit logs & security events
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id VARCHAR(64) PRIMARY KEY,
        actor_user_id INT NULL,
        actor_email VARCHAR(255) NULL,
        action VARCHAR(120) NOT NULL,
        entity_type VARCHAR(80) NOT NULL,
        entity_id VARCHAR(150) NULL,
        before_summary JSON NULL,
        after_summary JSON NULL,
        ip_address VARCHAR(64) NULL,
        user_agent VARCHAR(255) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_audit_actor (actor_user_id),
        INDEX idx_audit_entity (entity_type, entity_id),
        INDEX idx_audit_created (created_at),
        CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS security_events (
        id VARCHAR(64) PRIMARY KEY,
        event_type VARCHAR(80) NOT NULL,
        email VARCHAR(255) NULL,
        ip_address VARCHAR(64) NULL,
        detail VARCHAR(500) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_security_type (event_type, created_at),
        INDEX idx_security_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS product_variants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id VARCHAR(150) NOT NULL,
        size VARCHAR(32) NOT NULL,
        sku VARCHAR(120) NULL,
        price_override DECIMAL(10,2) NULL,
        stock_qty INT NOT NULL DEFAULT 25,
        low_stock_threshold INT NOT NULL DEFAULT 5,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_product_size (product_id, size),
        INDEX idx_variants_stock (stock_qty, low_stock_threshold),
        CONSTRAINT fk_variant_product FOREIGN KEY (product_id) REFERENCES catalog_products(product_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS stock_adjustments (
        id VARCHAR(64) PRIMARY KEY,
        product_id VARCHAR(150) NOT NULL,
        variant_id INT NULL,
        size VARCHAR(32) NOT NULL,
        delta INT NOT NULL,
        previous_qty INT NOT NULL,
        new_qty INT NOT NULL,
        reason VARCHAR(255) NOT NULL,
        admin_user_id INT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_stock_adj_product (product_id, created_at),
        CONSTRAINT fk_stock_adj_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS payment_status_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        payment_id INT NOT NULL,
        order_id VARCHAR(50) NOT NULL,
        provider VARCHAR(40) NOT NULL,
        status VARCHAR(30) NOT NULL,
        note VARCHAR(255) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_pay_hist_order (order_id),
        INDEX idx_pay_hist_payment (payment_id),
        CONSTRAINT fk_pay_hist_payment FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Phase E Portals: Production, Support, Team/Club
      `CREATE TABLE IF NOT EXISTS production_jobs (
        id VARCHAR(64) PRIMARY KEY,
        order_id VARCHAR(50) NULL,
        design_id VARCHAR(64) NULL,
        title VARCHAR(180) NOT NULL,
        sport_slug VARCHAR(100) NULL,
        quantity INT NOT NULL DEFAULT 1,
        status ENUM('pending_review','approved','rejected','in_production','quality_check','completed','ready_for_dispatch') NOT NULL DEFAULT 'pending_review',
        priority ENUM('normal','high','rush') NOT NULL DEFAULT 'normal',
        assigned_to_user_id INT NULL,
        rejection_reason VARCHAR(500) NULL,
        qc_notes VARCHAR(1000) NULL,
        preview_data LONGTEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_prod_jobs_status (status, updated_at),
        INDEX idx_prod_jobs_order (order_id),
        INDEX idx_prod_jobs_design (design_id),
        CONSTRAINT fk_prod_job_assignee FOREIGN KEY (assigned_to_user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS support_tickets (
        id VARCHAR(64) PRIMARY KEY,
        ticket_number VARCHAR(32) NOT NULL UNIQUE,
        user_id INT NULL,
        order_id VARCHAR(50) NULL,
        category ENUM('complaint','enquiry','payment_issue','cancellation','return','refund') NOT NULL DEFAULT 'enquiry',
        subject VARCHAR(200) NOT NULL,
        priority ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
        status ENUM('open','assigned','in_progress','waiting_customer','escalated','resolved','closed') NOT NULL DEFAULT 'open',
        assigned_to_user_id INT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_support_status (status, updated_at),
        INDEX idx_support_user (user_id),
        INDEX idx_support_order (order_id),
        CONSTRAINT fk_ticket_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT fk_ticket_assignee FOREIGN KEY (assigned_to_user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS support_messages (
        id VARCHAR(64) PRIMARY KEY,
        ticket_id VARCHAR(64) NOT NULL,
        sender_user_id INT NULL,
        sender_role VARCHAR(32) NOT NULL,
        message TEXT NOT NULL,
        is_internal TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_support_msg_ticket (ticket_id, created_at),
        CONSTRAINT fk_support_msg_ticket FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE,
        CONSTRAINT fk_support_msg_sender FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS teams (
        id VARCHAR(64) PRIMARY KEY,
        owner_user_id INT NOT NULL,
        name VARCHAR(150) NOT NULL,
        sport_slug VARCHAR(100) NOT NULL,
        primary_color CHAR(7) NOT NULL DEFAULT '#06038D',
        secondary_color CHAR(7) NOT NULL DEFAULT '#FF671F',
        city VARCHAR(100) NULL,
        contact_phone VARCHAR(24) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_teams_owner (owner_user_id),
        CONSTRAINT fk_teams_owner FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS team_roster_members (
        id VARCHAR(64) PRIMARY KEY,
        team_id VARCHAR(64) NOT NULL,
        player_name VARCHAR(120) NOT NULL,
        jersey_number VARCHAR(10) NOT NULL,
        size VARCHAR(16) NOT NULL,
        position VARCHAR(60) NULL,
        is_captain TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_team_jersey_number (team_id, jersey_number),
        INDEX idx_roster_team (team_id),
        CONSTRAINT fk_roster_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS team_quotations (
        id VARCHAR(64) PRIMARY KEY,
        team_id VARCHAR(64) NOT NULL,
        requested_by_user_id INT NOT NULL,
        design_id VARCHAR(64) NULL,
        quantity INT NOT NULL,
        notes VARCHAR(1000) NULL,
        status ENUM('submitted','reviewing','quoted','accepted','declined') NOT NULL DEFAULT 'submitted',
        quoted_total DECIMAL(10,2) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_quotations_team (team_id),
        CONSTRAINT fk_quote_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
        CONSTRAINT fk_quote_user FOREIGN KEY (requested_by_user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      // Team Pro Subscriptions (Migration 016 — Rs 10 / 30 days, one-time manual renewal)
      `CREATE TABLE IF NOT EXISTS subscription_plans (
        code VARCHAR(40) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        description VARCHAR(500) NULL,
        price_inr DECIMAL(10,2) NOT NULL,
        duration_days INT NOT NULL DEFAULT 30,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS customer_subscriptions (
        id VARCHAR(64) PRIMARY KEY,
        user_id INT NOT NULL,
        plan_code VARCHAR(40) NOT NULL DEFAULT 'team_pro',
        amount_inr DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        status ENUM('pending','active','expired','failed','cancelled') NOT NULL DEFAULT 'pending',
        start_date DATETIME NULL,
        expiry_date DATETIME NULL,
        provider VARCHAR(40) NOT NULL DEFAULT 'razorpay',
        provider_order_id VARCHAR(120) NULL,
        transaction_id VARCHAR(120) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_sub_provider_order (provider_order_id),
        INDEX idx_sub_user_status (user_id, status, expiry_date),
        CONSTRAINT fk_sub_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_sub_plan FOREIGN KEY (plan_code) REFERENCES subscription_plans(code)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`,

      `CREATE TABLE IF NOT EXISTS subscription_transactions (
        id VARCHAR(64) PRIMARY KEY,
        subscription_id VARCHAR(64) NOT NULL,
        user_id INT NOT NULL,
        provider VARCHAR(40) NOT NULL,
        provider_order_id VARCHAR(120) NULL,
        transaction_id VARCHAR(120) NULL,
        amount_inr DECIMAL(10,2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        status VARCHAR(30) NOT NULL,
        note VARCHAR(255) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_sub_tx_user (user_id, created_at),
        INDEX idx_sub_tx_sub (subscription_id),
        CONSTRAINT fk_sub_tx_sub FOREIGN KEY (subscription_id) REFERENCES customer_subscriptions(id) ON DELETE CASCADE,
        CONSTRAINT fk_sub_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci`
    ];

    for (const sql of statements) {
      await conn.query(sql);
    }

    // Upgrade users.role ENUM safely (additive — preserves existing users & roles)
    await conn.query(
      `ALTER TABLE users
       MODIFY COLUMN role ENUM('customer', 'admin', 'production', 'team', 'support')
       NOT NULL DEFAULT 'customer'`
    );
    await ensureColumn(conn, dbName, "users", "is_active", "TINYINT(1) NOT NULL DEFAULT 1");

    // Backfill additive columns on older existing databases
    await ensureColumn(conn, dbName, "users", "preferred_language", "VARCHAR(8) NOT NULL DEFAULT 'en'");
    await ensureColumn(conn, dbName, "custom_designs", "review_version", "INT UNSIGNED NOT NULL DEFAULT 0");
    await ensureColumn(conn, dbName, "orders", "order_reference", "VARCHAR(64) NULL");
    await ensureColumn(conn, dbName, "orders", "discount", "DECIMAL(10,2) NOT NULL DEFAULT 0.00");
    await ensureColumn(conn, dbName, "orders", "tax_amount", "DECIMAL(10,2) NOT NULL DEFAULT 0.00");
    await ensureColumn(conn, dbName, "orders", "courier_partner", "VARCHAR(100) NULL");
    await ensureColumn(conn, dbName, "orders", "tracking_number", "VARCHAR(100) NULL");
    await ensureColumn(conn, dbName, "orders", "expected_delivery_date", "DATE NULL");
    await ensureColumn(conn, dbName, "orders", "cancellation_reason", "VARCHAR(255) NULL");

    // Seed default Team Pro subscription plan (idempotent — preserves admin-edited price!)
    await conn.execute(
      `INSERT INTO subscription_plans (code, name, description, price_inr, duration_days, currency, is_active)
       VALUES (?, ?, ?, 10.00, 30, 'INR', 1)
       ON DUPLICATE KEY UPDATE code = subscription_plans.code`,
      [
        "team_pro",
        "Sportify Team Pro",
        "Unlocks Team Builder, CSV roster import, Bulk Orders, and advanced customization tools for 30 days. Garment prices and shipping are separate. One-time payment, no auto-renewal."
      ]
    );

    // Seed 15 sports (idempotent)
    const sports = [
      "archery", "athletics", "badminton", "basketball", "boxing",
      "chess", "cricket", "football", "handball", "hockey",
      "kabaddi", "kho-kho", "swimming", "tennis", "volleyball"
    ];
    for (const slug of sports) {
      await conn.execute(
        `INSERT INTO catalog_sports (sport_slug, is_active)
         VALUES (?, 1)
         ON DUPLICATE KEY UPDATE sport_slug = catalog_sports.sport_slug`,
        [slug]
      );
    }

    // Default settings (idempotent — preserves existing values)
    const defaultSettings = [
      ["chatbot_enabled", "true"],
      ["shipping_free_threshold", "2000"],
      ["shipping_standard_fee", "99"],
      ["name_print_fee", "100"],
      ["number_print_fee", "50"],
      ["low_stock_threshold", "5"],
      ["store_name", "Sportify"],
      ["store_support_email", "support@sportifyindia.in"]
    ];
    for (const [key, val] of defaultSettings) {
      await conn.execute(
        `INSERT INTO app_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_key = setting_key`,
        [key, val]
      );
    }

    // Default knowledge sources
    const sources = [
      ["catalogue", "Live Product Catalogue", true],
      ["sports", "Sports and Garment Information", true],
      ["studio", "Customization Studio Guide", true],
      ["policies", "Store Policies", false],
      ["faq", "Frequently Asked Questions", true],
      ["uploaded", "Uploaded Documents", true]
    ];
    for (const [key, name, enabled] of sources) {
      await conn.execute(
        `INSERT INTO chat_knowledge_sources (source_key, source_name, is_enabled)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE source_key = source_key`,
        [key, name, enabled]
      );
    }

    // Seed 86 catalogue products (idempotent — preserves existing prices & toggles)
    let inserted = 0;
    for (const product of catalogue) {
      const [result] = await conn.execute(
        `INSERT INTO catalog_products
           (product_id, name, sport_slug, garment_type, price, is_active, product_data)
         VALUES (?, ?, ?, ?, ?, TRUE, ?)
         ON DUPLICATE KEY UPDATE product_id = catalog_products.product_id`,
        [
          product.id,
          product.name,
          product.sportSlug,
          product.garmentType,
          product.price,
          JSON.stringify(product)
        ]
      );
      if (result.affectedRows === 1) inserted++;
    }

    const [[countRow]] = await conn.execute(
      "SELECT COUNT(*) AS total FROM catalog_products"
    );
    console.log(
      `Database init complete! Sports: ${sports.length}, Catalogue: ${countRow.total} (${inserted} newly inserted).`
    );
  } catch (error) {
    console.error("Database init failed:", error.code || "", error.message);
    process.exitCode = 1;
  } finally {
    if (conn) await conn.end();
  }
}

main();
