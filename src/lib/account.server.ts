// Accounts on Cloudflare D1 (binding ACCOUNTS). Passwordless: a 6-digit code emailed through Resend, or Google.
// Adults only (18+, confirmed when the account is made). Stored per account: email, optional Google id, progress
// without the learner's name, and hashed session tokens. Nothing here is sent to the browser but the session cookie.
import {normalizeProgress,type Progress} from '@/lib/learning';
import {mergeProgress,forAccount} from '@/lib/progress-merge';

type Stmt = {bind(...v: unknown[]): Stmt; first<T>(): Promise<T | null>; run(): Promise<unknown>};
type DB = {prepare(sql: string): Stmt; batch(s: Stmt[]): Promise<unknown>};
export const accountsDb = () => (globalThis as {__env__?: {ACCOUNTS?: DB}}).__env__?.ACCOUNTS;
const env = (k: string) => process.env[k]?.trim() || undefined;
// Local testing only: the code is returned in the response instead of emailed. Never set in a deployed Worker,
// and refused on the production address even if it were.
const devEmail = (req: Request) => env('ALIF_DEV_EMAIL') === '1' && new URL(req.url).hostname !== 'alif.arusa.app';

export const accountStatus = (req: Request) => ({
  ready: Boolean(accountsDb()),
  email: Boolean(env('RESEND_API_KEY')) || devEmail(req),
  google: Boolean(env('GOOGLE_OAUTH_CLIENT_ID') && env('GOOGLE_OAUTH_CLIENT_SECRET')),
});

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, {status, headers: {'Cache-Control': 'no-store', ...headers}});
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const sha256 = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const randomToken = (bytes = 32) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(bytes)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const same = (a: string, b: string) => {let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % Math.max(b.length, 1)); return d === 0;};
export const validEmail = (e: unknown) => {const v = typeof e === 'string' ? e.trim().toLowerCase() : ''; return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : null;};

// Cookies: HttpOnly, SameSite=Lax (no cross-site POST carries them), Secure and __Host- on https.
const https = (req: Request) => new URL(req.url).protocol === 'https:';
const cookieName = (req: Request) => (https(req) ? '__Host-alif_session' : 'alif_session');
export const readCookie = (req: Request, name: string) => (req.headers.get('cookie') ?? '').split(/;\s*/).find(c => c.startsWith(`${name}=`))?.slice(name.length + 1);
export const cookie = (req: Request, name: string, value: string, maxAge: number) =>
  `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${https(req) ? '; Secure' : ''}`;
const sessionDays = 30;

// State-changing requests must come from this site's own pages.
export const foreign = (req: Request) => req.headers.get('origin') !== new URL(req.url).origin;

export async function currentUser(req: Request): Promise<{id: string; email: string; token: string} | null> {
  const db = accountsDb(); const token = readCookie(req, cookieName(req));
  if (!db || !token || token.length > 100) return null;
  const row = await db.prepare('SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?')
    .bind(await sha256(token), Date.now()).first<{id: string; email: string}>();
  return row ? {...row, token} : null;
}
export async function startSession(req: Request, userId: string) {
  const db = accountsDb()!; const token = randomToken(); const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?').bind(userId, now),
    db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256(token), userId, now, now + sessionDays * 864e5),
  ]);
  return cookie(req, cookieName(req), token, sessionDays * 86400);
}
export async function endSession(req: Request, userId: string, everywhere: boolean, token: string) {
  const db = accountsDb()!;
  await (everywhere ? db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId) : db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token))).run();
  return cookie(req, cookieName(req), '', 0);
}

// Fixed-window counter shared by every Worker instance. True while under the limit.
export async function allow(key: string, max: number, windowMs: number) {
  const now = Date.now(); const stale = now - windowMs;
  const row = await accountsDb()!.prepare('INSERT INTO limits (key, n, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET n = CASE WHEN window_start < ? THEN 1 ELSE n + 1 END, window_start = CASE WHEN window_start < ? THEN ? ELSE window_start END RETURNING n')
    .bind(key, now, stale, stale, now).first<{n: number}>();
  return Number(row?.n) <= max;
}

