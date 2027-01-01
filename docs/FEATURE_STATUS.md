# Alif feature status

Follows ARUSA Product Standards §7:

`Requested → Designed → Implemented → Integrated → Functionally verified → Device verification pending → Production ready → Deployed`

**What the testing below is, and is not:**
- "Functionally verified" means tested in real Chromium browsers (Playwright), using emulated phone, tablet, desktop and landscape screens, against a local Worker and, where noted, production.
- No feature has been checked on a **physical** phone or tablet by this team yet. So nothing below is claimed as device-verified, even where code is deployed.

Last updated: 2027-01-01.

| Feature | Highest stage honestly reached | Evidence | Still needed |
|---|---|---|---|
| Public website at `/` (discovery, demo, FAQ, trust) | Deployed · device verification pending | 24 journey checks pass locally and live; axe found no violations; emulated phone, tablet and landscape layouts | English only (app is in 6 languages); physical devices |
| Sample lesson `/try` (no sign-up, nothing saved) | Deployed · device verification pending | Journey checks: no onboarding, no progress or XP written, back arrow returns to the website | Physical devices |
| Free guest course, `/learn` dashboard, 62 lessons, stories, revision, writing | Deployed · device verification pending | 20 onboarding scenarios pass live; unit tests (378) | Physical devices; educational effectiveness not claimed |
| Onboarding and level check | Deployed · device verification pending | Scenario suite, live | Physical devices |
| Installed app starts in learning | Deployed · device verification pending | Emulated standalone display checks; manifest `start_url` is `/learn` | A real home-screen install on Android and iOS |
| Offline (opened pages, section downloads) | Deployed · device verification pending | Earlier offline test suite | Physical devices on a real offline network |
| Adult accounts (email code, Google) | Deployed · owner verification pending | Email delivered to Resend's test inbox; Google redirect works in production; 25 account checks pass locally | The owner's own sign-in, sync and delete test; Google app verification |
| Progress sync across devices | Deployed · owner verification pending | Concurrency and merge tests pass locally | The owner's two-device test |
| Admin dashboard | Deployed | Admin-only; 403 for others, checked live | — |
| Razorpay subscriptions (checkout, webhooks, reconcile, refunds) | Integrated, **switched off in production** | 16 lifecycle and race checks against a stand-in for the Razorpay API | Real sandbox run (runbook in `docs/product/commercial-plan.md`); legal, content-rights and payment-compliance sign-off |
| Alif Plus tools (practice, insights, worksheets, report, skill check) | Functionally verified; deployed but unreachable (billing off) | 13 browser checks and 5 unit tests | Sandbox payments; a commercial go-ahead |
| Server-side premium check and `/api/plus` | Deployed | 9 API checks pass locally; live signed-out 401 | Live paid-user check once sandbox keys exist |
| Original interactive stories | Requested | Storage and server check ready; no content | Commissioned stories and native-speaker review |
| Family profiles | Requested (blocked) | — | A privacy and guardian-consent review first |
| Website in six languages | Requested | — | Translation and native review |
| Pronunciation and AI voice work | Frozen by owner | — | — |
