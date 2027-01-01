# Accounts: design and security assessment

## Why Cloudflare D1
- **Cost:** Alif already runs on this Cloudflare account. D1's free tier (5 GB, 5 million reads and 100,000 writes a day) covers tens of thousands of learners, and nothing new is bought.
- **Setup:** the existing deploy key can already create D1 databases; the deploy creates `alif-accounts` and applies `db/accounts.sql` itself.
- **Data location:** learner data stays with the vendor that already serves the app. There is no extra processor apart from Resend, which delivers the email codes, and Google, for those who choose it.
- **The trade-off:** we own the sign-in code. To keep that small and auditable: there are no passwords, Web Crypto only, no new dependencies, and every rule below is covered by a browser test.

Supabase was the alternative. It was ruled out because the owner's free project limit is used up and free projects pause after a week without use.

## Sign-in
- **Email code.** The code has 6 digits from `crypto.getRandomValues` and lasts 10 minutes. It allows 5 tries and works once. It is stored only as `SHA-256(email:code)`.
- **Google.** Google sign-in uses the authorization-code flow with PKCE and a one-time `state`. Both are kept in a 10-minute HttpOnly cookie. The server reads the email from Google's `userinfo` endpoint and refuses it unless `email_verified` is true. It then matches the Google id, and falls back to the verified email, so email codes and Google reach one account.
- **Recovery.** There is no password. Anyone who can receive email at the address can sign in, including someone who lost access to Google.
- **Rate limits** are shared through D1:
  - 5 codes an hour per email address;
  - 20 an hour per network address;
  - 90 a day in total, to stay inside Resend's free 100 a day.

## Sessions
- The session token is 256 bits of randomness. It lives only in the cookie `__Host-alif_session` (HttpOnly, Secure, SameSite=Lax, Path=/). The database stores only its SHA-256, and the session expires after 30 days.
- POST and DELETE requests are refused unless `Origin` is the site itself. Together with SameSite=Lax, this blocks cross-site request forgery.
- "Sign out on all devices" deletes every session of the account.

## Data
- **Stored per account:** the email address; the Google id, if used; when the account was made and when 18+ was confirmed; the progress copy; and session hashes.
- **Progress is validated on the server** with the same `normalizeProgress` used for device data. It is capped at 200 KB, and the certificate name is removed before it is stored.
- **Sync merges rather than overwrites** (`mergeProgress`, unit tested):
  - lessons, tasks and study days are unioned;
  - for XP and for each practised item, the larger value wins;
  - settings come from the copy with more XP.

  The server merges on every save, so two devices never overwrite each other.
- **Guests** never contact the account server.
- **Deletion** removes the user, progress and sessions in one batch. Progress on the device is kept.
- **Export:** `GET /api/account?export=1` returns everything the account holds.

## Children
Accounts are for adults (18+), as India's DPDP Act and COPPA require. Without that confirmation, no account is created, by email code or by Google.

If the learner type on the device is child or teen, the account page first shows a grown-up check and explains that a parent or guardian may create an account to keep that device's progress. The account stores no child name or personal details. Family profiles (several learners under one guardian) come later, after a legal review.

## Tested in a browser (`wrangler dev`, local D1, test-only code display)
- Email sign-in.
- Guest progress moving into the account, with the name kept off the account.
- A second device merging with nothing lost, and sync in both directions.
- The grown-up check on a child device.
- Refusing an account without 18+ confirmation.
- Locking a code after 5 wrong tries.
- Sign-out keeping device progress.
- Sign-out on all devices.
- The offline failure message.
- Deletion: confirmed, data gone, device progress kept, and the email free again.
- A fresh device restoring progress and settings and skipping onboarding.
- The Google button when Google is not configured.
- A guest making no account requests.

Still to test in production, once the owner adds the keys: a real Resend email, and a real Google sign-in.

## Security tests under concurrent requests (`sec.mjs` pattern, run 3 times against a local Worker)
Each one failed before the hardening commit and passes after it:
- **One code, 20 simultaneous verifies:** exactly 1 session is created. The code is used up with a single conditional `DELETE … RETURNING`.
- **50 simultaneous wrong guesses:** at most 5 are checked against the code. Each try is counted with one `UPDATE … attempts < 5 RETURNING` before the comparison, and after that the right code is refused. (Before the fix, 13 guesses were checked.)
- **20 devices syncing at the same moment:** all 20 lessons are kept. The write is a compare-and-swap on `updated_at` that re-merges and retries. (Before the fix, 2 of 20 were kept.)
- **Two simultaneous first sign-ins:** they create one account (`INSERT … ON CONFLICT DO NOTHING`, then a read).
- **Isolation:** account B cannot read A, a forged token is refused, and a cross-site write is refused.
- **Sign out on all devices:** revokes every session.
- **Deletion:** kills the session, and an account made again with the same email starts empty.
- **Test-mode codes** need both the flag and a loopback address (127.0.0.1, localhost or ::1). A unit test checks that every public host name is refused and that no workflow sets the flag.
