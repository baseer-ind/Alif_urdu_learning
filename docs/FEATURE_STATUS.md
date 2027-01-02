# Alif feature status

Follows ARUSA Product Standards §7:

`Requested → Designed → Implemented → Integrated → Functionally verified → Device verification pending → Production ready → Deployed`

**What the testing below is, and is not:**
- "Functionally verified" means tested in real Chromium browsers (Playwright), using emulated phone, tablet, desktop and landscape screens, against a local Worker and, where noted, production.
- Checked on a **physical** phone by the owner so far: story Read along, the redesigned website (owner's words: "Looks good"), email code and Google sign-in, and phone-to-laptop progress sync. Nothing else below is claimed as device-verified, even where code is deployed.

Last updated: 2027-01-01 (after PR 39).

| Feature | Highest stage honestly reached | Evidence | Still needed |
|---|---|---|---|
| Public website at `/` (redesign, PR 39) | Deployed · **viewed on the owner's phone** | Journey checks (including the showcase tabs and arrow keys) and 30 language checks pass live; axe clean; the owner viewed it on a phone and said "Looks good" (feedback on the look, not formal approval of every feature) | Other phones and tablets; a full tap-through on a device |
| Sample lesson `/try` (no sign-up, nothing saved) | Deployed · device verification pending | Journey checks: no onboarding, no progress or XP written, back arrow returns to the website | Physical devices |
| Free guest course, `/learn` dashboard, 62 lessons, stories, revision, writing | Deployed · device verification pending | 20 onboarding scenarios pass live; 386 unit tests | Physical devices; educational effectiveness not claimed |
| Onboarding and level check | Deployed · device verification pending | Scenario suite, live | Physical devices |
| Installed app starts in learning | Deployed · device verification pending | Emulated standalone display checks; manifest `start_url` is `/learn` | A real home-screen install on Android and iOS |
| Offline (opened pages, section downloads) | Deployed · device verification pending | Earlier offline test suite | Physical devices on a real offline network |
| Adult accounts (email code, Google) | Deployed · **sign-in verified by the owner** | The owner personally tested email code sign-in and Google sign-in in production (2027-01-02): both work; 25 account checks pass locally | Sync, sign-out and delete test by the owner; Google app verification |
| Progress sync across devices | Deployed · **mobile → laptop verified by the owner** | The owner completed two lessons on a phone and both showed as completed on a laptop (2027-01-02); concurrency and merge tests pass locally | Laptop → phone direction by the owner |
| Admin dashboard | Deployed | Admin-only; 403 for others, checked live | — |
| Razorpay subscriptions (checkout, webhooks, reconcile, refunds) | Integrated, **switched off in production** | 16 race and duplicate checks plus 16 lifecycle checks (activation, renewal, failed renewal keeps paid time, halted, late events, cancel, period end, refund) against a stand-in for the Razorpay API | Owner sets up the sandbox (`docs/RAZORPAY_SANDBOX_SETUP.md`) and runs its step 5; legal, content-rights and payment-compliance sign-off |
| Alif Plus tools (practice, insights, worksheets, report, skill check) | Functionally verified; deployed but unreachable (billing off) | 13 browser checks and 5 unit tests | Sandbox payments; a commercial go-ahead |
| Server-side premium check and `/api/plus` | Deployed | 9 API checks pass locally; live signed-out 401 | Live paid-user check once sandbox keys exist |
| Original interactive stories | Requested | Storage and server check ready; no content. Removed from `/premium` and `/plus` so it isn't advertised | Commissioned stories and native-speaker review |
| Family profiles | Requested (blocked) | — | A privacy and guardian-consent review first |
| Website in six languages | Deployed · native review pending | Language picker, `/?lang=xx` server-rendered pages, hreflang and canonical links; 30 language checks pass live; right-to-left checked at 320 px, phone, tablet and desktop | Native-speaker review (`docs/translation-review.md`); physical devices |
| Story Read along | **Verified on the owner's phone** (PR 37) | Follows the words read (browser speech recognition), marks skipped or misheard words in red, restarts after pauses, Next word when stuck; loudness mode where there is no recognition. 10 browser checks with a stand-in recogniser, 6 unit tests | Other phones and browsers (iPhone Safari, Firefox use the fallback) |
| Slow-connection feedback | Deployed · device verification pending | Loading bar until the page responds; measured at 400 kbps | Physical devices on a slow network |
| Pronunciation and AI voice work | Frozen by owner | — | — |
| Narration review (held recordings) | **All 14 beginner recordings approved by the owner** (2027-01-02) and played | Owner review export (338 marks: 273 correct, 64 incorrect, 1 pending) committed as `pronunciation-review.json`; approved candidates reuse existing files, nothing regenerated; lessons 2, 6, 12 and 22 play the approved files in Chromium with no "being checked" message | 64 held recordings in lessons 23+ and stories, reviewed in the protected preview (PR 48); ادھر and ابا need a native speaker |
