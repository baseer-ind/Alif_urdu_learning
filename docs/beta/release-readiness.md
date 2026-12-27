# Alif Version 1 controlled beta: release readiness

- **Beta link:** https://alif-preview-pr-20.ataulnadeem.workers.dev. Link-only, for your own testing; put Cloudflare Access in front before inviting others (`cloudflare-access.md`).
- **Release candidate:** commit `fdd5e3f` (PR 20, unmerged). Features are frozen. See `checkpoint-and-rollback.md` for the tag, the deployment plan and rollback.
- **Production:** unchanged (`main` at `a13cf37`), with no Google keys.

## Verdict
**The software is ready for a controlled beta.** No functional, security or usability blocker is open. What remains needs your approval or a person's review.

## Resolved since the checkpoint
- Production Google exposure (B5): the keys were removed from both hosts and the GitHub `GOOGLE_*` secrets deleted, so a deploy can't install them. Verified live.
- Children's voice (B2, app side): the cloud check is adult-only with consent, refused on the server without that consent, and limited per day with no paid call if the limits can't be checked.
- The cloud speech check failed for Ogg recordings (Google saw sample rate 0). Fixed in `fdd5e3f` and verified with real Google calls. You confirmed microphone, recognition and feedback on your phone.
- When the Google trial ends: lessons, stories, games, progress, offline use and the static audio library don't use Google. Narration falls back to the device voice and read-aloud to the browser's recognition.

## Needs your approval or a person's review
| # | Item | Who |
|---|---|---|
| B1 | Privacy contact email for the privacy page | You |
| B3 | Written content permission: free beta and audio made from the text. Commercial use is not assumed. | You, with the rights holder |
| B2 | Parental consent forms for testers under 18 (India), kept outside the app; qualified advice on the DPDP Act | You |
| B4 | Device checklists: Android done by you; an iPhone (Safari) run is still needed | Testers |
| E1–E5 | Educator review of content accuracy, and the 78 withheld pronunciations (silent; progress isn't blocked) | Urdu educator, during the beta |
| — | Cloudflare Access on the preview before external testers | You (`cloudflare-access.md`) |
| — | Approval to merge PR 20 and deploy production (`checkpoint-and-rollback.md`) | You |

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
- `feedback-questionnaire.md`: 16 questions on usability, learning, engagement, pronunciation, bugs and suggestions.
- `device-checklists.md`: for Android Chrome and iPhone Safari.
- `release-backlog.md`: blockers, educational accuracy, bugs, usability and future work.
- `privacy-security-review.md`: data handling and the decisions needed from you.
