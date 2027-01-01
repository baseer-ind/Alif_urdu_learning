# Phase 2, slice 3: letter joining and word building (prototype)

**Status: interaction approved as the benchmark for future joining and word-building lessons.** Content still awaits Urdu educator verification (`docs/educator-review-package.md`). It lives at `/lesson/join`, is not linked from the app, awards no XP, and is not rolled out across the curriculum.
It follows the Claude Design canvas screen `v2-Join` (joining strip, tap-or-drag bank, sorting step), rebuilt with curriculum words only.

## Outstanding release-quality requirements (carried from PR 15)

These are not blockers for this prototype, but they must be cleared before the course is called educationally verified:

1. **Urdu educator verification.** The consolidated package in `docs/educator-review-package.md` (38 letters, mark wording, look-alike groups, feedback), plus the new items flagged below.
2. **Real-device audio testing.** Cloud speech and the browser voice have only been tested where they are unavailable (preview without keys, headless browsers). Before release, test the Meet and Listen steps on real phones (iOS Safari, Android Chrome) with working audio: playback starts, the listening check is recorded, and auto-continue waits for the sound to finish.

## What the lesson does

| Step | What the learner does | Teaching point |
|---|---|---|
| 1. One letter, four shapes | Watches ت play through its shapes, or taps one: alone ت, start تارا, middle کتاب, end وقت. The letter is coloured inside the real word. | Shape depends on the neighbours. |
| 2. Letters that stop | Sees انار fall into its pieces ا · نا · ر and the ten non-joining letters. Then sorts six letters into "joins the next letter" or "stops after itself" (tap, or drag). | ا د ڈ ذ ر ڑ ز ژ و ے never join the next letter. |
| 3. Build up to four words | Guided or recall (below). Taps (or drags) letters in order. After every tap the whole word is re-drawn by the font, and a strip shows each letter's shape (start, middle, end, alone) with a dot for a join and a bar for a break. | Joining happens as you write. |
| 4. Summary | Two lists: each attempt and how it was completed; then each word's spelling-from-memory level, which only clean recalls raise. | |

**Feedback.** A correct tap describes the shapes now on screen, including the earlier letter's change: "پ joined ا: پ changed from its "alone" shape to its "start" shape, and ا shows its "end" shape". When a later letter turns an end shape into a middle shape (ت in کتا), the message says so. Every message is generated from the partial word, and a test checks each one against the positions the font is asked to draw. Full list in Part D of `docs/educator-review-package.md`. A wrong tap is explained from the word itself:
- a letter that comes later: "ا is in پانی, but later. Urdu is read from the right: پ comes next";
- a look-alike: the existing dots explanation;
- a letter that is not in the word: "پانی has no ب. Look for ا".

After a mistake, the right tile glows, so the learner is never stuck.

**Guided and recall.**
- **Guided build** shows the word and the joins. It counts as *copied*. It never raises the word's spelling level.
- **Recall build** starts from the curriculum meaning only, plus the number of letters ("From memory: build the word for "Water". 4 letters"). No spelling, no romanisation. No verified Urdu audio exists for these words, so recall never uses or needs audio, and the summary says the cue was written, not heard. In the Urdu interface the curriculum "meaning" of پانی and انار is the word itself, so recall shows the English meaning there.
- Optional hints, in order and only when the learner asks: "Show pronunciation" (the curriculum romanisation), then "Show spelling" (the Urdu word). A mistake never reveals a hint; it only highlights the hint button.
- A wrong tap in independent recall always gets the same neutral message ("Not this one. Try again, or use a hint if you need one."), so it does not reveal whether the letter is elsewhere in the word. Full explanations return once the spelling is shown.
- Each attempt is one of: *copied* (guided), *recalled from memory, first time*, *recalled after a mistake*, *recalled with the pronunciation shown*, *recalled with the spelling shown*.
- **Ambiguous meanings.** The tile bank holds only the target word's letters plus look-alikes, and the prompt gives the letter count, so another Urdu word for the same meaning normally cannot be built. Alternative words are not accepted, because none are verified; Part C of the educator package asks the reviewer to list any.

**Spelling level per word** (saved as `word:<word>`; guided as exercise type `build`, recall as `recall`; older saves are unaffected):
- 1: met, guided only, or recall not yet clean.
- 2: one clean recall (first try, no hint of either kind).
- 3: clean recalls on at least two different days, and the latest recall is clean. A later hinted or corrected recall drops it back to 2.

**Order of builds (deterministic, at most four per lesson).**
1. A guided build with mistakes is repeated guided (at most twice per word).
2. A recall that needed a hint or had a mistake goes back to a guided build of the same word. Instruction is not skipped.
3. A returning learner starts by recalling a word that is due (level 1 or 2).
4. A word first met guided in this lesson is recalled after one other build has come between.
5. Otherwise the next new word is taught guided. A word is never recalled before it has been met.
- Look-alike tiles start at the number of words the learner can already recall (at most 2). Each clean result adds one, each shaky result removes one, between 0 and 3.
- Words run from easy to hard: پانی, چاند, کتاب, روٹی, انار.

**Child and adult.** Child mode has the mascot, warmer wording and longer pauses before auto-continue. Adult mode is plainer and faster. Both use the same interactions.

**Pacing.** There is one button per step, used only where reading time is needed. A clean build moves on by itself, unless auto-continue is off or reduced motion is set. After a mistake, the learner always continues when ready.

## How accuracy is protected

- **No hand-drawn shapes.** Every form is the font's own shaping (Noto Nastaliq Urdu), requested with a zero-width joiner. The demonstrations are font-based, not handwriting stroke order.
- **The non-joining set was checked, not recalled.** It was shaped with HarfBuzz and the app's font file: exactly ا د ڈ ذ ر ڑ ز ژ و ے keep their separate shape before a following ب. A test pins the set.
- **Words, meanings and romanisation come only from the curriculum.** A test fails if a lesson word is not a curriculum word.

## Needs educator approval before rollout

All review items for this lesson are in the single educator package: `docs/educator-review-package.md` (Parts B to D).

## Known limitations

- The joining animation is a font re-draw with a short "fuse" motion. It does not show a pen stroke.
- Dragging is optional; tapping always works (WCAG 2.5.7). Dragging was tested with a mouse and touch emulation, not on real devices.
- There is no audio in this lesson. Recall from a heard word needs verified recordings first.
- It covers only one letter demo (ت) and five words. Rolling out across the curriculum waits for approval of this benchmark.
