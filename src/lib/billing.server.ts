// Subscriptions through Razorpay. Off unless BILLING_MODE is 'test' or 'live'; 'live' also needs live keys, and
// test mode is offered only to admin accounts. Premium is granted ONLY from rows written here after a verified
// checkout signature or a verified webhook, never from anything the browser says.
import {accountsDb, json, type DB} from '@/lib/account.server';
import {isPlan, plans, tierOf, type PlanCode, type Sub} from '@/lib/plans';

const env = (k: string) => process.env[k]?.trim() || undefined;
const API = 'https://api.razorpay.com/v1';
export const admins = () => (env('ADMIN_EMAILS') ?? '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
export const isAdmin = (email: string) => admins().includes(email.toLowerCase());
export const testKeys = () => (env('RAZORPAY_KEY_ID') ?? '').startsWith('rzp_test_');
// Who may see checkout now: nobody when off or keys are missing; admins in test mode; everyone in live mode with live keys.
export function billingOpen(email: string | null) {
  const mode = env('BILLING_MODE');
  if (!env('RAZORPAY_KEY_ID') || !env('RAZORPAY_KEY_SECRET') || !accountsDb()) return false;
  if (mode === 'live') return !testKeys();
  return mode === 'test' && testKeys() && !!email && isAdmin(email);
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

// Razorpay plan ids are created once per plan and price, then remembered, so nothing has to be set up by hand.
async function planId(db: DB, code: PlanCode) {
  const p = plans[code]; const key = `${code}:${p.amount}:${p.currency}:${testKeys() ? 'test' : 'live'}`;
  const known = await db.prepare('SELECT provider_plan_id AS id FROM billing_plans WHERE code = ?').bind(key).first<{id: string}>();
  if (known) return known.id;
  const made = await razorpay<{id: string}>('/plans', {period: p.period === 'annual' ? 'yearly' : 'monthly', interval: 1, item: {name: p.label, amount: p.amount, currency: p.currency}});
  await db.prepare('INSERT INTO billing_plans (code, provider_plan_id) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(key, made.id).run();
  return (await db.prepare('SELECT provider_plan_id AS id FROM billing_plans WHERE code = ?').bind(key).first<{id: string}>())!.id;
}

export const loadSub = (userId: string) => accountsDb()!.prepare('SELECT plan, period, status, provider_id, current_end, cancel_at_end, test FROM subscriptions WHERE user_id = ?').bind(userId).first<{plan: string; period: string; status: string; provider_id: string; current_end: number | null; cancel_at_end: number; test: number}>();

export async function status(userId: string, email: string) {
  const db = accountsDb()!;
  const sub = await loadSub(userId);
  const payments = await db.prepare('SELECT id, amount, currency, status, refunded, created_at FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 24').bind(userId).all<{id: string}>();
  return {tier: tierOf(true, sub as Sub), sub: sub && {plan: sub.plan, period: sub.period, status: sub.status, currentEnd: sub.current_end, cancelAtEnd: !!sub.cancel_at_end, test: !!sub.test}, payments: payments.results, open: billingOpen(email), test: testKeys(), key: billingOpen(email) ? env('RAZORPAY_KEY_ID') : undefined, admin: isAdmin(email)};
}

const granting = ['active', 'authenticated', 'pending'];
export async function subscribe(userId: string, code: unknown) {
  if (!isPlan(code)) return json({error: 'Unknown plan.'}, 400);
  const db = accountsDb()!;
  const had = await loadSub(userId);
  if (had && granting.includes(had.status)) return json({error: 'You already have Alif Plus.'}, 409);
  const sub = await razorpay<{id: string; status: string}>('/subscriptions', {plan_id: await planId(db, code), total_count: plans[code].period === 'annual' ? 10 : 120, customer_notify: 1, notes: {user_id: userId, plan: code}});
  // A new checkout replaces an unpaid or ended one. Only the webhook or a verified signature makes it active.
  await db.prepare('INSERT INTO subscriptions (user_id, plan, period, status, provider_id, current_end, cancel_at_end, test, updated_at) VALUES (?, ?, ?, ?, ?, NULL, 0, ?, ?) ON CONFLICT(user_id) DO UPDATE SET plan = excluded.plan, period = excluded.period, status = excluded.status, provider_id = excluded.provider_id, current_end = NULL, cancel_at_end = 0, test = excluded.test, updated_at = excluded.updated_at WHERE subscriptions.status NOT IN (\'active\', \'authenticated\', \'pending\')')
    .bind(userId, code, plans[code].period, sub.status, sub.id, testKeys() ? 1 : 0, Date.now()).run();
  return json({subscriptionId: sub.id, key: env('RAZORPAY_KEY_ID')});
}

// Checkout hands back a signature over "payment_id|subscription_id" made with our key secret. A valid one proves the
// first payment went through; the webhook then fills in the period and the payment record.
export async function verifyCheckout(userId: string, body: {paymentId?: unknown; subscriptionId?: unknown; signature?: unknown}) {
  const [p, s, sig] = [body.paymentId, body.subscriptionId, body.signature].map(v => typeof v === 'string' ? v : '');
  if (!p || !s || !sig || !sameHex(await hmac(env('RAZORPAY_KEY_SECRET')!, `${p}|${s}`), sig)) return json({error: 'The payment could not be confirmed.'}, 400);
  const r = await accountsDb()!.prepare("UPDATE subscriptions SET status = 'authenticated', updated_at = ? WHERE user_id = ? AND provider_id = ? AND status = 'created' RETURNING status").bind(Date.now(), userId, s).first();
  return r || (await loadSub(userId))?.provider_id === s ? json({ok: true}) : json({error: 'That subscription is not yours.'}, 403);
}

export async function cancel(userId: string, now: boolean) {
  const sub = await loadSub(userId);
  if (!sub || !['active', 'authenticated', 'pending', 'created'].includes(sub.status)) return json({error: 'There is no subscription to cancel.'}, 400);
  // At the end of the period: the learner keeps what they paid for. Account deletion cancels at once instead.
  await razorpay(`/subscriptions/${sub.provider_id}/cancel`, {cancel_at_cycle_end: now || sub.status === 'created' ? 0 : 1});
  await accountsDb()!.prepare(now ? "UPDATE subscriptions SET status = 'cancelled', updated_at = ? WHERE user_id = ?" : 'UPDATE subscriptions SET cancel_at_end = 1, updated_at = ? WHERE user_id = ?').bind(Date.now(), userId).run();
  return json({ok: true});
}

// Called before an account is erased, so nobody keeps being charged for an account that no longer exists.
// Payment rows lose their user link but stay, for tax records and refunds.
export async function forgetBilling(userId: string) {
  const sub = await loadSub(userId).catch(() => null);
  if (sub && ['active', 'authenticated', 'pending', 'created'].includes(sub.status)) await razorpay(`/subscriptions/${sub.provider_id}/cancel`, {cancel_at_cycle_end: 0});
  const db = accountsDb()!;
  await db.batch([db.prepare('DELETE FROM subscriptions WHERE user_id = ?').bind(userId), db.prepare('UPDATE payments SET user_id = NULL WHERE user_id = ?').bind(userId)]);
}

export async function receipt(userId: string, paymentId: string) {
  const row = await accountsDb()!.prepare('SELECT id FROM payments WHERE id = ? AND user_id = ?').bind(paymentId, userId).first();
  if (!row) return json({error: 'Not found.'}, 404);
  const pay = await razorpay<{invoice_id?: string}>(`/payments/${encodeURIComponent(paymentId)}`);
  if (!pay.invoice_id) return json({error: 'No receipt for this payment yet.'}, 404);
  const inv = await razorpay<{short_url?: string}>(`/invoices/${encodeURIComponent(pay.invoice_id)}`);
  return inv.short_url?.startsWith('https://') ? new Response(null, {status: 302, headers: {Location: inv.short_url}}) : json({error: 'No receipt for this payment yet.'}, 404);
}

type Entity = {id?: unknown; status?: unknown; current_end?: unknown; amount?: unknown; currency?: unknown; created_at?: unknown; payment_id?: unknown};
type Event = {event?: string; created_at?: number; payload?: {subscription?: {entity?: Entity}; payment?: {entity?: Entity}; refund?: {entity?: Entity}}};
// Razorpay signs the raw body with the webhook secret. Each event id is stored once, so retries change nothing, and an
// older event never overwrites a newer state (events can arrive out of order).
export async function webhook(req: Request) {
  const secret = env('RAZORPAY_WEBHOOK_SECRET'); const db = accountsDb();
  if (!secret || !db) return json({error: 'Not configured.'}, 503);
  const raw = await req.text();
  if (raw.length > 100_000) return json({error: 'Too large.'}, 413);
  if (!sameHex(await hmac(secret, raw), req.headers.get('x-razorpay-signature') ?? '')) return json({error: 'Bad signature.'}, 401);
  let ev: Event; try {ev = JSON.parse(raw);} catch {return json({error: 'Bad body.'}, 400);}
  const id = req.headers.get('x-razorpay-event-id') || `${ev.event}:${ev.created_at}:${(await hmac(secret, raw)).slice(0, 16)}`;
  if (!(await db.prepare('INSERT INTO billing_events (id, type, received_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING RETURNING id').bind(id, String(ev.event), Date.now()).first())) return json({ok: true, duplicate: true});
  const at = (ev.created_at ?? 0) * 1000 || Date.now();
  const s = ev.payload?.subscription?.entity, pay = ev.payload?.payment?.entity, ref = ev.payload?.refund?.entity;
  const test = testKeys() ? 1 : 0;
  if (s && typeof s.id === 'string') {
    const end = typeof s.current_end === 'number' ? s.current_end * 1000 : null;
    await db.prepare('UPDATE subscriptions SET status = ?, current_end = COALESCE(?, current_end), updated_at = ? WHERE provider_id = ? AND updated_at <= ?').bind(String(s.status), end, at, s.id, at).run();
  }
  if (pay && typeof pay.id === 'string' && typeof pay.amount === 'number') {
    const owner = s && typeof s.id === 'string' ? await db.prepare('SELECT user_id FROM subscriptions WHERE provider_id = ?').bind(s.id).first<{user_id: string}>() : null;
    await db.prepare('INSERT INTO payments (id, user_id, subscription_id, amount, currency, status, refunded, test, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?) ON CONFLICT(id) DO UPDATE SET status = excluded.status, user_id = COALESCE(payments.user_id, excluded.user_id)')
      .bind(pay.id, owner?.user_id ?? null, s?.id ?? null, pay.amount, String(pay.currency ?? 'INR'), String(pay.status ?? 'captured'), test, typeof pay.created_at === 'number' ? pay.created_at * 1000 : at).run();
  }
  if (ref && typeof ref.payment_id === 'string' && typeof ref.amount === 'number' && ev.event === 'refund.processed')
    await db.prepare('UPDATE payments SET refunded = MIN(amount, refunded + ?), status = CASE WHEN refunded + ? >= amount THEN \'refunded\' ELSE status END WHERE id = ?').bind(ref.amount, ref.amount, ref.payment_id).run();
  return json({ok: true});
}

// Counts only: no emails or personal details leave the database for the admin page.
export async function adminStats(now = Date.now()) {
  const db = accountsDb()!; const d7 = now - 7 * 864e5, d30 = now - 30 * 864e5;
  const one = <T,>(sql: string, ...v: unknown[]) => db.prepare(sql).bind(...v).first<T>();
  const all = <T,>(sql: string, ...v: unknown[]) => db.prepare(sql).bind(...v).all<T>().then(r => r.results);
  return {
    users: await one('SELECT COUNT(*) AS total, COALESCE(SUM(created_at > ?), 0) AS new7, COALESCE(SUM(created_at > ?), 0) AS new30, COALESCE(SUM(google_sub IS NOT NULL), 0) AS google FROM users', d7, d30),
    learners: await one("SELECT COUNT(*) AS synced, COALESCE(SUM(updated_at > ?), 0) AS active7, COALESCE(SUM(updated_at > ?), 0) AS active30, ROUND(AVG(json_array_length(data, '$.completed')), 1) AS avgLessons, COALESCE(SUM(json_array_length(data, '$.completed') >= 30), 0) AS past30 FROM progress", d7, d30),
    subscriptions: await all('SELECT plan, status, test, COUNT(*) AS n FROM subscriptions GROUP BY plan, status, test ORDER BY test, plan, status'),
    revenue: await all("SELECT currency, test, SUM(amount - refunded) AS net, SUM(refunded) AS refunded, COALESCE(SUM(CASE WHEN created_at > ? THEN amount - refunded END), 0) AS net30, COUNT(*) AS payments FROM payments WHERE status IN ('captured', 'refunded') GROUP BY currency, test", d30),
    mrr: await all(`SELECT test, SUM(CASE plan ${Object.entries(plans).map(([c, p]) => `WHEN '${c}' THEN ${p.period === 'annual' ? Math.round(p.amount / 12) : p.amount}`).join(' ')} ELSE 0 END) AS mrr FROM subscriptions WHERE status IN ('active', 'pending') GROUP BY test`),
  };
}
