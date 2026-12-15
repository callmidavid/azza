-- AZZA Initial PostgreSQL Schema
-- Compliant with AZZA Full SDLC Implementation Specification v1.0
-- Note: gen_random_uuid() is built-in in PostgreSQL 13+ (no pgcrypto extension required).

-- Group lifecycle status enum
DO $$ BEGIN
  CREATE TYPE group_status AS ENUM ('open', 'locked', 'assigned', 'completed', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Group member status enum
DO $$ BEGIN
  CREATE TYPE member_status AS ENUM ('active', 'removed');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Award status enum
DO $$ BEGIN
  CREATE TYPE award_status AS ENUM ('active', 'disabled');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Core groups table
CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(60) NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 60),
  invite_token_hash TEXT NOT NULL UNIQUE,
  status group_status NOT NULL DEFAULT 'open',
  creator_member_id UUID NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'NGN',
  budget_min INTEGER NULL CHECK (budget_min IS NULL OR budget_min >= 0),
  budget_max INTEGER NULL CHECK (budget_max IS NULL OR budget_max >= 0),
  exchange_at TIMESTAMPTZ NULL,
  assigned_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_budget_range CHECK (budget_min IS NULL OR budget_max IS NULL OR budget_max >= budget_min)
);

-- Group participants
CREATE TABLE IF NOT EXISTS group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  display_name VARCHAR(40) NOT NULL CHECK (char_length(trim(display_name)) BETWEEN 1 AND 40),
  session_token_hash TEXT NOT NULL,
  recovery_code_hash TEXT NULL,
  status member_status NOT NULL DEFAULT 'active',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_group_member_session UNIQUE (group_id, session_token_hash)
);

-- Add deferred FK from groups.creator_member_id to group_members.id
DO $$ BEGIN
  ALTER TABLE groups
    ADD CONSTRAINT fk_groups_creator_member
    FOREIGN KEY (creator_member_id) REFERENCES group_members(id) DEFERRABLE INITIALLY DEFERRED;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_group_members_group_status
  ON group_members (group_id, status);

-- Private gift requests (1 active request per member per group)
CREATE TABLE IF NOT EXISTS gift_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES group_members(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 100),
  description VARCHAR(500) NULL,
  product_url TEXT NULL,
  image_url TEXT NULL,
  preferences VARCHAR(200) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ NULL,
  CONSTRAINT uq_gift_request_member_per_group UNIQUE (group_id, member_id)
);

CREATE INDEX IF NOT EXISTS idx_gift_requests_group
  ON gift_requests (group_id);

-- Secret gift assignments (strict 1-to-1 bijection enforced by DB unique constraints)
CREATE TABLE IF NOT EXISTS gift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  buyer_member_id UUID NOT NULL REFERENCES group_members(id) ON DELETE CASCADE,
  gift_request_id UUID NOT NULL REFERENCES gift_requests(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_assignment_buyer_per_group UNIQUE (group_id, buyer_member_id),
  CONSTRAINT uq_assignment_request_per_group UNIQUE (group_id, gift_request_id)
);

CREATE INDEX IF NOT EXISTS idx_gift_assignments_group_buyer
  ON gift_assignments (group_id, buyer_member_id);

-- Curated Friendship Award templates
CREATE TABLE IF NOT EXISTS award_templates (
  key VARCHAR(64) PRIMARY KEY,
  title VARCHAR(80) NOT NULL,
  category VARCHAR(24) NOT NULL CHECK (category IN ('funny', 'positive')),
  default_copy VARCHAR(140) NOT NULL,
  theme_key VARCHAR(32) NOT NULL DEFAULT 'evergreen-gold',
  badge_label VARCHAR(40) NOT NULL DEFAULT 'Official Azza Award',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Generated Friendship Awards
CREATE TABLE IF NOT EXISTS awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_slug VARCHAR(32) NOT NULL UNIQUE,
  template_key VARCHAR(64) NOT NULL REFERENCES award_templates(key),
  recipient_name VARCHAR(50) NOT NULL CHECK (char_length(trim(recipient_name)) BETWEEN 1 AND 50),
  custom_message VARCHAR(100) NULL,
  theme_key VARCHAR(32) NOT NULL DEFAULT 'evergreen-gold',
  status award_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_awards_slug ON awards (share_slug);

-- Abuse reports for public award share pages
CREATE TABLE IF NOT EXISTS award_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  award_id UUID NOT NULL REFERENCES awards(id) ON DELETE CASCADE,
  reason VARCHAR(64) NOT NULL,
  details VARCHAR(500) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe operational & analytics audit events (NEVER stores gift text or secret mapping)
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(64) NOT NULL,
  group_id UUID NULL REFERENCES groups(id) ON DELETE SET NULL,
  actor_member_id UUID NULL REFERENCES group_members(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_events_type_created
  ON audit_events (event_type, created_at DESC);

-- Schema migrations tracking table
CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(128) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
