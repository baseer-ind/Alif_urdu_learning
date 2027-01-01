// Subscriptions through Razorpay. Off unless BILLING_MODE is 'test' or 'live'; 'live' also needs live keys, and
// test mode is offered only to admin accounts. Premium is granted ONLY when Razorpay's own records (a verified
// webhook, or a fetch from Razorpay's API) show an active subscription with a captured, unrefunded latest payment.
// Rows carry the key mode (test = 1 for rzp_test_ keys), and every read filters on it: sandbox never grants live.
import {accountsDb, json, type DB} from '@/lib/account.server';
import {isPlan, plans, tierOf, type PlanCode} from '@/lib/plans';

const env = (k: string) => process.env[k]?.trim() || undefined;
// Local tests point this at a mock Razorpay on loopback; nothing else is accepted.
const API = /^http:\/\/127\.0\.0\.1:\d+$/.test(env('RAZORPAY_API_BASE') ?? '') ? `${env('RAZORPAY_API_BASE')}/v1` : 'https://api.razorpay.com/v1';
export const admins = () => (env('ADMIN_EMAILS') ?? '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
export const isAdmin = (email: string) => admins().includes(email.toLowerCase());
export const testKeys = () => (env('RAZORPAY_KEY_ID') ?? '').startsWith('rzp_test_');
const mode = () => testKeys() ? 1 : 0;
// Who may see checkout now: nobody when off or keys are missing; admins in test mode; everyone in live mode with live keys.
export function billingOpen(email: string | null) {
  const m = env('BILLING_MODE');
  if (!env('RAZORPAY_KEY_ID') || !env('RAZORPAY_KEY_SECRET') || !accountsDb()) return false;
  if (m === 'live') return !testKeys();
  return m === 'test' && testKeys() && !!email && isAdmin(email);
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export async function hmac(secret: string, message: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}
export const sameHex = (a: string, b: string) => {if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0;};

async function razorpay<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(API + path, {method: body ? 'POST' : 'GET', headers: {Authorization: 'Basic ' + btoa(`${env('RAZORPAY_KEY_ID')}:${env('RAZORPAY_KEY_SECRET')}`), 'Content-Type': 'application/json'}, ...(body ? {body: JSON.stringify(body)} : {})});
  if (!r.ok) throw new Error(`Razorpay ${path.split('/')[1]} ${r.status}`); // status only: the body can echo request details
  return r.json() as Promise<T>;
}

// Razorpay plan ids are created once per plan, price and mode, then remembered.
async function planId(db: DB, code: PlanCode) {
  const p = plans[code]; const key = `${code}:${p.amount}:${p.currency}:${testKeys() ? 'test' : 'live'}`;
  const known = await db.prepare('SELECT provider_plan_id AS id FROM billing_plans WHERE code = ?').bind(key).first<{id: string}>();
  if (known) return known.id;
  const made = await razorpay<{id: string}>('/plans', {period: p.period === 'annual' ? 'yearly' : 'monthly', interval: 1, item: {name: p.label, amount: p.amount, currency: p.currency}});
  await db.prepare('INSERT INTO billing_plans (code, provider_plan_id) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(key, made.id).run();
  return (await db.prepare('SELECT provider_plan_id AS id FROM billing_plans WHERE code = ?').bind(key).first<{id: string}>())!.id;
}

type SubRow = {plan: string; status: string; provider_id: string | null; current_end: number | null; cancel_at_end: number; lock_at: number | null; updated_at: number};
export const loadSub = (userId: string) => accountsDb()!.prepare('SELECT plan, status, provider_id, current_end, cancel_at_end, lock_at, updated_at FROM billing_subs WHERE user_id = ? AND test = ?').bind(userId, mode()).first<SubRow>();
// Premium needs the latest payment on this subscription to be captured and not fully refunded.
// A failed attempt (e.g. a renewal Razorpay is still retrying) never ends paid time: the period end and 'halted' do.
const latestPaid = async (providerId: string | null) => !!providerId && !!(await accountsDb()!.prepare("SELECT 1 AS x FROM (SELECT status, amount, refunded FROM payments WHERE subscription_id = ? AND test = ? AND status != 'failed' ORDER BY created_at DESC LIMIT 1) WHERE status = 'captured' AND refunded < amount").bind(providerId, mode()).first());
const terminal = ['cancelled', 'completed', 'expired'];
const granting = ['active', 'authenticated', 'pending'];

export async function status(userId: string, email: string) {
  let sub = await loadSub(userId);
  // Webhook recovery: if Razorpay should have told us something by now (renewal date passed, or a checkout left
  // half-done for 10 minutes), ask Razorpay directly. Throttled by updated_at so it runs at most every 10 minutes.
  const now = Date.now();
  if (sub?.provider_id && !terminal.includes(sub.status) && now - sub.updated_at > 10 * 60_000 && (sub.status === 'created' || sub.status === 'authenticated' || (sub.current_end ?? 0) < now))
    sub = (await reconcile(userId).catch(() => null)) ?? sub;
  const paid = await latestPaid(sub?.provider_id ?? null);
  const payments = await accountsDb()!.prepare('SELECT id, amount, currency, status, refunded, created_at FROM payments WHERE user_id = ? AND test = ? ORDER BY created_at DESC LIMIT 24').bind(userId, mode()).all<{id: string}>();
  const open = billingOpen(email);
  return {tier: tierOf(true, sub && {...sub, paid}), sub: sub && sub.status !== 'creating' ? {plan: sub.plan, status: sub.status, currentEnd: sub.current_end, cancelAtEnd: !!sub.cancel_at_end, test: testKeys()} : null, payments: payments.results, open, test: testKeys(), key: open ? env('RAZORPAY_KEY_ID') : undefined, admin: isAdmin(email)};
}

// Starting checkout. One reservation per user and mode, taken atomically, so two taps or two tabs can never create
// two Razorpay subscriptions. An unpaid checkout for the same plan is reused; a different plan replaces it (the old
// one is cancelled at Razorpay first, so it can never be paid later).
export async function subscribe(userId: string, code: unknown) {
  if (!isPlan(code)) return json({error: 'Unknown plan.'}, 400);
  const db = accountsDb()!; const m = mode(); const now = Date.now();
  const had = await loadSub(userId);
  if (had && granting.includes(had.status)) return json({error: 'You already have Alif Plus.'}, 409);
  if (had?.status === 'created' && had.provider_id && had.plan === code && now - had.updated_at < 6 * 3600_000) return json({subscriptionId: had.provider_id, key: env('RAZORPAY_KEY_ID')});
  const won = await db.prepare(`INSERT INTO billing_subs (user_id, test, plan, status, provider_id, current_end, cancel_at_end, lock_at, updated_at) VALUES (?, ?, ?, 'creating', NULL, NULL, 0, ?, ?)
    ON CONFLICT(user_id, test) DO UPDATE SET status = 'creating', plan = excluded.plan, lock_at = excluded.lock_at
    WHERE billing_subs.status IN ('created', 'halted', 'cancelled', 'completed', 'expired') OR (billing_subs.status = 'creating' AND billing_subs.lock_at < ?) RETURNING provider_id`).bind(userId, m, code, now, now, now - 60_000).first<{provider_id: string | null}>();
  if (!won) return json({error: 'A checkout is already being opened. Try again in a minute.'}, 409);
  try {
    // A previous unpaid or halted subscription must never be charged later.
    if (won.provider_id && had && !terminal.includes(had.status)) await razorpay(`/subscriptions/${won.provider_id}/cancel`, {cancel_at_cycle_end: 0}).catch(() => {});
    const sub = await razorpay<{id: string; status: string}>('/subscriptions', {plan_id: await planId(db, code), total_count: plans[code].period === 'annual' ? 10 : 120, customer_notify: 1, notes: {user_id: userId, plan: code}});
    await db.prepare("UPDATE billing_subs SET status = ?, provider_id = ?, current_end = NULL, cancel_at_end = 0, lock_at = NULL, updated_at = ? WHERE user_id = ? AND test = ? AND status = 'creating'").bind(sub.status, sub.id, Date.now(), userId, m).run();
    return json({subscriptionId: sub.id, key: env('RAZORPAY_KEY_ID')});
  } catch (e) {
    await db.prepare("UPDATE billing_subs SET status = 'cancelled', lock_at = NULL WHERE user_id = ? AND test = ? AND status = 'creating'").bind(userId, m).run();
    throw e;
  }
}

type RzpSub = {id: string; status: string; current_end?: number | null; notes?: {user_id?: string}};
type RzpInvoice = {payment_id?: string | null; amount_paid?: number; currency?: string; status?: string; paid_at?: number | null};
// Reads the subscription and its paid invoices straight from Razorpay and stores them. Recovers missed or failed
// webhooks, and is how a checkout is confirmed: the browser's word is never enough on its own.
export async function reconcile(userId: string) {
  const db = accountsDb()!; const m = mode();
  const row = await loadSub(userId);
  if (!row?.provider_id) return row;
  const s = await razorpay<RzpSub>(`/subscriptions/${encodeURIComponent(row.provider_id)}`);
  const inv = await razorpay<{items?: RzpInvoice[]}>(`/invoices?subscription_id=${encodeURIComponent(row.provider_id)}&count=100`);
  for (const i of inv.items ?? []) if (i.status === 'paid' && i.payment_id && typeof i.amount_paid === 'number')
    await db.prepare("INSERT INTO payments (id, user_id, subscription_id, amount, currency, status, refunded, test, created_at) VALUES (?, ?, ?, ?, ?, 'captured', 0, ?, ?) ON CONFLICT(id) DO NOTHING")
      .bind(i.payment_id, userId, row.provider_id, i.amount_paid, i.currency ?? 'INR', m, (i.paid_at ?? 0) * 1000 || Date.now()).run();
  await db.prepare('UPDATE billing_subs SET status = ?, current_end = COALESCE(?, current_end), updated_at = ? WHERE user_id = ? AND test = ? AND provider_id = ?')
    .bind(s.status, typeof s.current_end === 'number' ? s.current_end * 1000 : null, Date.now(), userId, m, row.provider_id).run();
  return loadSub(userId);
}

// After checkout: the signature proves the browser really came back from Razorpay with this payment; then Razorpay
// itself is asked for the subscription's state before anything is granted.
export async function verifyCheckout(userId: string, body: {paymentId?: unknown; subscriptionId?: unknown; signature?: unknown}) {
  const [p, s, sig] = [body.paymentId, body.subscriptionId, body.signature].map(v => typeof v === 'string' ? v : '');
  if (!p || !s || !sig || !sameHex(await hmac(env('RAZORPAY_KEY_SECRET')!, `${p}|${s}`), sig)) return json({error: 'The payment could not be confirmed.'}, 400);
  const row = await loadSub(userId);
  if (row?.provider_id !== s) return json({error: 'That subscription is not yours.'}, 403);
  const now = await reconcile(userId);
  const tier = tierOf(true, now && {...now, paid: await latestPaid(s)});
  return json({ok: true, tier});
}

export async function cancel(userId: string) {
  const sub = await loadSub(userId);
  if (!sub?.provider_id || !['active', 'authenticated', 'pending', 'created'].includes(sub.status)) return json({error: 'There is no subscription to cancel.'}, 400);
  // At the end of the period: the learner keeps what they paid for. Unpaid checkouts are cancelled at once.
  const now = sub.status === 'created';
  await razorpay(`/subscriptions/${sub.provider_id}/cancel`, {cancel_at_cycle_end: now ? 0 : 1});
  await accountsDb()!.prepare(now ? "UPDATE billing_subs SET status = 'cancelled', updated_at = ? WHERE user_id = ? AND test = ?" : 'UPDATE billing_subs SET cancel_at_end = 1, updated_at = ? WHERE user_id = ? AND test = ?').bind(Date.now(), userId, mode()).run();
  return json({ok: true});
}

// Called before an account is erased, so nobody keeps being charged for an account that no longer exists.
// Payment rows lose their user link but stay, for tax records and refunds.
export async function forgetBilling(userId: string) {
  const db = accountsDb()!;
  const sub = await loadSub(userId).catch(() => null);
  if (sub?.provider_id && !terminal.includes(sub.status)) await razorpay(`/subscriptions/${sub.provider_id}/cancel`, {cancel_at_cycle_end: 0});
  await db.batch([db.prepare('DELETE FROM billing_subs WHERE user_id = ?').bind(userId), db.prepare('UPDATE payments SET user_id = NULL WHERE user_id = ?').bind(userId)]);
}

export async function receipt(userId: string, paymentId: string) {
  const row = await accountsDb()!.prepare('SELECT id FROM payments WHERE id = ? AND user_id = ? AND test = ?').bind(paymentId, userId, mode()).first();
  if (!row) return json({error: 'Not found.'}, 404);
  const pay = await razorpay<{invoice_id?: string}>(`/payments/${encodeURIComponent(paymentId)}`);
  if (!pay.invoice_id) return json({error: 'No receipt for this payment yet.'}, 404);
  const inv = await razorpay<{short_url?: string}>(`/invoices/${encodeURIComponent(pay.invoice_id)}`);
  return inv.short_url?.startsWith('https://') ? new Response(null, {status: 302, headers: {Location: inv.short_url}}) : json({error: 'No receipt for this payment yet.'}, 404);
}

type Entity = {id?: unknown; status?: unknown; current_end?: unknown; amount?: unknown; currency?: unknown; created_at?: unknown; payment_id?: unknown; notes?: {user_id?: unknown}};
type Event = {event?: string; created_at?: number; payload?: {subscription?: {entity?: Entity}; payment?: {entity?: Entity}; refund?: {entity?: Entity}}};
// Razorpay signs the raw body with the webhook secret of the mode it was set up in (test and live webhooks have
// different secrets). Processing is idempotent and the event id is stored only AFTER it succeeds, so a failure
// returns 500 and Razorpay's retry runs it again. An older event never overwrites a newer state.
export async function webhook(req: Request) {
  const secret = env('RAZORPAY_WEBHOOK_SECRET'); const db = accountsDb();
  if (!secret || !db) return json({error: 'Not configured.'}, 503);
  const raw = await req.text();
  if (raw.length > 100_000) return json({error: 'Too large.'}, 413);
  const sig = await hmac(secret, raw);
  if (!sameHex(sig, req.headers.get('x-razorpay-signature') ?? '')) return json({error: 'Bad signature.'}, 401);
  let ev: Event; try {ev = JSON.parse(raw);} catch {return json({error: 'Bad body.'}, 400);}
  const id = req.headers.get('x-razorpay-event-id') || `${ev.event}:${ev.created_at}:${sig.slice(0, 16)}`;
  if (await db.prepare('SELECT 1 AS x FROM billing_events WHERE id = ?').bind(id).first()) return json({ok: true, duplicate: true});
  try {await apply(db, ev);} catch {return json({error: 'Will retry.'}, 500);}
  await db.prepare('INSERT INTO billing_events (id, type, received_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').bind(id, String(ev.event), Date.now()).run();
  return json({ok: true});
}

async function apply(db: DB, ev: Event) {
  const m = mode(); const at = (ev.created_at ?? 0) * 1000 || Date.now();
  const s = ev.payload?.subscription?.entity, pay = ev.payload?.payment?.entity, ref = ev.payload?.refund?.entity;
  const sid = typeof s?.id === 'string' ? s.id : null;
  // Whose subscription is this, in this mode? Our own row first; else the user id we put in its notes (signed by Razorpay).
  const mine = sid ? await db.prepare('SELECT user_id FROM billing_subs WHERE provider_id = ? AND test = ?').bind(sid, m).first<{user_id: string}>() : null;
  const noted = typeof s?.notes?.user_id === 'string' ? s.notes.user_id : null;
  if (sid && mine) {
    const end = typeof s!.current_end === 'number' ? s!.current_end * 1000 : null;
    await db.prepare('UPDATE billing_subs SET status = ?, current_end = COALESCE(?, current_end), updated_at = ? WHERE provider_id = ? AND test = ? AND updated_at <= ?').bind(String(s!.status), end, at, sid, m, at).run();
  }
  if (pay && typeof pay.id === 'string' && typeof pay.amount === 'number') {
    const owner = mine?.user_id ?? noted;
    // A payment on a subscription that is not the user's current one (e.g. paid in a second tab before the
    // reservation existed) is a duplicate: stop that subscription and give the money back automatically.
    const elsewhere = sid && !mine ? await db.prepare('SELECT 1 AS x FROM billing_subs WHERE provider_id = ?').bind(sid).first() : null;
    if (elsewhere) return; // belongs to the other mode (test vs live): never touched from here
    const duplicate = !!sid && !mine && !!owner;
    await db.prepare('INSERT INTO payments (id, user_id, subscription_id, amount, currency, status, refunded, test, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?) ON CONFLICT(id) DO UPDATE SET status = CASE WHEN payments.status IN (\'duplicate\', \'refunded\') THEN payments.status ELSE excluded.status END, user_id = COALESCE(payments.user_id, excluded.user_id)')
      .bind(pay.id, owner, sid, pay.amount, String(pay.currency ?? 'INR'), duplicate ? 'duplicate' : String(pay.status ?? 'captured'), m, typeof pay.created_at === 'number' ? pay.created_at * 1000 : at).run();
    if (duplicate) {
      await razorpay(`/subscriptions/${sid}/cancel`, {cancel_at_cycle_end: 0}).catch(() => {});
      await razorpay(`/payments/${pay.id}/refund`, {notes: {reason: 'duplicate subscription'}}).catch(() => {}); // admin page counts any left unrefunded
    }
  }
  if (ref && typeof ref.payment_id === 'string' && typeof ref.amount === 'number' && ev.event === 'refund.processed')
    await db.prepare("UPDATE payments SET refunded = MIN(amount, refunded + ?), status = CASE WHEN refunded + ? >= amount THEN 'refunded' ELSE status END WHERE id = ? AND test = ?").bind(ref.amount, ref.amount, ref.payment_id, m).run();
}

// Admin: re-reads every unfinished subscription of this mode from Razorpay (recovers anything webhooks missed).
export async function reconcileAll() {
  const rows = await accountsDb()!.prepare("SELECT user_id FROM billing_subs WHERE test = ? AND provider_id IS NOT NULL AND status NOT IN ('cancelled', 'completed', 'expired') LIMIT 200").bind(mode()).all<{user_id: string}>();
  let ok = 0, failed = 0;
  for (const r of rows.results) await reconcile(r.user_id).then(() => ok++, () => failed++);
  return {checked: rows.results.length, ok, failed};
}

// Counts only: no emails or personal details leave the database for the admin page. Split by test/live everywhere.
export async function adminStats(now = Date.now()) {
  const db = accountsDb()!; const d7 = now - 7 * 864e5, d30 = now - 30 * 864e5;
  const one = <T,>(sql: string, ...v: unknown[]) => db.prepare(sql).bind(...v).first<T>();
  const all = <T,>(sql: string, ...v: unknown[]) => db.prepare(sql).bind(...v).all<T>().then(r => r.results);
  const monthly = `CASE plan ${Object.entries(plans).map(([c, p]) => `WHEN '${c}' THEN ${p.period === 'annual' ? Math.round(p.amount / 12) : p.amount}`).join(' ')} ELSE 0 END`;
  return {
    users: await one('SELECT COUNT(*) AS total, COALESCE(SUM(created_at > ?), 0) AS new7, COALESCE(SUM(created_at > ?), 0) AS new30, COALESCE(SUM(google_sub IS NOT NULL), 0) AS google FROM users', d7, d30),
    learners: await one("SELECT COUNT(*) AS synced, COALESCE(SUM(updated_at > ?), 0) AS active7, COALESCE(SUM(updated_at > ?), 0) AS active30, ROUND(AVG(json_array_length(data, '$.completed')), 1) AS avgLessons, COALESCE(SUM(json_array_length(data, '$.completed') >= 30), 0) AS past30 FROM progress", d7, d30),
    subscriptions: await all("SELECT plan, status, test, COUNT(*) AS n FROM billing_subs WHERE status != 'creating' GROUP BY plan, status, test ORDER BY test, plan, status"),
    // Premium now = the same rule the app uses: granting status, period not over, latest payment captured and unrefunded.
    premium: await all(`SELECT s.test, COUNT(*) AS n, SUM(${monthly.replace(/plan/g, 's.plan')}) AS mrr FROM billing_subs s WHERE (s.status IN ('active', 'authenticated', 'pending') OR (s.status = 'cancelled' AND s.current_end > ?)) AND (s.current_end IS NULL OR s.current_end > ?)
      AND EXISTS (SELECT 1 FROM payments p WHERE p.subscription_id = s.provider_id AND p.test = s.test AND p.created_at = (SELECT MAX(created_at) FROM payments q WHERE q.subscription_id = s.provider_id AND q.test = s.test) AND p.status = 'captured' AND p.refunded < p.amount) GROUP BY s.test`, now, now),
    revenue: await all("SELECT currency, test, SUM(amount - refunded) AS net, SUM(refunded) AS refunded, COALESCE(SUM(CASE WHEN created_at > ? THEN amount - refunded END), 0) AS net30, COUNT(*) AS payments FROM payments WHERE status IN ('captured', 'refunded', 'duplicate') GROUP BY currency, test", d30),
    attention: await one("SELECT COALESCE(SUM(status = 'duplicate' AND refunded < amount), 0) AS duplicatesUnrefunded FROM payments"),
  };
}

// The server-side premium check. Every paid feature that the server serves goes through this; the browser's own
// check only decides what to show. Tier comes from status(), i.e. from Razorpay-confirmed payment records.
export async function premiumUser(request: Request): Promise<{user: {id: string; email: string}} | {error: Response}> {
  const a = await import('@/lib/account.server');
  const user = accountsDb() ? await a.currentUser(request) : null;
  if (!user) return {error: json({error: 'Sign in first.'}, 401, {'cache-control': 'no-store'})};
  if ((await status(user.id, user.email)).tier !== 'premium') return {error: json({error: 'This is part of Alif Plus.'}, 403, {'cache-control': 'no-store'})};
  return {user};
}
export async function plusContent(id: string | null) {
  const db = accountsDb()!;
  const live = 'published = 1 AND reviewed_by IS NOT NULL';
  if (id) {
    const item = await db.prepare(`SELECT id, kind, title, body FROM plus_content WHERE id = ? AND ${live}`).bind(id.slice(0, 80)).first<{id: string; kind: string; title: string; body: string}>();
    return item ? json({...item, body: JSON.parse(item.body) as unknown}, 200, {'cache-control': 'private, no-store'}) : json({error: 'Not found.'}, 404, {'cache-control': 'no-store'});
  }
  const list = await db.prepare(`SELECT id, kind, title FROM plus_content WHERE ${live} ORDER BY created_at DESC LIMIT 200`).all();
  return json({items: list.results}, 200, {'cache-control': 'private, no-store'});
}
