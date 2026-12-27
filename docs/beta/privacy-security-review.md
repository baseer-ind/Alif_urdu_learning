# Privacy, children, content and security review (beta)

This review is based on the code and configuration in PR 20 (checkpoint `c57bace`). **It is not legal advice and does not establish compliance.** The decisions you need to make are marked **DECISION**.

## Data handling (from the code)
| Data | Where it lives | Leaves the device? |
|---|---|---|
| Progress: XP, days, stories, practice records, learner type, name typed for the certificate, placement | Browser storage on the device | No. A backup is a file the user saves themselves |
| Pronunciation reports (Report button) | Browser storage | No |
| Offline downloads | Browser cache | No (downloaded from Alif's own assets) |
| Narration in normal use | Pre-made audio files served by Alif | No user data is sent |
| Cloud narration fallback (preview, with the tester code) | Urdu lesson text is sent to Google Text-to-Speech | Lesson text only, nothing personal |
| Cloud pronunciation check (preview, with the tester code) | A recording of about 15 s or less goes through Alif's Worker to Google Speech-to-Text | **Yes: a voice recording.** Not stored by Alif. The Worker keeps only a daily request count |
| Browser read-aloud (when there is no tester code) | The browser's own speech recognition | Depends on the browser (Chrome uses Google's service) |
| Hosting logs | Cloudflare | Standard request logs (IP address) |

There are no accounts, analytics, ads or third-party trackers in the code.

**Privacy page:** updated in this checkpoint (preview only) to describe the cloud pronunciation check and the on-device data listed above. Production keeps its current text until a merge.

## Children's privacy (decided)
- **Testers:** invited testers in India only. India's Digital Personal Data Protection Act, 2023 treats everyone under 18 as a child and requires verifiable parental consent before processing a child's personal data. Whether and how it applies to this beta needs qualified advice; this review doesn't settle that.
- **No cloud voice recording for children or teens (enforced in code).**
  - The cloud check is used only when the learner type is Adult **and** the learner has ticked "I am 18 or older and agree to send recordings" in Profile.
  - For Child and Teen the option is hidden and never used, even if it was ticked earlier.
  - The server refuses any recording without that adult consent flag.
  - Limit: the age is self-declared on a shared device. The flag stops the app from sending a child's recording; it can't verify age.
- **Parental consent records** are kept outside the app by you. The app stores no consent records.
## Content permissions
- The curriculum and story text are credited to *Urdu Book 1*, Nazarat Nashr-o-Isha'at, Qadian.
- **DECISION 4:** confirm in writing that the permission covers (i) a free, link-only beta, (ii) audio made from the text, and (iii) any future commercial use. The third is not assumed.
- Google's terms for storing and redistributing synthesised audio have not been verified (see `narration-cost-and-abuse.md`).

## API security and usage limits
- **Production today (`a13cf37`), checked live on 27 December 2026:**
  - The narration route returned fresh Google audio for a curriculum letter on both `baseer-ind-alif-urdu-learning.ataulnadeem.workers.dev` and `urdu-steps-alif.lovable.app`. Its text is limited to the curriculum, but there's no limit on how many calls it takes.
  - The speech-check route passed a non-audio request on to Google (the answer was "not available right now", 502).
  - **So both production hosts hold Google keys, and both paid routes are public and unlimited.** That risk exists now, without any merge. Until PR 20 is merged, the only protection is the quotas you set on the API keys in Google Cloud (`narration-cost-and-abuse.md` §2, step 1). Set them now.
- **Release candidate (PR 20), everywhere, production included:**
  - **Daily limits:** 100 speech checks and 500 narration calls per UTC day, counted in a free D1 table. Narration served from the audio library or cache doesn't count.
  - **Fail closed:** without the table, no paid call is made. Learning works as before: library audio, the device voice, or the browser's own recogniser.
  - **Speech check:** only with the adult consent flag; recordings over 15 seconds are refused (the length is read from the audio itself); about 1 MB maximum.
  - **Preview only:** the speech routes also need the tester access code, compared in constant time.
  - **Production deploy:** `deploy.yml` creates and binds the table (`alif-usage`). That needs D1 Edit on the existing token. If it doesn't have it, the step is skipped and cloud speech stays off. The token isn't changed.
  - **Lovable host:** the `lovable.app` copy isn't deployed by `deploy.yml`, so after a merge it has no table and its cloud speech turns off (fails closed).
  - **Limit:** the counts are shared by all users, so someone abusing the routes can use up the day's budget. Cloud speech then pauses for everyone until 00:00 UTC and nothing else breaks. That's the accepted trade-off, with no paid services.
  - Tests are in `src/test/release.test.ts`.
- **Preview visibility:** the app opens for anyone who has the link. Search engines are told not to index it. Free Cloudflare Access steps are in `cloudflare-access.md`. They aren't applied, because they're an account change for you to approve.

## Information still needed from you
1. A privacy contact email (blocker B1).
2. Written content permission (blocker B3).
3. Whether to apply Cloudflare Access (`cloudflare-access.md`).
4. Google Cloud quotas on the production keys, now (see above).
5. The tester list, and how the tester access code reaches adult testers. Never put it in chat or in the repository.
