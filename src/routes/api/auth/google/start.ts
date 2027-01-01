import {createFileRoute} from '@tanstack/react-router';

// Google sign-in, step 1: PKCE and a one-time state, kept in a short-lived HttpOnly cookie, then off to Google.
export const Route = createFileRoute('/api/auth/google/start')({
  server: {handlers: {GET: async ({request}) => {
    const a = await import('@/lib/account.server');
    const id = process.env['GOOGLE_OAUTH_CLIENT_ID']?.trim();
    if (!id || !a.accountsDb()) return Response.redirect(new URL('/account?error=google', request.url).toString(), 302);
    const state = a.randomToken(16), verifier = a.randomToken(32), adult = new URL(request.url).searchParams.get('adult') === '1' ? '1' : '0';
    const challenge = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({client_id: id, redirect_uri: new URL('/api/auth/google/callback', request.url).toString(), response_type: 'code', scope: 'openid email',
      state, code_challenge: challenge, code_challenge_method: 'S256', prompt: 'select_account'}).toString();
    return new Response(null, {status: 302, headers: {Location: url.toString(), 'Set-Cookie': a.cookie(request, 'alif_oauth', `${state}.${verifier}.${adult}`, 600), 'Cache-Control': 'no-store'}});
  }}},
});
