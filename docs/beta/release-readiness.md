# Alif Version 1 beta: release readiness

- **Beta link (authorised testers only):** https://alif-preview-pr-20.ataulnadeem.workers.dev
- **Checkpoint:** commit `c57bace` on `release/phase-2-rc` (PR 20), to be tagged `v1-beta.1`. See `checkpoint-and-rollback.md`.
- **Production:** unchanged (`main` at `a13cf37`). Not merged.
- **Feature freeze:** from here on, changes come from tester feedback in `release-backlog.md`.

## Verdict
**The code is ready for a controlled beta with adults and teens.** No code blocker is known.

**Before sharing the link:**
- B1: add a privacy contact.
- B3: confirm the content permission.

**Before including children:**
- B2: parental consent forms, kept outside the app. The app side is done: children and teens never send a recording to the cloud.

**Now, separate from the beta:**
- B5: production's speech routes are public and unlimited today. Set daily quotas on the production Google keys.

**Before sign-off:**
- B4: run the device checklists on a real Android phone and a real iPhone.

**Not claimed:**
- educational effectiveness, which is untested with learners;
- that it works on physical devices, which is untested;
- legal compliance, which needs your decisions and qualified advice.

## Verified, and how
Everything below comes from unit tests and scripted Chromium runs with phone emulation.

| Check | Evidence |
|---|---|
| 318 unit tests; typecheck clean; CI `verify` and `preview` green | CI on the checkpoint commit |
| Older progress | Fixtures generated **by running the old versions' own code**: production `a13cf37`, course version 2 `cc89535` and first launch `48ad07a`. They load with XP, placement, lessons, completed stories, practice records and achievements kept. The production fixture keeps its exact current day. One documented difference: a story read early asks its comprehension questions when the learner reaches that day (`src/test/backward-compat.test.ts`) |
| Production reading beta progress (rollback safety) | XP, day and tasks kept, using production's own code |
| All 90 days and 62 lessons open with no errors | Browser sweep |
| Rewards saved at the finish screen, paid once, kept after closing | Browser journey |
| Back button, reload mid-lesson, offline cold start, offline section download and remove, backup and restore | Browser journeys |
| Keyboard, focus ring, reduced motion, Urdu right-to-left layout, 320 px screen | Browser checks |
| **Pronunciation backlog:** 78 items preserved and all withheld; no exercise depends on them | `beta-freeze.test.ts`, `plan.test.ts` |
| Tester access: speech routes need the server-checked code, have daily limits, and fail closed; the code is not in the bundle; the preview is not indexed | `release.test.ts`, page head |

## Not verified
- Real phones (Android Chrome, iPhone Safari): see `device-checklists.md`.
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
