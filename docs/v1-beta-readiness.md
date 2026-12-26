# Alif Version 1: beta readiness

This assessment covers the combined PR 20 preview at https://alif-preview-pr-20.ataulnadeem.workers.dev.

All results come from automated checks: unit tests, plus scripted Chromium runs at phone size (Pixel 7 emulation and a 320 px screen). Nobody has tested on a real phone, with a screen reader, or with a real learner. Those checks are listed separately below and are not counted as passed.

## Checked automatically

| Area | Result |
|---|---|
| All 90 days and 62 lessons open with their activities | Passed, with no page errors |
| Rewards are saved at the finish screen, before Continue, and paid only once | Passed. The reward survives closing and reopening the app |
| Reload in the middle of a lesson | Passed. The page and earned XP are kept |
| Browser or phone back button during an activity | Returns to the day overview (fixed in this stage) |
| Offline cold start, after one online visit | Home, today's day, Stories, Joining and Revise open |
| Section download | Stories: 639 recordings stored, text and illustrated stories open offline with audio, and Remove frees the space |
| Backup and restore | Download, restore and rejecting a bad file all work |
| Keyboard | Answers can be reached with Tab and chosen with Enter, and the focus ring is visible |
| Reduced motion | The joining explorer shows the joined word at once |
| Urdu interface | Right-to-left layout with no horizontal overflow |
| 320 px screen | No overflow. Small targets were fixed (story page dots, footer link) |
| Withheld recordings | Not stored, not played. The Listen button shows as unavailable |

## Critical release blockers

None found in automated testing. Beta testing can only start once these are settled, and none of them is a code question:

1. **Content permissions.** Permission for the educational content (story sources, curriculum book) must be confirmed for the use the beta implies. If the beta stays free and private, record that in writing.
2. **Children's privacy.** Progress stays on the device and there are no accounts. Confirm that the beta recruitment and consent process meets the children's privacy rules where the testers live.
3. **Real-device pass.** Run the checklist below on at least one Android phone and one iPhone, because Safari's offline storage behaves differently from Chromium's.

## Important improvements (do during beta)

- **Pronunciation backlog:** 78 recordings are still withheld (audio work is frozen). Those items play no audio, and the exercises adapt so they never depend on that audio.
- **Word meanings in stories:** tapping a word gives its meaning for only about 19% of story words, because only words the course teaches have meanings. Wider coverage needs reviewed glosses, which must not be invented.
- **Test-out:** it now asks every item from memory (the meaning is shown, the learner picks the Urdu, with no hints). Writing activities (tracing, dictation) stay to do, because choosing an answer cannot show that someone can write. Educators should confirm that 7 of 8 right first time is the right bar.
- **Learning stages:** Revise questions move from recognition (Roman shown) to guided practice (Roman as a hint) to recall (meaning shown, pick the Urdu) to retention. This progression follows the learner's record, not their age. Application happens in the sentence games on practice days. Educators should check how fast each stage advances.
- **Offline:** day pages that were never opened or downloaded are not available offline. The Profile page offers section downloads for this.
- **Design:** the profile page is still long. The journey nodes for tested-out days could be drawn more clearly.

## Future enhancements

- Reading levels on stories, which would bring back the reading-level milestones removed in this stage because no story has a level yet.
- Native-speaker recordings to clear the pronunciation backlog.
- Handwriting stroke order, once verified data exists.
- Optional cloud backup. This would need accounts and a privacy review, and is not planned for Version 1.

## Beta-testing checklist

Run each item on a real phone. Note the device, the browser, and anything that confused the learner.

**Everyone**
- [ ] Install from the browser (Add to Home Screen), open the app, then turn on airplane mode and reopen it.
- [ ] Profile → Study offline: download one part, then open one of its days in airplane mode and play a word.
- [ ] Finish an activity and close the app on the finish screen. Reopen it: the XP should still be there.
- [ ] Use the phone's back button inside an activity: it should return to the day, not leave the app.
- [ ] Download a backup, clear the site data, restore the backup, and check that progress has returned.

**Child (5–10, with a grown-up nearby)**
- [ ] Can they start day 1 without reading the instructions? Where do they get stuck?
- [ ] Joining explorer: can they make a word join and say what changed?
- [ ] Story: do they use Roman or Meaning, and do they turn them off as they get better?
- [ ] Tracing on the screen: does the finger tracking feel fair?

**Teen (11–16)**
- [ ] Does anything feel childish? Note which screen.
- [ ] Do the games (Match the pairs, Find the mistake, Complete the sentence) feel worth doing, or repetitive?
- [ ] Does Revise feel harder as they get things right ("From memory" questions)?

**Adult**
- [ ] Is "Test out" clear, and does passing it feel fair?
- [ ] Is a day short enough to finish in 10 minutes?
- [ ] Are any instructions in the way? ("How it works" is folded away.)

**Educator review**
- [ ] Check the stage progression and the test-out bar against the learning goals for each day.
- [ ] Spot-check 10 joined words and their letter forms in the joining explorer.
- [ ] Listen to 20 random recordings and report any that are wrong with the Report button.
