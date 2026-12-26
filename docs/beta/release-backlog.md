# Version 1 release backlog

This is the one list of outstanding issues. New work should come from tester feedback: add each item here with its source (tester, device, day) before building anything.

## Critical release blockers
| # | Issue | Blocks | Owner |
|---|---|---|---|
| B1 | **The privacy page contact is a placeholder** ("[add your contact email]"). | Beta | You: give a contact address |
| B2 | **Parental consent for child testers is not set up.** Also undecided: whether child testers may use the cloud pronunciation check, which sends a voice recording to Google. | Beta with children | You: decide (see `privacy-security-review.md`) |
| B3 | **Content permission:** written confirmation that the curriculum and story text from Nazarat Nashr-o-Isha'at, including the audio made from it, may be used in a free, private beta. Commercial use is separate and not assumed. | Beta; launch | You |
| B4 | **No real-device run yet** of `device-checklists.md` on Android Chrome or iPhone Safari. | Beta sign-off | Testers |
| B5 | **Production speech endpoints:** if the production Worker holds Google keys, `/api/public/urdu-stt` is callable with no code or limit. Nothing in PR 20 changes production, but merging would carry the same code. | Production merge only | You: check whether production has the keys, and set Google quotas (`narration-cost-and-abuse.md` §2) |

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
