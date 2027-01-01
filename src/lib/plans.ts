// Plans and entitlements. Safe for the browser: no secrets. The server is the only place that grants premium.
// Prices are a PROPOSAL awaiting the owner's approval (docs/product/commercial-plan.md); billing stays off in
// production until then (BILLING_MODE unset), and test mode is shown only to admin accounts.
export type Tier = 'free' | 'registered' | 'premium';
export type Period = 'monthly' | 'annual';
export const plans = {
  'plus-monthly': {period: 'monthly' as Period, amount: 14900, currency: 'INR', label: 'Alif Plus, monthly'},
  'plus-annual': {period: 'annual' as Period, amount: 99900, currency: 'INR', label: 'Alif Plus, yearly'},
};
export type PlanCode = keyof typeof plans;
export const isPlan = (c: unknown): c is PlanCode => typeof c === 'string' && Object.hasOwn(plans, c);

// Feature keys, never plan names, are what code checks. The whole core course stays in 'free': lessons, narration,
// stories and review use material licensed for education only, so none of it may ever be paid for.
const free = ['course', 'stories', 'review', 'writing', 'offline', 'certificate'] as const;
const registered = [...free, 'sync', 'dashboard', 'export'] as const;
const premium = [...registered, 'insights', 'worksheets.custom', 'stories.original', 'family'] as const;
export type Feature = (typeof premium)[number];
export const features: Record<Tier, readonly Feature[]> = {free, registered, premium};

// Premium needs BOTH a subscription state that still grants it (active; a renewal being retried, 'pending'; or
// cancelled with paid time left) AND a latest payment that was captured and not refunded (paid).
export type Sub = {status: string; current_end: number | null; paid?: boolean} | null;
export const tierOf = (signedIn: boolean, sub: Sub, now = Date.now()): Tier =>
  !signedIn ? 'free' : sub && sub.paid && (['active', 'authenticated', 'pending'].includes(sub.status) || (sub.status === 'cancelled' && (sub.current_end ?? 0) > now)) && (sub.current_end === null || sub.current_end > now) ? 'premium' : 'registered';
export const can = (tier: Tier, f: Feature) => features[tier].includes(f);
export const money = (amount: number, currency: string) => new Intl.NumberFormat('en-IN', {style: 'currency', currency, maximumFractionDigits: amount % 100 ? 2 : 0}).format(amount / 100);
