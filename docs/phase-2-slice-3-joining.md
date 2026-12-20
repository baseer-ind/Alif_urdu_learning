# Phase 2, slice 3: letter joining and word building (prototype)

**Status: prototype for approval.** It lives at `/lesson/join` and is not linked from the app yet. It awards no XP.
It follows the Claude Design canvas screen `v2-Join` (joining strip, tap-or-drag bank, sorting step), rebuilt with curriculum words only.

## Outstanding release-quality requirements (carried from PR 15)

These are not blockers for this prototype, but they must be cleared before the course is called educationally verified:

1. **Urdu educator verification.** The whole sheet in `docs/letter-marks-verification.md` (38 letters, mark wording, look-alike groups, feedback), plus the new items flagged below.
2. **Real-device audio testing.** Cloud speech and the browser voice have only been tested where they are unavailable (preview without keys, headless browsers). Before release, test the Meet and Listen steps on real phones (iOS Safari, Android Chrome) with working audio: playback starts, the listening check is recorded, and auto-continue waits for the sound to finish.

## What the lesson does

| Step | What the learner does | Teaching point |
|---|---|---|
| 1. One letter, four shapes | Watches ت play through its shapes, or taps one: alone ت, start تارا, middle کتاب, end وقت. The letter is coloured inside the real word. | Shape depends on the neighbours. |
| 2. Letters that stop | Sees انار fall into its pieces ا · نا · ر and the ten non-joining letters. Then sorts six letters into "joins the next letter" or "stops after itself" (tap, or drag). | ا د ڈ ذ ر ڑ ز ژ و ے never join the next letter. |
| 3. Build three words | Taps (or drags) letters in order. After every tap the whole word is re-drawn by the font, and a strip shows each letter's shape (start, middle, end, alone) with a dot for a join and a bar for a break. | Joining happens as you write. |
| 4. Summary | Each word: built first time or after a mistake, and its mastery level. | |

**Feedback.** A correct tap says what happened: "پ joined ا and took its start shape", or "ر never joins the next letter, so و starts a new piece". A wrong tap is explained from the word itself:
- a letter that comes later: "ا is in پانی, but later. Urdu is read from the right: پ comes next";
- a look-alike: the existing dots explanation;
- a letter that is not in the word: "پانی has no ب. Look for ا".

After a mistake, the right tile glows, so the learner is never stuck.

**Difficulty.**
- Words run from easy to hard: پانی, چاند, کتاب, روٹی, انار.
- A clean build skips a level and adds one more look-alike tile, up to 3. A build with mistakes moves up one level and keeps the same number of tiles.
- The lesson starts past words the learner already builds reliably, using saved mastery.
- Each build is saved as `word:<word>` with the new exercise type `build`. Older saved progress is unaffected.

**Child and adult.** Child mode has the mascot, warmer wording and longer pauses before auto-continue. Adult mode is plainer and faster. Both use the same interactions.

**Pacing.** There is one button per step, used only where reading time is needed. A clean build moves on by itself, unless auto-continue is off or reduced motion is set. After a mistake, the learner always continues when ready.

## How accuracy is protected

- **No hand-drawn shapes.** Every form is the font's own shaping (Noto Nastaliq Urdu), requested with a zero-width joiner. The demonstrations are font-based, not handwriting stroke order.
- **The non-joining set was checked, not recalled.** It was shaped with HarfBuzz and the app's font file: exactly ا د ڈ ذ ر ڑ ز ژ و ے keep their separate shape before a following ب. A test pins the set.
- **Words, meanings and romanisation come only from the curriculum.** A test fails if a lesson word is not a curriculum word.

## Needs educator approval before rollout

1. **The position names start, middle, end and alone, in all six languages.** For Urdu: شروع، درمیان، آخر، الگ. Please confirm or give the terms teachers use.
2. **The phrase "stops after itself" (اپنے بعد رک جاتا ہے) for non-joining letters.**
3. **ی and ن change their dots inside a word.** The font gives ی two dots below at the start or in the middle, while the mark sheet describes the isolated ی as "no dots". The lesson only shows the font. Please confirm how this should be explained.
4. **The choice and order of the five practice words.**
5. **The romanisation shown after a build**, for example "roṭī", is the curriculum's own.

## Known limitations

- The joining animation is a font re-draw with a short "fuse" motion. It does not show a pen stroke.
- Dragging is optional; tapping always works (WCAG 2.5.7). Dragging was tested with a mouse and touch emulation, not on real devices.
- There is no audio in this lesson.
- It covers only one letter demo (ت) and five words. Rolling out across the curriculum waits for approval of this benchmark.
