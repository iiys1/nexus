-- ============================================================
--  nexus Database Schema
--  Run this in MySQL Workbench to initialize the database
-- ============================================================

CREATE DATABASE IF NOT EXISTS nexus_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nexus_db;

-- ── Users (clients + admins) ────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            CHAR(36)       PRIMARY KEY DEFAULT (UUID()),
  full_name     VARCHAR(100)   NOT NULL,
  email         VARCHAR(150)   NOT NULL UNIQUE,
  password_hash VARCHAR(255)   NOT NULL,
  role          ENUM('client','admin') NOT NULL DEFAULT 'client',
  is_verified   BOOLEAN        NOT NULL DEFAULT FALSE,
  company_name  VARCHAR(150),
  phone         VARCHAR(30),
  country       VARCHAR(80),
  language      ENUM('en','ar') NOT NULL DEFAULT 'en',
  avatar_url    VARCHAR(500),
  created_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Email Verification Tokens ───────────────────────────────
CREATE TABLE IF NOT EXISTS email_verifications (
  id         CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  user_id    CHAR(36)     NOT NULL,
  token      VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP    NOT NULL,
  used_at    TIMESTAMP    NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Password Reset Tokens ───────────────────────────────────
CREATE TABLE IF NOT EXISTS password_resets (
  id         CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  user_id    CHAR(36)     NOT NULL,
  token      VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP    NOT NULL,
  used_at    TIMESTAMP    NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Plans ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS plans (
  id           CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  name         VARCHAR(80)   NOT NULL,
  name_ar      VARCHAR(80)   NOT NULL,
  description  TEXT,
  description_ar TEXT,
  features     JSON,
  annual_price DECIMAL(10,2) NOT NULL,
  is_active    BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ── Client Sites ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sites (
  id              CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  client_id       CHAR(36)     NOT NULL UNIQUE,
  plan_id         CHAR(36),
  domain          VARCHAR(255),
  requested_domain VARCHAR(255),
  status          ENUM('pending','in_progress','review','live','maintenance','suspended') NOT NULL DEFAULT 'pending',
  deployment_stage ENUM('requirements','design','development','testing','deployment','live') NOT NULL DEFAULT 'requirements',
  stage_notes     TEXT,
  tech_stack      VARCHAR(255),
  repo_url        VARCHAR(500),
  preview_url     VARCHAR(500),
  live_url        VARCHAR(500),
  admin_notes     TEXT,
  launched_at     TIMESTAMP    NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id)   REFERENCES plans(id)  ON DELETE SET NULL
);

-- ── Invoices ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
  id           CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  client_id    CHAR(36)      NOT NULL,
  plan_id      CHAR(36),
  amount       DECIMAL(10,2) NOT NULL,
  currency     VARCHAR(10)   NOT NULL DEFAULT 'USD',
  status       ENUM('pending','paid','overdue','cancelled') NOT NULL DEFAULT 'pending',
  due_date     DATE          NOT NULL,
  paid_at      TIMESTAMP     NULL,
  period_start DATE          NOT NULL,
  period_end   DATE          NOT NULL,
  notes        TEXT,
  invoice_number VARCHAR(50) UNIQUE,
  created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id)   REFERENCES plans(id)  ON DELETE SET NULL
);

-- ── Support Tickets ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tickets (
  id           CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  client_id    CHAR(36)     NOT NULL,
  assigned_to  CHAR(36)     NULL,
  subject      VARCHAR(255) NOT NULL,
  description  TEXT         NOT NULL,
  priority     ENUM('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
  status       ENUM('open','in_progress','waiting','resolved','closed') NOT NULL DEFAULT 'open',
  category     ENUM('technical','billing','content','domain','other') NOT NULL DEFAULT 'other',
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id)   REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- ── Ticket Messages ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ticket_messages (
  id         CHAR(36)  PRIMARY KEY DEFAULT (UUID()),
  ticket_id  CHAR(36)  NOT NULL,
  sender_id  CHAR(36)  NOT NULL,
  message    TEXT      NOT NULL,
  is_internal BOOLEAN  NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)   ON DELETE CASCADE
);

-- ── Quote Requests ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS quote_requests (
  id           CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  full_name    VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL,
  company      VARCHAR(150),
  phone        VARCHAR(30),
  business_type VARCHAR(100),
  message      TEXT         NOT NULL,
  status       ENUM('new','contacted','converted','rejected') NOT NULL DEFAULT 'new',
  admin_notes  TEXT,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ── Seed: Default Plans ──────────────────────────────────────
INSERT IGNORE INTO plans (id, name, name_ar, description, description_ar, features, annual_price) VALUES
(UUID(), 'Starter', 'المبتدئ',
 'Perfect for small businesses getting online',
 'مثالي للشركات الصغيرة التي تبدأ وجودها على الإنترنت',
 JSON_ARRAY('5-page website','Custom domain','SSL certificate','Monthly updates','Email support'),
 999.00),
(UUID(), 'Professional', 'الاحترافي',
 'For growing businesses that need more power',
 'للشركات النامية التي تحتاج إلى مزيد من القوة',
 JSON_ARRAY('15-page website','Custom domain','SSL certificate','Weekly updates','Priority support','SEO optimization','Analytics dashboard'),
 2499.00),
(UUID(), 'Enterprise', 'المؤسسي',
 'Full-scale digital presence with dedicated management',
 'حضور رقمي كامل مع إدارة مخصصة',
 JSON_ARRAY('Unlimited pages','Custom domain','SSL certificate','Daily monitoring','24/7 support','Advanced SEO','Custom integrations','E-commerce ready'),
 5999.00);

-- ── Indexes for performance ──────────────────────────────────
CREATE INDEX idx_sites_client    ON sites(client_id);
CREATE INDEX idx_sites_status    ON sites(status);
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_tickets_client  ON tickets(client_id);
CREATE INDEX idx_tickets_status  ON tickets(status);
