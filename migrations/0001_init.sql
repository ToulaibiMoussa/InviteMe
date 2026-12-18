-- InviteMe — schéma D1 initial (migrations gérées par Wrangler).
-- Données personnelles conservées uniquement jusqu'à la fin de l'événement + 7 jours
-- (suppression par la tâche planifiée nocturne, voir src/worker/index.js).
-- Seules des statistiques anonymes (anon_stats) survivent aux suppressions.

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT,
  password_hash TEXT NOT NULL,          -- PBKDF2-SHA256 (100 000 itérations), jamais en clair
  salt          TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'organizer', -- 'organizer' | 'owner'
  created_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,          -- empreinte SHA-256 du jeton de session
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,               -- price_base, price_photo, price_complet, theme:<id>
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS invitations (
  id                  TEXT PRIMARY KEY,
  slug                TEXT NOT NULL UNIQUE,      -- identifiant long et aléatoire (lien public)
  draft_token_hash    TEXT,                      -- accès au brouillon avant paiement
  user_id             TEXT REFERENCES users(id) ON DELETE SET NULL,
  plan                TEXT NOT NULL,             -- base | photo | complet
  category            TEXT NOT NULL,
  theme_id            TEXT NOT NULL,
  honoree_name        TEXT,
  event_title         TEXT,
  message             TEXT,
  event_date          TEXT,                      -- YYYY-MM-DD
  event_time          TEXT,
  place               TEXT,
  whatsapp            TEXT,                      -- numéro de l'ORGANISATEUR uniquement
  payment_status      TEXT NOT NULL DEFAULT 'pending', -- pending | paid (posé par le webhook SasPay uniquement)
  suspended           INTEGER NOT NULL DEFAULT 0,
  amount_paid         INTEGER,                   -- montant net reçu (FCFA)
  currency            TEXT DEFAULT 'XOF',
  saspay_checkout_id  TEXT,                      -- session de checkout hébergé
  saspay_transaction_id TEXT,
  paid_at             INTEGER,
  created_at          INTEGER NOT NULL,
  updated_at          INTEGER NOT NULL,
  expires_at          INTEGER                    -- fin de l'événement + 7 jours
);
CREATE INDEX IF NOT EXISTS idx_invitations_slug ON invitations(slug);
CREATE INDEX IF NOT EXISTS idx_invitations_user ON invitations(user_id);
CREATE INDEX IF NOT EXISTS idx_invitations_expires ON invitations(expires_at);

CREATE TABLE IF NOT EXISTS photos (
  id            TEXT PRIMARY KEY,
  invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  kind          TEXT NOT NULL,                   -- 'main' | 'galerie-0' | 'galerie-1' | 'galerie-2'
  mime          TEXT NOT NULL,
  data          BLOB NOT NULL,                   -- ≤ 1 Mo, compressée côté navigateur
  created_at    INTEGER NOT NULL,
  UNIQUE(invitation_id, kind)
);
CREATE INDEX IF NOT EXISTS idx_photos_invitation ON photos(invitation_id);

CREATE TABLE IF NOT EXISTS rsvps (
  id           TEXT PRIMARY KEY,
  invitation_id TEXT NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name   TEXT NOT NULL,                    -- nom complet (visible par l'organisateur)
  guests_count INTEGER NOT NULL DEFAULT 1,       -- personnes annoncées (estimation déclarative)
  message      TEXT,                             -- message facultatif de l'invité
  created_at   INTEGER NOT NULL
  -- AUCUN numéro de téléphone d'invité n'est jamais demandé ou stocké.
);
CREATE INDEX IF NOT EXISTS idx_rsvps_invitation ON rsvps(invitation_id);

CREATE TABLE IF NOT EXISTS webhook_events (
  id           TEXT PRIMARY KEY,                 -- id de transaction SasPay (idempotence)
  invitation_id TEXT,
  received_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key          TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, window_start)
);

CREATE TABLE IF NOT EXISTS anon_stats (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  category   TEXT NOT NULL,
  plan       TEXT NOT NULL,
  paid       INTEGER NOT NULL DEFAULT 0,
  deleted_at INTEGER NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('price_base', '1000'),
  ('price_photo', '2000'),
  ('price_complet', '3500');
