-- PixelSnap D1 schema
CREATE TABLE IF NOT EXISTS licenses (
  key TEXT PRIMARY KEY,
  plan TEXT NOT NULL DEFAULT 'pro',
  status TEXT NOT NULL DEFAULT 'active',
  email TEXT,
  provider TEXT,
  external_id TEXT,
  claim TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_licenses_ext ON licenses(provider, external_id);
CREATE INDEX IF NOT EXISTS idx_licenses_claim ON licenses(claim);
CREATE TABLE IF NOT EXISTS usage (
  subject TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (subject, day)
);
CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL
);
-- Polar (or other provider) license keys validated against the provider API; cache only, keyed by SHA-256 of the key
CREATE TABLE IF NOT EXISTS ext_licenses (
  key_hash TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  status TEXT NOT NULL,
  expires_at TEXT,
  checked_at TEXT NOT NULL
);
-- which (hashed) browsers used a license key on a given day, for the anti-sharing limit
CREATE TABLE IF NOT EXISTS license_devices (
  key_hash TEXT NOT NULL,
  day TEXT NOT NULL,
  device_hash TEXT NOT NULL,
  PRIMARY KEY (key_hash, day, device_hash)
);
