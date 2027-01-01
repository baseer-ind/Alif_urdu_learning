-- Alif accounts (Cloudflare D1). Applied on every deploy; every statement is idempotent.
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, google_sub TEXT UNIQUE, created_at INTEGER NOT NULL, adult_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS codes (email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS progress (user_id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, n INTEGER NOT NULL, window_start INTEGER NOT NULL);
-- Billing (Razorpay). One subscription row per user; payments and webhook events kept for receipts, refunds and idempotency.
CREATE TABLE IF NOT EXISTS subscriptions (user_id TEXT PRIMARY KEY, plan TEXT NOT NULL, period TEXT NOT NULL, status TEXT NOT NULL, provider_id TEXT NOT NULL UNIQUE, current_end INTEGER, cancel_at_end INTEGER NOT NULL DEFAULT 0, test INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, user_id TEXT, subscription_id TEXT, amount INTEGER NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL, refunded INTEGER NOT NULL DEFAULT 0, test INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS payments_user ON payments(user_id);
CREATE TABLE IF NOT EXISTS billing_events (id TEXT PRIMARY KEY, type TEXT NOT NULL, received_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS billing_plans (code TEXT PRIMARY KEY, provider_plan_id TEXT NOT NULL);
-- One subscription per user PER MODE (test keys vs live keys), so sandbox records can never grant live premium.
-- Replaces the unused first-draft `subscriptions` table. status 'creating' is a short checkout reservation (lock_at).
CREATE TABLE IF NOT EXISTS billing_subs (user_id TEXT NOT NULL, test INTEGER NOT NULL, plan TEXT NOT NULL, status TEXT NOT NULL, provider_id TEXT UNIQUE, current_end INTEGER, cancel_at_end INTEGER NOT NULL DEFAULT 0, lock_at INTEGER, updated_at INTEGER NOT NULL, PRIMARY KEY (user_id, test));
-- Alif Plus content (original stories and other paid material). Kept in the database, never in the public
-- repository, and served only through /api/plus after a server-side premium check. An item is served only when it
-- is published AND a native-speaker reviewer is recorded.
CREATE TABLE IF NOT EXISTS plus_content (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0, reviewed_by TEXT, created_at INTEGER NOT NULL);
