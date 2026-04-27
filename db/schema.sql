-- Migration: create leads table
-- Applied: 2026-04-01

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS leads (
  id            uuid         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email         text         NOT NULL,
  name          text,
  company       text,
  linkedin_url  text,
  score         integer      NOT NULL DEFAULT 0,
  lead_age_days integer,
  is_priority   boolean      NOT NULL DEFAULT false,
  source        text         NOT NULL DEFAULT 'meta_ads',
  campaign_id   text,
  enriched_at   timestamptz,
  created_at    timestamptz  NOT NULL DEFAULT now()
);

-- Fast lookups by email
CREATE INDEX idx_leads_email ON leads (email);

-- Query patterns: filter by campaign, sort by recency
CREATE INDEX idx_leads_campaign_id ON leads (campaign_id) WHERE campaign_id IS NOT NULL;
CREATE INDEX idx_leads_created_at  ON leads (created_at DESC);
CREATE INDEX idx_leads_is_priority ON leads (is_priority) WHERE is_priority = true;
