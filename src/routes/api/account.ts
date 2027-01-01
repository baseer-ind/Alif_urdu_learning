import {createFileRoute} from '@tanstack/react-router';

// GET: what sign-in is available and who is signed in (?export=1 downloads the account's data).
// POST {action}: code, verify, sync, signout, signout-all. DELETE: erase the account and everything stored with it.
export const Route = createFileRoute('/api/account')({
  server: {handlers: {
    GET: async ({request}) => {
      const a = await import('@/lib/account.server');
      const status = a.accountStatus(request);
      const user = status.ready ? await a.currentUser(request) : null;
      if (new URL(request.url).searchParams.get('export') === '1') {
        if (!user) return a.json({error: 'Sign in first.'}, 401);
        const data = {account: await a.accountInfo(user.id), progress: (await a.loadProgress(user.id))?.progress ?? null};
        return a.json(data, 200, {'Content-Disposition': 'attachment; filename="alif-account.json"'});
      }
      const info = user ? await a.accountInfo(user.id) : null;
      return a.json({status, user: info && {email: info.email, google: Boolean(info.google), createdAt: info.created_at}});
    },
    POST: async ({request}) => {
      const a = await import('@/lib/account.server');
      if (a.foreign(request)) return a.json({error: 'Refused.'}, 403);
      if (!a.accountsDb()) return a.json({error: 'Accounts are not available right now.'}, 503);
      const text = await request.text();
      if (text.length > 250_000) return a.json({error: 'Too large.'}, 413);
      let body: {action?: string; email?: unknown; code?: unknown; adult?: unknown; progress?: unknown};
      try {body = JSON.parse(text);} catch {return a.json({error: 'Bad request.'}, 400);}
      if (body.action === 'code' || body.action === 'verify') {
        const email = a.validEmail(body.email);
        if (!email) return a.json({error: 'Enter a valid email address.'}, 400);
        if (body.action === 'code') return a.sendCode(request, email);
        const r = await a.checkCode(email, String(body.code ?? '').trim(), body.adult === true);
        if ('error' in r) return a.json({error: r.error}, r.status);
        return a.json({ok: true}, 200, {'Set-Cookie': await a.startSession(request, r.userId)});
      }
      const user = await a.currentUser(request);
      if (!user) return a.json({error: 'Signed out.'}, 401);
      if (body.action === 'sync') return a.saveProgress(user.id, JSON.stringify(body.progress ?? {}));
      if (body.action === 'signout' || body.action === 'signout-all')
        return a.json({ok: true}, 200, {'Set-Cookie': await a.endSession(request, user.id, body.action === 'signout-all', user.token)});
      return a.json({error: 'Unknown action.'}, 400);
    },
    DELETE: async ({request}) => {
      const a = await import('@/lib/account.server');
      if (a.foreign(request)) return a.json({error: 'Refused.'}, 403);
      const user = a.accountsDb() ? await a.currentUser(request) : null;
      if (!user) return a.json({error: 'Signed out.'}, 401);
      // Cancel any subscription first, so nobody is charged for an account that no longer exists.
      try {await (await import('@/lib/billing.server')).forgetBilling(user.id);} catch {return a.json({error: 'Your subscription could not be cancelled, so the account was not deleted. Try again in a minute.'}, 502);}
      await a.deleteAccount(user.id);
      return a.json({deleted: true}, 200, {'Set-Cookie': await a.endSession(request, user.id, true, user.token)});
    },
  }},
});
