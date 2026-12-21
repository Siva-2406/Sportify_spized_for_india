-- Additive Migration 015: Phase E Portals (Production, Support, Team/Club)
-- Zero data loss; MySQL 8.0+ / 9.x / TiDB Cloud compatible.

CREATE TABLE IF NOT EXISTS production_jobs (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(50) NULL,
    design_id VARCHAR(64) NULL,
    title VARCHAR(180) NOT NULL,
    sport_slug VARCHAR(100) NULL,
    quantity INT NOT NULL DEFAULT 1,
    status ENUM(
        'pending_review',
        'approved',
        'rejected',
        'in_production',
        'quality_check',
        'completed',
        'ready_for_dispatch'
    ) NOT NULL DEFAULT 'pending_review',
    priority ENUM('normal', 'high', 'rush') NOT NULL DEFAULT 'normal',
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS support_tickets (
    id VARCHAR(64) PRIMARY KEY,
    ticket_number VARCHAR(32) NOT NULL UNIQUE,
    user_id INT NULL,
    order_id VARCHAR(50) NULL,
    category ENUM('complaint', 'enquiry', 'payment_issue', 'cancellation', 'return', 'refund') NOT NULL DEFAULT 'enquiry',
    subject VARCHAR(200) NOT NULL,
    priority ENUM('low', 'normal', 'high', 'urgent') NOT NULL DEFAULT 'normal',
    status ENUM('open', 'assigned', 'in_progress', 'waiting_customer', 'escalated', 'resolved', 'closed') NOT NULL DEFAULT 'open',
    assigned_to_user_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_support_status (status, updated_at),
    INDEX idx_support_user (user_id),
    INDEX idx_support_order (order_id),
    CONSTRAINT fk_ticket_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_ticket_assignee FOREIGN KEY (assigned_to_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS support_messages (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS teams (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS team_roster_members (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS team_quotations (
    id VARCHAR(64) PRIMARY KEY,
    team_id VARCHAR(64) NOT NULL,
    requested_by_user_id INT NOT NULL,
    design_id VARCHAR(64) NULL,
    quantity INT NOT NULL,
    notes VARCHAR(1000) NULL,
    status ENUM('submitted', 'reviewing', 'quoted', 'accepted', 'declined') NOT NULL DEFAULT 'submitted',
    quoted_total DECIMAL(10,2) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_quotations_team (team_id),
    CONSTRAINT fk_quote_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
    CONSTRAINT fk_quote_user FOREIGN KEY (requested_by_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Rollback note (only if rolling back empty Phase E tables):
--   DROP TABLE IF EXISTS team_quotations;
--   DROP TABLE IF EXISTS team_roster_members;
--   DROP TABLE IF EXISTS teams;
--   DROP TABLE IF EXISTS support_messages;
--   DROP TABLE IF EXISTS support_tickets;
--   DROP TABLE IF EXISTS production_jobs;
