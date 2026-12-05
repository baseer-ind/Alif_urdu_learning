# Deploying Alif

Alif is a TanStack Start app that builds to a **Cloudflare Worker**. It runs
fully on Cloudflare's **free** tier — no paid services are required. Progress
is stored on each device; narration uses the browser's built-in Urdu/Arabic
voice unless you add a Google key.

---

## 1. Build

```bash
bun install
bun run build
```

This produces `.output/` (the Worker bundle) and generates
`.output/server/wrangler.json` automatically.

## 2. Deploy to Cloudflare (free)

You need a free Cloudflare account. Only you can do this step — it signs in
as you.

```bash
npx wrangler login                                   # opens the browser once
npx wrangler deploy --config .output/server/wrangler.json
```

Wrangler prints your live URL, e.g. `https://alif-urdu-learning.<you>.workers.dev`.
Re-run the two build + deploy commands any time to ship an update.

**Or deploy automatically on every push:** this repo already includes
`.github/workflows/deploy.yml`. Add two secrets in GitHub → Settings → Secrets
and variables → Actions — `CLOUDFLARE_API_TOKEN` (Cloudflare → My Profile → API
Tokens → "Edit Cloudflare Workers" template) and `CLOUDFLARE_ACCOUNT_ID`
(Workers & Pages → Account ID) — and every push to `main` builds and deploys
for you. No local wrangler needed after that.

**Test gate.** The workflow has two jobs. `test` runs on every push to `main`
and every pull request: `bun install --frozen-lockfile`, `bun run test`
(Vitest), `bun run build`. `deploy` runs only on a push to `main` and only
after `test` succeeds, so a failing test or a broken build blocks the deploy
instead of shipping. To see why a run failed, open the repo's **Actions** tab,
click the red run, and expand the failing step; fix the test or build locally
with the same two commands, then push again. A run can also be re-run from the
same page (**Re-run jobs**) if the failure was transient (e.g. a registry
outage). Note that `--frozen-lockfile` means a `package.json` change must be
committed together with the updated `bun.lock` (run `bun install` locally).

## 3. (Optional) Turn on Google cloud narration

Skip this and the app still talks, using the device's built-in voice. To use
your Google Cloud Text-to-Speech credits instead:

```bash
npx wrangler secret put GOOGLE_TTS_API_KEY --config .output/server/wrangler.json
# paste the key when prompted
```

Note: the voice is `ur-IN` (Indian Urdu) — the best Google offers for Urdu. To a
native Pakistani-Urdu ear it can lean Hindi. True `ur-PK` needs Azure or human
recordings, which are a paid/manual step we deliberately did not take.

## 3b. (Optional) Turn on read-aloud mic grading (cloud speech-to-text)

Without this, the mic grading uses the browser's recognizer, which only works on
devices that have Urdu dictation installed. Turning it on makes it work on every
device — the phone records the reading and Google transcribes it.

1. In Google Cloud, **enable the Speech-to-Text API**, then create an **API key
   restricted to Speech-to-Text**.
2. **Set a per-day quota on that key** (Google Cloud → APIs & Services → the
   Speech-to-Text API → Quotas). This cap is what actually protects your bill —
   budget alerts only warn, they don't stop spending.
3. Add it as a Worker secret:
   ```bash
   npx wrangler secret put GOOGLE_STT_API_KEY --config .output/server/wrangler.json
   ```
   (If you leave this unset but have `GOOGLE_TTS_API_KEY`, that key is used as a
   fallback — but a separate restricted key is safer.)

The endpoint (`/api/public/urdu-stt`) caps recording size, and the client only
records ~8-second clips. Accuracy for Urdu is good, not perfect. Works today on
Android Chrome; iOS support depends on the browser's audio recording.

## 4. Accounts

v1 has **no accounts and no login** — progress is device-local by design. The
auth scaffolding has been removed. The only remaining Supabase hook is an
*optional* server-side cache for cloud narration MP3s (step 3); it stays
dormant and inline-only unless you set the `SUPABASE_*` secrets, and narration
works fine without it. Adding real accounts later is a separate feature, not a
config toggle.

## 5. Launch: share the link, people install the PWA

No app store needed. Once it's live (steps 1–2), the URL *is* the product:

- **Share the URL.** On a phone, the browser offers "Add to Home Screen" /
  "Install app"; it then opens full-screen with its own icon, like a native
  app, and works offline after the first visit.
- **Nicer URL (optional, free):** in the Cloudflare dashboard → your Worker →
  Settings → Domains & Routes, attach a custom domain or a `*.pages.dev` style
  route so you can hand out something cleaner than `*.workers.dev`.
- **To update the app later,** just deploy again (step 2). The service worker
  picks up the new version automatically on the user's next visit.

---

## Security — do this now

The two Google API keys shared earlier in chat are exposed. **Regenerate (or
delete) them in Google Cloud Console → APIs & Services → Credentials**, and use
the new key only via `wrangler secret put` (step 3) — never commit it. The repo
is clean: secrets live in Worker secrets, and only `.env.example` (blank
placeholders) is tracked.
