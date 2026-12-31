# Alif Version 1 controlled beta: release readiness

- **Beta link:** https://alif-preview-pr-20.ataulnadeem.workers.dev. Link-only, for your own testing; put Cloudflare Access in front before inviting others (`cloudflare-access.md`).
- **Release candidate:** app code at commit `fdd5e3f` (PR 20, unmerged); later commits change only docs. Features are frozen. See `checkpoint-and-rollback.md` for the tag, the deployment plan and rollback.
- **Production:** unchanged (`main` at `a13cf37`), with no Google keys.

## Verdict
**The software is ready for a controlled beta.** No functional, security or usability blocker is open. What remains needs your approval or a person's review.

## Resolved since the checkpoint
- Production Google exposure (B5): the keys were removed from both hosts and the GitHub `GOOGLE_*` secrets deleted, so a deploy can't install them. Verified live.
- Children's voice (B2, app side): the cloud check is adult-only with consent, refused on the server without that consent, and limited per day with no paid call if the limits can't be checked.
- The cloud speech check failed for Ogg recordings (Google saw sample rate 0). Fixed in `fdd5e3f` and verified with real Google calls. You confirmed microphone, recognition and feedback on your phone.
- When the Google trial ends: lessons, stories, games, progress, offline use and the static audio library don't use Google. Narration falls back to the device voice and read-aloud to the browser's recognition.

## Release checklist (everything still open)
**Before inviting any external tester**
- [ ] **Cloudflare Access:** turn it on for the preview, following `cloudflare-access.md`. It's free for up to 50 users; add your own email first. *You*
- [ ] **Consent drafts reviewed:** have a qualified person review `consent-and-information-drafts.md` against the DPDP Act, 2023. *You, with a legal reviewer*
- [x] **Feedback form:** Google Form built and closed (backup).
- [x] **In-app feedback:** connected and tested end to end on 31 December 2026 with synthetic invites (submissions, wrong code type, consent refusal, duplicates incl. 3 simultaneous, invalid requests, offline then retry, invite link; sheet checked: refs not codes, notes once each, formula text inert). Run `deleteTestData` after testing. Family links only after the signed consent form.
- [ ] **Tester list** of 50 or fewer, invited from India. Give the tester access code to adults only. *You*

**Before including children**
- [ ] **B2. Parental consent forms:** signed and kept outside the app. *You*

**During the beta**
- [ ] **Educator:** find an Urdu educator and send `educator-review-pack.md`. Priorities: letters and joining rules, then curriculum accuracy, then the 78 silent items. *You*
- [ ] **B4. iPhone Safari:** run the device checklist on an iPhone (`device-checklists.md`). Android is done. *A tester*
- [ ] **Weekly triage:** sort feedback into `release-backlog.md`. *You, with me*

**Before production (your approval)**
- [ ] Educator blockers fixed; CI green.
- [ ] Merge PR 20 and deploy, following the plan in `checkpoint-and-rollback.md`. *You approve*

**Done:** B1 privacy contact (privacy@arusa.app on the privacy page, in the drafts and the docs); the Report button now says notes stay on the device; B3 content permission (owner-confirmed; commercial use not assumed), B5 production Google exposure, the app side of B2, the Ogg speech fix, and the 90-day sweep at `fdd5e3f`.

**Not claimed:** educational effectiveness, compatibility across devices, or legal compliance.

## Verified, and how
Everything below comes from unit tests and scripted Chromium runs with phone emulation.

| Check | Evidence |
|---|---|
| 322 unit tests; typecheck clean; CI `verify` and `preview` green | CI on `fdd5e3f` |
| Older progress | Fixtures generated **by running the old versions' own code**: production `a13cf37`, course version 2 `cc89535` and first launch `48ad07a`. They load with XP, placement, lessons, completed stories, practice records and achievements kept. The production fixture keeps its exact current day. One documented difference: a story read early asks its comprehension questions when the learner reaches that day (`src/test/backward-compat.test.ts`) |
| Production reading beta progress (rollback safety) | XP, day and tasks kept, using production's own code |
| All 90 days and 62 lessons open with no errors | Browser sweep, re-run on the live preview at `fdd5e3f` |
| Rewards saved at the finish screen, paid once, kept after closing | Browser journey |
| Back button, reload mid-lesson, offline cold start, offline section download and remove, backup and restore | Browser journeys |
| Keyboard, focus ring, reduced motion, Urdu right-to-left layout, 320 px screen | Browser checks |
| **Pronunciation backlog:** 78 items preserved and all withheld; no exercise depends on them | `beta-freeze.test.ts`, `plan.test.ts` |
| Tester access: speech routes need the server-checked code, have daily limits, and fail closed; the code is not in the bundle; the preview is not indexed | `release.test.ts`, page head |

## Not verified
- iPhone Safari (Android was checked by you): see `device-checklists.md`.
- Screen readers (TalkBack, VoiceOver).
- Learning outcomes, engagement and age suitability with real learners.
- An educator's review of content accuracy (`release-backlog.md`, E1–E5).
- Legal and privacy compliance (`privacy-security-review.md`).

## Beta materials
- `tester-guide.md`: for children, teens, adults, parents and Urdu educators.
- `feedback-questionnaire.md`: a 25-question Google Form, ready to build.
- `device-checklists.md`: for Android Chrome and iPhone Safari.
- `release-backlog.md`: blockers, educational accuracy, bugs, usability and future work.
- `privacy-security-review.md`: data handling and the decisions needed from you.
