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

## Children's privacy
- Progress isn't collected, but a **child's voice recording is personal information** in the major frameworks: COPPA in the US, UK GDPR with the Age Appropriate Design Code, and EU GDPR. That applies whenever a child tester uses the cloud pronunciation check.
- **DECISION 1:** where will the child testers live (which countries)? That decides which rules apply.
- **DECISION 2:** pick one:
  - (a) child testers don't get the tester access code, so no recordings leave the device (recommended for the beta, and needs no code change); or
  - (b) collect written parental consent that covers sending recordings to Google.
- **DECISION 3:** who signs the parental consent and tester agreement, and who keeps them?

## Content permissions
- The curriculum and story text are credited to *Urdu Book 1*, Nazarat Nashr-o-Isha'at, Qadian.
- **DECISION 4:** confirm in writing that the permission covers (i) a free, link-only beta, (ii) audio made from the text, and (iii) any future commercial use. The third is not assumed.
- Google's terms for storing and redistributing synthesised audio have not been verified (see `narration-cost-and-abuse.md`).

## API security and usage limits
- **Preview:**
  - The speech routes answer only requests carrying the tester access code, compared on the server in constant time.
  - Daily limits are shared through D1: 100 speech checks and 500 narration calls. Without the database, cloud speech is off.
  - Recordings are capped at about 15 s, checked before any Google call.
  - Tests are in `src/test/release.test.ts`. The code is never in the source code or the browser bundle; testers type it in.
- **Production:** the code check and limits are switched off, because production has no access code.
  - **DECISION 5 (before any merge):** confirm whether the production Worker has Google keys.
  - If it does, the speech-check route is public and unlimited. Set Google Cloud quotas first (`narration-cost-and-abuse.md` §2, step 1).
- **Preview visibility:** the learner app on the preview opens for anyone who has the link. Only cloud speech needs the code. This checkpoint stops search engines from indexing the preview (`noindex`).
  - **DECISION 6:** is link-only enough for the beta? If not, Cloudflare Access (free for small teams) can put an email sign-in in front of the whole preview. That is a Cloudflare dashboard setting you would need to approve.

## Information needed from you
1. A privacy contact email (blocker B1).
2. Decisions 1–6 above.
3. The tester list, and how the tester access code is handed out (never in chat or in the repository).
