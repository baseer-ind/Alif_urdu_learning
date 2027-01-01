import {createFileRoute} from '@tanstack/react-router';

// Google sign-in, step 2: check the state, swap the code (with the PKCE verifier) for a token, read the verified email.
export const Route = createFileRoute('/api/auth/google/callback')({
  server: {handlers: {GET: async ({request}) => {
    const a = await import('@/lib/account.server');
    const url = new URL(request.url); const back = (q: string, extra: Record<string, string> = {}) =>
      new Response(null, {status: 302, headers: {Location: new URL(`/account?${q}`, request.url).toString(), 'Cache-Control': 'no-store', ...extra}});
    const clear = a.cookie(request, 'alif_oauth', '', 0);
    const [state, verifier, adult] = (a.readCookie(request, 'alif_oauth') ?? '').split('.');
    const id = process.env['GOOGLE_OAUTH_CLIENT_ID']?.trim(), secret = process.env['GOOGLE_OAUTH_CLIENT_SECRET']?.trim(); const db = a.accountsDb();
    if (!state || !verifier || url.searchParams.get('state') !== state || !url.searchParams.get('code') || !id || !secret || !db) return back('error=google', {'Set-Cookie': clear});
    const token = await fetch('https://oauth2.googleapis.com/token', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({code: url.searchParams.get('code')!, client_id: id, client_secret: secret, redirect_uri: new URL('/api/auth/google/callback', request.url).toString(), grant_type: 'authorization_code', code_verifier: verifier})});
    const access = token.ok ? ((await token.json()) as {access_token?: string}).access_token : undefined;
    if (!access) return back('error=google', {'Set-Cookie': clear});
    const info = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {headers: {Authorization: `Bearer ${access}`}});
    const me = info.ok ? (await info.json()) as {sub?: string; email?: string; email_verified?: boolean} : {};
    const email = a.validEmail(me.email);
    if (!me.sub || !email || me.email_verified !== true) return back('error=google', {'Set-Cookie': clear});
    const r = await a.findOrCreate(db, {email, googleSub: me.sub}, adult === '1');
    if ('error' in r) return back('error=adult', {'Set-Cookie': clear});
    const headers = new Headers({Location: new URL('/account?signed=1', request.url).toString(), 'Cache-Control': 'no-store'});
    headers.append('Set-Cookie', clear); headers.append('Set-Cookie', await a.startSession(request, r.userId));
    return new Response(null, {status: 302, headers});
  }}},
});
