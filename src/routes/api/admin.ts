import {createFileRoute} from '@tanstack/react-router';

// Admin numbers, for accounts listed in ADMIN_EMAILS only. Counts, never personal details.
export const Route = createFileRoute('/api/admin')({
  server: {handlers: {GET: async ({request}) => {
    const a = await import('@/lib/account.server'), b = await import('@/lib/billing.server');
    const user = a.accountsDb() ? await a.currentUser(request) : null;
    if (!user || !b.isAdmin(user.email)) return a.json({error: 'Not allowed.'}, 403);
    return a.json({stats: await b.adminStats(), billing: {mode: process.env['BILLING_MODE'] ?? 'off', test: b.testKeys(), webhook: Boolean(process.env['RAZORPAY_WEBHOOK_SECRET'])}}, 200, {'Cache-Control': 'no-store'});
  }}},
});
