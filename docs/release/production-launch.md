# Production launch: ARUSA – Alif at alif.arusa.app

Status: release candidate on PR 20 (`release/phase-2-rc`). Nothing here has been done in production yet.
Every step marked **Owner** needs the owner's own account; Claude cannot do it.

## What production is

- One Cloudflare Worker (`baseer-ind-alif-urdu-learning`), deployed by `.github/workflows/deploy.yml` on every push to `main`.
- No accounts, no database of learners: progress lives in the learner's browser (`alif-progress-v1`).
- Narration: the static audio library shipped with the app (`/audio/algieba-v1/`). Words still awaiting native-speaker review play no audio and say so.
- Speech recognition: the browser's own recognizer only. Production builds refuse the cloud speech routes (`/api/public/urdu-tts`, `/api/public/urdu-stt`) with 503 whatever secrets exist, and the deploy no longer copies Google keys, so production cannot run up Google charges. No recording is uploaded.
- Feedback: email to feedback@arusa.app (Profile → Send us feedback; behind the grown-up check for child learners). The in-app feedback form stays beta-build only.
- Learner progress from the current production version is kept: same storage key, and `normalizeProgress` migrates older curriculum versions.

## Before merging (Owner)

1. Approve PR 20 for merge after reading the test evidence in the PR.
2. Decide whether to delete the now-unused `GOOGLE_TTS_API_KEY` / `GOOGLE_STT_API_KEY` secrets from the production Worker (Cloudflare → Workers → baseer-ind-alif-urdu-learning → Settings → Variables). The code no longer uses them in production; deleting them removes the last way a key could be misused.

## Deploy

1. Merge PR 20 into `main` (merge commit, no squash or rebase: the repo is connected to Lovable).
2. The `Deploy to Cloudflare` workflow runs `verify` (tests + build) and then `deploy`. Wait for both to be green.
3. Check the workers.dev address before pointing the domain at it:
   - `/` loads, choose a language, finish the level check, open Day 1 and a lesson;
   - `curl -X POST https://baseer-ind-alif-urdu-learning.ataulnadeem.workers.dev/api/public/urdu-tts -d '{}'` answers **503**;
   - `/privacy` shows "Last updated 31 December 2026".

## Domain: alif.arusa.app (Owner)

The `arusa.app` zone must be on the same Cloudflare account as the Worker.

1. Cloudflare dashboard → Workers & Pages → `baseer-ind-alif-urdu-learning` → Settings → Domains & Routes → Add → Custom domain → `alif.arusa.app`.
   Cloudflare creates the DNS record and certificate itself; no manual DNS record is needed.
2. Wait until the domain shows **Active**, then open https://alif.arusa.app and repeat the three checks above.
3. If `arusa.app` is not on Cloudflare, a Worker custom domain cannot be added. Move the zone to Cloudflare first (free plan: change the domain's nameservers at the registrar).

`sitemap.xml`, `robots.txt` and the share image already point at `https://alif.arusa.app`.

## Rollback

Fastest (seconds, no code change): Cloudflare dashboard → Workers & Pages → `baseer-ind-alif-urdu-learning` → Deployments → pick the previous deployment → **Rollback**.
CLI equivalent: `npx wrangler rollback --name baseer-ind-alif-urdu-learning` (needs a token with Workers edit rights).

Then make `main` match, so the next push does not redeploy the bad version: on GitHub, revert the merge commit of PR 20 (a new revert commit; never force-push). The workflow redeploys the reverted code.

Learner data is safe either way: it lives on learners' devices, and the previous version reads the same storage key.

## After launch

- Keep an eye on feedback@arusa.app and privacy@arusa.app.
- The 78 audio items awaiting a native-speaker check stay off until an educator approves them; handwriting stroke order and letter-joining practice stay out of production until their content is verified.
