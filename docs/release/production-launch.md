# Production: ARUSA – Alif at alif.arusa.app

Status: **live since 1 January 2027** as a full public launch (not a beta). This page describes what is actually deployed.
Steps marked **Owner** need the owner's own Cloudflare or GitHub account.

## Release history

| Date | Change | Merge commit on `main` |
|---|---|---|
| 2027-01-01 | Public launch (PR 20): offline page, lesson recovery, lighter first load, Urdu interface gaps, no beta wording | `177801e` |
| 2027-01-01 | Keep the workers.dev address on when attaching the domain (PR 21) | `45e696e` |
| 2027-01-01 | Privacy page discloses Cloudflare Web Analytics (PR 22) | `82c7347` |

Every row was deployed by the `Deploy to Cloudflare` workflow. Its log shows `alif.arusa.app (custom domain)`, home page 200 and cloud speech 503.

## What production is

- **One Cloudflare Worker**, `baseer-ind-alif-urdu-learning`, deployed by `.github/workflows/deploy.yml` on every push to `main`. Pull requests run the same tests and build, and also get a private preview address (see `docs/pr-preview.md`).
- **Addresses:**
  - https://alif.arusa.app is the only public address. `sitemap.xml`, `robots.txt` and the share image use it.
  - The Worker's workers.dev address stays on, because learners who started there keep their progress only on that address. Never publish or link it: it contains the owner's personal handle.
- **Custom domain:** the deploy attaches it by itself. The step "Attach alif.arusa.app" redeploys with `routes: [{pattern: "alif.arusa.app", custom_domain: true}]` and `workers_dev: true`. This works because the `arusa.app` zone is on the same Cloudflare account and the deploy token can see it. If the zone ever moves, the step writes a warning and the Worker stays live on workers.dev.
- **No accounts and no learner database.** Progress lives in the learner's browser under `alif-progress-v1`. An unfinished lesson's step lives under `alif-lesson-resume` and is kept for 14 days.
- **Offline:** a service worker (Workbox) keeps pages the learner has opened, the app's files and the audio they have played. A page never opened before shows `public/offline.html` (six languages). Cloudflare serves that file at `/offline` and redirects `/offline.html` there (307); the service worker handles the redirect.
- **Narration:** the static audio library shipped with the app (`/audio/algieba-v1/`, 1,243 files). 78 items awaiting a native speaker play nothing and say so (see `backlog.md`).
- **Speech recognition:** the browser's own recognizer. Alif uploads nothing, but Chrome, Edge and Safari send the audio to their makers' speech services; the privacy page says so. Production refuses `/api/public/urdu-tts` and `/api/public/urdu-stt` with 503, and the deploy copies no Google keys, so production cannot run up Google charges. The `GOOGLE_*` Worker secrets are kept for now by the founder's decision; production code never reads them.
- **Review-only lessons:** `/lesson/join`, `/lesson/journey`, `/lesson/read` and `/lesson/write` return 404 in production until an educator verifies them (see `backlog.md`).
- **Analytics:** Cloudflare Web Analytics, switched on at zone level for `arusa.app`. Cloudflare injects the beacon; the app code has none. The owner decided on 2027-01-01 to keep it. What it sends was captured on the live site:
  - sent: page address without its query string, referring page, browser engine and version, loading timings, a rounded memory figure, a random ID for each page load;
  - not sent: no cookies, no learner name, answers, progress or audio, and no identifier that lasts beyond one page.

  The privacy page states exactly this. If Web Analytics is ever switched off, remove that paragraph from `src/routes/privacy.tsx`.
- **Third parties a learner's browser contacts:** Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) and Cloudflare's analytics script (`static.cloudflareinsights.com`). There are no others.
- **Worker compatibility date** is pinned to `2026-12-01` in `vite.config.ts`. Left unpinned, the build stamps today's date, which Workers runtimes a day behind refuse.
- **Feedback:** email to feedback@arusa.app (Profile → Send us feedback, or `/feedback`; behind the grown-up check for child learners). See `monitoring.md`.

## Deploying a change

1. Open a PR from a branch. CI runs `verify` (tests and build) and `preview`. Use a merge commit: no squash, rebase or force-push, because the repo is connected to Lovable.
2. Merge into `main`. The workflow runs `verify`, then `deploy`: build, Worker upload, domain attach, then "Check production". That last step fetches both addresses and expects home 200 and cloud speech 503.
3. Read the "Check production" lines in the job log before calling a deploy done. Then run the manual checks below.

Manual check after a deploy (about 5 minutes on a phone):
- https://alif.arusa.app opens; choose a language; Day 1 and a lesson open, and a letter plays its sound;
- reload in the middle of a lesson: it reopens at the same step;
- `/privacy` shows the current "Last updated" date.

## Rollback

- **Fastest** (seconds, no code change): Cloudflare dashboard → Workers & Pages → `baseer-ind-alif-urdu-learning` → Deployments → pick the previous one → **Rollback**. The domain stays attached.
  - CLI equivalent: `npx wrangler rollback --name baseer-ind-alif-urdu-learning` (needs a token with Workers edit rights).
- **Then make `main` match**, so the next push does not redeploy the bad version: on GitHub, revert the merge commit as a new commit (never force-push). The workflow redeploys the reverted code.

Learner data is safe either way: it lives on learners' devices, and every version reads the same storage key.

## Open owner items

- Confirm that feedback@arusa.app and privacy@arusa.app receive mail and that someone reads them. This could not be checked from the build environment.
- Optionally delete the unused `GOOGLE_TTS_API_KEY` / `GOOGLE_STT_API_KEY` Worker secrets once the founder no longer wants them.
