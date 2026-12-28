# Version 1 release backlog

This is the one list of outstanding issues. New work should come from tester feedback: add each item here with its source (tester, device, day) before building anything.

## Critical release blockers
| # | Issue | Blocks | Owner |
|---|---|---|---|
| ~~B1~~ | **Resolved (28 December 2026):** the privacy page now names privacy@arusa.app, tested by the owner for sending and receiving. alif@arusa.app handles general enquiries and feedback@arusa.app product feedback. | n/a | Done |
| B2 | **Parental consent records** for child testers (India: under 18) are kept outside the app. The app side is done: no cloud recording for children or teens, and an adult opt-in. | Beta with children | You: collect and keep the consent forms |
| ~~B3~~ | **Owner-confirmed (28 December 2026):** written permission covers digital learning content and audio. This was confirmed by the owner; I did not inspect the document. Commercial use is not assumed and needs separate confirmation before any paid launch. | n/a | Done (owner) |
| B4 | **No real-device run yet** of `device-checklists.md` on Android Chrome or iPhone Safari. | Beta sign-off | Testers |
| ~~B5~~ | **Resolved:** the keys were removed from both production hosts and both answer "not available" (verified live). The GitHub `GOOGLE_*` secrets were deleted, so a deploy installs no keys; the preview uses `PREVIEW_GOOGLE_*`. PR 20 also adds fail-closed limits. | n/a | Done |

## Educational accuracy issues
- **E1. 78 recordings withheld** (the pronunciation backlog, frozen). Learners hear nothing for those items, and no exercise depends on them (tested). Needs native-speaker recordings.
- **E2. The joining explorer** uses the app's existing joining rules and font shaping. An educator should spot-check its letter forms.
- **E3. Test-out bar** (7 of 8 right from memory; writing still required) and **stage progression speed** need an educator's judgement.
- **E4. Story comprehension questions** are built from each line's own meaning. An educator should check that they make sense, story by story.
- **E5. Word meanings in stories** cover about 19% of words. More meanings must come from reviewed glosses, never invented ones.

## Functional bugs
Nothing known is open. Fixed during preparation: the back button during activities, achievements that could never be earned, a letter hint that gave away the answer, and small tap targets.
- **F1 (minor, by design).** A story day read early from the Stories tab now also asks its comprehension questions when the learner reaches that day. Production counted it done. No XP or story progress is lost.
- **F2 (minor).** A day with writing does not unlock the next day after a test-out until the writing is done. This is intended, but testers may read it as a bug, so watch for it.
- **F3 (only if rolled back after a merge).** Production code drops the new "from memory" practice type from saved records.

## Usability improvements (only if testers confirm)
- U1. The profile page is long; Study offline and Who is learning sit near the bottom.
- U2. Journey nodes for tested-out days could be drawn more clearly.
- U3. Locked achievements all look the same.
- U4. Day pages that were never opened or downloaded are not available offline.

## Future enhancements (not for Version 1)
- Reading levels on stories, to bring back the reading-level achievements.
- Handwriting stroke order, once verified data exists.
- Optional cloud backup. This needs accounts and a privacy review.
- A paid version: blocked on content permission, children's privacy, payment compliance and measured running costs.