const codeText = (code: string) => `Your Alif sign-in code is ${code}\n\nIt works for 10 minutes. If you did not ask for it, ignore this email: nobody can sign in without the code.\n\nAlif · https://alif.arusa.app`;
// Sends a sign-in code. Limits: 5 an hour per address, 20 an hour per network address, 90 a day in all (Resend's free tier is 100).
export async function sendCode(req: Request, email: string): Promise<Response> {
  const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
  if (!(await allow(`send:${email}`, 5, 36e5)) || !(await allow(`ip:${ip}`, 20, 36e5)) || !(await allow(`day:${new Date().toISOString().slice(0, 10)}`, 90, 864e5)))
    return json({error: 'Too many codes were asked for. Try again in an hour.'}, 429);
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1e6).padStart(6, '0');
  await accountsDb()!.prepare('INSERT INTO codes (email, code_hash, expires_at, attempts) VALUES (?, ?, ?, 0) ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0')
    .bind(email, await sha256(`${email}:${code}`), Date.now() + 6e5).run();
  if (devEmail(req)) return json({sent: true, devCode: code});
  const key = env('RESEND_API_KEY');
  if (!key) return json({error: 'Email sign-in is not set up yet.'}, 503);
  const r = await fetch('https://api.resend.com/emails', {method: 'POST', headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({from: env('EMAIL_FROM') ?? 'Alif <no-reply@arusa.app>', to: [email], subject: `Your Alif sign-in code: ${code}`, text: codeText(code)})});
  if (!r.ok) return json({error: 'The email could not be sent. Try again in a minute.'}, 502);
  return json({sent: true});
}

// Checks a code: 10 minutes, 5 tries, one use. Returns the account, creating it only for a confirmed adult.
export async function checkCode(email: string, code: string, adult: boolean): Promise<{userId: string} | {error: string; status: number}> {
  const db = accountsDb()!;
  const row = await db.prepare('SELECT code_hash, expires_at, attempts FROM codes WHERE email = ?').bind(email).first<{code_hash: string; expires_at: number; attempts: number}>();
  if (!row || row.expires_at < Date.now() || row.attempts >= 5) return {error: 'This code has expired. Ask for a new one.', status: 400};
  if (!/^\d{6}$/.test(code) || !same(row.code_hash, await sha256(`${email}:${code}`))) {
    await db.prepare('UPDATE codes SET attempts = attempts + 1 WHERE email = ?').bind(email).run();
    return {error: 'That code is not right. Check the latest email and try again.', status: 400};
  }
  const user = await findOrCreate(db, {email}, adult);
  if ('error' in user) return user;
  await db.prepare('DELETE FROM codes WHERE email = ?').bind(email).run();
  return user;
}

// Google accounts are matched by Google id, then by verified email (so a code sign-in and Google reach one account).
export async function findOrCreate(db: DB, who: {email: string; googleSub?: string}, adult: boolean): Promise<{userId: string} | {error: string; status: number}> {
  const bySub = who.googleSub ? await db.prepare('SELECT id FROM users WHERE google_sub = ?').bind(who.googleSub).first<{id: string}>() : null;
  if (bySub) return {userId: bySub.id};
  const byEmail = await db.prepare('SELECT id FROM users WHERE email = ?').bind(who.email).first<{id: string}>();
  if (byEmail) {
    if (who.googleSub) await db.prepare('UPDATE users SET google_sub = ? WHERE id = ? AND google_sub IS NULL').bind(who.googleSub, byEmail.id).run();
    return {userId: byEmail.id};
  }
  if (!adult) return {error: 'Accounts are for adults. Confirm you are 18 or older to create one.', status: 403};
  const id = randomToken(16); const now = Date.now();
  await db.prepare('INSERT INTO users (id, email, google_sub, created_at, adult_at) VALUES (?, ?, ?, ?, ?)').bind(id, who.email, who.googleSub ?? null, now, now).run();
  return {userId: id};
}

const maxProgress = 200_000;
export async function loadProgress(userId: string) {
  const row = await accountsDb()!.prepare('SELECT data, updated_at FROM progress WHERE user_id = ?').bind(userId).first<{data: string; updated_at: number}>();
  return row ? {progress: normalizeProgress(JSON.parse(row.data)), updatedAt: row.updated_at} : null;
}
// Merges what the device sent into the stored copy, so two devices never overwrite each other.
export async function saveProgress(userId: string, body: string): Promise<Response> {
  if (body.length > maxProgress) return json({error: 'Progress is too large.'}, 413);
  let sent: Progress;
  try {sent = forAccount(normalizeProgress(JSON.parse(body)));} catch {return json({error: 'Progress could not be read.'}, 400);}
  const stored = await loadProgress(userId);
  const merged = forAccount(stored ? mergeProgress(stored.progress, sent) : sent);
  const now = Date.now();
  await accountsDb()!.prepare('INSERT INTO progress (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at')
    .bind(userId, JSON.stringify(merged), now).run();
  return json({progress: merged, updatedAt: now});
}
export async function deleteAccount(userId: string) {
  const db = accountsDb()!;
  await db.batch([db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId), db.prepare('DELETE FROM progress WHERE user_id = ?').bind(userId), db.prepare('DELETE FROM users WHERE id = ?').bind(userId)]);
}
export async function accountInfo(userId: string) {
  return accountsDb()!.prepare('SELECT email, google_sub IS NOT NULL AS google, created_at FROM users WHERE id = ?').bind(userId).first<{email: string; google: number; created_at: number}>();
}
