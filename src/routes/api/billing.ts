import {createFileRoute} from '@tanstack/react-router';

// GET: the signed-in learner's plan, payments and whether checkout is open (?receipt=<payment id> opens its receipt).
// POST {action}: subscribe {plan}, verify {paymentId, subscriptionId, signature}, cancel.
export const Route = createFileRoute('/api/billing')({
  server: {handlers: {
    GET: async ({request}) => {
      const a = await import('@/lib/account.server'), b = await import('@/lib/billing.server');
      const user = a.accountsDb() ? await a.currentUser(request) : null;
      if (!user) return a.json({tier: 'free', open: false});
      const receipt = new URL(request.url).searchParams.get('receipt');
      if (receipt) return b.receipt(user.id, receipt).catch(() => a.json({error: 'The receipt could not be loaded.'}, 502));
      return a.json(await b.status(user.id, user.email));
    },
    POST: async ({request}) => {
      const a = await import('@/lib/account.server'), b = await import('@/lib/billing.server');
      if (a.foreign(request)) return a.json({error: 'Refused.'}, 403);
      const user = a.accountsDb() ? await a.currentUser(request) : null;
      if (!user) return a.json({error: 'Sign in first.'}, 401);
      let body: {action?: string; plan?: unknown; paymentId?: unknown; subscriptionId?: unknown; signature?: unknown};
      try {body = JSON.parse((await request.text()).slice(0, 5000));} catch {return a.json({error: 'Bad request.'}, 400);}
      if (!b.billingOpen(user.email)) return a.json({error: 'Alif Plus is not available yet.'}, 403);
      try {
        if (body.action === 'subscribe') return await b.subscribe(user.id, body.plan);
        if (body.action === 'verify') return await b.verifyCheckout(user.id, body);
        if (body.action === 'cancel') return await b.cancel(user.id, false);
      } catch {return a.json({error: 'The payment service could not be reached. Nothing was charged; try again.'}, 502);}
      return a.json({error: 'Unknown action.'}, 400);
    },
  }},
});
