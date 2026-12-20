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
| 3. Build up to four words | Guided or recall (below). Taps (or drags) letters in order. After every tap the whole word is re-drawn by the font, and a strip shows each letter's shape (start, middle, end, alone) with a dot for a join and a bar for a break. | Joining happens as you write. |
| 4. Summary | Each word: guided or recall, how it was completed, and the word's spelling level. | |

**Feedback.** A correct tap describes the shapes now on screen, including the earlier letter's change: "پ joined ا: پ changed from its "alone" shape to its "start" shape, and ا shows its "end" shape". When a later letter turns an end shape into a middle shape (ت in کتا), the message says so. Every message is generated from the partial word, and a test checks each one against the positions the font is asked to draw. Full list in the appendix. A wrong tap is explained from the word itself:
- a letter that comes later: "ا is in پانی, but later. Urdu is read from the right: پ comes next";
- a look-alike: the existing dots explanation;
- a letter that is not in the word: "پانی has no ب. Look for ا".

After a mistake, the right tile glows, so the learner is never stuck.

**Guided and recall.**
- **Guided build** shows the word and the joins. It counts as *copied*. It never raises the word's spelling level.
- **Recall build** hides the spelling. It shows only the curriculum meaning and its romanisation as a written cue ("From memory: build the word for "water""). No verified Urdu audio exists for these words, so recall never uses or needs audio, and the summary says the cue was written, not heard.
- In recall, wrong taps get feedback that does not name the word or the next letter. "Show the spelling" reveals the word as a hint. It is highlighted after a mistake.
- Each recall result is one of: *recalled from memory, first time*, *recalled after a mistake*, *recalled with the spelling shown*.

**Spelling level per word** (saved as `word:<word>`; guided as exercise type `build`, recall as `recall`; older saves are unaffected):
- 1: met, guided only, or recall not yet clean.
- 2: one clean recall (no mistake, no hint).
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

1. **The position names start, middle, end and alone, in all six languages.** For Urdu: شروع، درمیان، آخر، الگ. Please confirm or give the terms teachers use.
2. **The phrase "stops after itself" (اپنے بعد رک جاتا ہے) for non-joining letters.**
3. **ی and ن change their dots inside a word.** The font gives ی two dots below at the start or in the middle, while the mark sheet describes the isolated ی as "no dots". The lesson only shows the font. Please confirm how this should be explained.
4. **The choice and order of the five practice words.**
5. **The romanisation shown after a build and as the recall cue**, for example "roṭī", is the curriculum's own.
6. **Every joining message in the appendix**, English and Urdu: does each one describe the shape actually visible? Especially the rows where an earlier letter changes (end → middle).
7. **Whether meaning plus romanisation is a fair recall cue**, or whether the romanisation gives the spelling away for some words.

## Known limitations

- The joining animation is a font re-draw with a short "fuse" motion. It does not show a pen stroke.
- Dragging is optional; tapping always works (WCAG 2.5.7). Dragging was tested with a mouse and touch emulation, not on real devices.
- There is no audio in this lesson. Recall from a heard word needs verified recordings first.
- It covers only one letter demo (ت) and five words. Rolling out across the curriculum waits for approval of this benchmark.

## Appendix: every joining message, step by step

Generated from the lesson code (`describeStep`, `positionText` and the in-app strings). Position words: شروع start, درمیان middle, آخر end, الگ alone.
#### پانی (pānī, Water). Pieces: پا · نی

| Added | Partial word | Shapes, right to left | Message (English) | Message (Urdu) | OK? |
|---|---|---|---|---|---|
| پ | پ | پ الگ | پ starts the word. With nothing after it yet, it shows its "alone" shape. | لفظ پ سے شروع ہوتا ہے۔ ابھی اس کے بعد کچھ نہیں، اس لیے یہ "الگ" شکل میں ہے۔ | ☐ |
| ا | پا | پ شروع، ا آخر | پ joined ا: پ changed from its "alone" shape to its "start" shape, and ا shows its "end" shape. | پ ا سے جڑا: پ کی شکل "الگ" سے "شروع" ہو گئی، اور ا "آخر" شکل میں ہے۔ | ☐ |
| ن | پان | پ شروع، ا آخر، ن الگ | ا never joins the next letter, so it keeps its "end" shape and ن starts a new piece in its "alone" shape. | ا اگلے حرف سے نہیں جڑتا، اس لیے وہ "آخر" شکل میں رہتا ہے اور ن "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |
| ی | پانی | پ شروع، ا آخر، ن شروع، ی آخر | ن joined ی: ن changed from its "alone" shape to its "start" shape, and ی shows its "end" shape. | ن ی سے جڑا: ن کی شکل "الگ" سے "شروع" ہو گئی، اور ی "آخر" شکل میں ہے۔ | ☐ |

#### چاند (chānd, Moon). Pieces: چا · ند

| Added | Partial word | Shapes, right to left | Message (English) | Message (Urdu) | OK? |
|---|---|---|---|---|---|
| چ | چ | چ الگ | چ starts the word. With nothing after it yet, it shows its "alone" shape. | لفظ چ سے شروع ہوتا ہے۔ ابھی اس کے بعد کچھ نہیں، اس لیے یہ "الگ" شکل میں ہے۔ | ☐ |
| ا | چا | چ شروع، ا آخر | چ joined ا: چ changed from its "alone" shape to its "start" shape, and ا shows its "end" shape. | چ ا سے جڑا: چ کی شکل "الگ" سے "شروع" ہو گئی، اور ا "آخر" شکل میں ہے۔ | ☐ |
| ن | چان | چ شروع، ا آخر، ن الگ | ا never joins the next letter, so it keeps its "end" shape and ن starts a new piece in its "alone" shape. | ا اگلے حرف سے نہیں جڑتا، اس لیے وہ "آخر" شکل میں رہتا ہے اور ن "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |
| د | چاند | چ شروع، ا آخر، ن شروع، د آخر | ن joined د: ن changed from its "alone" shape to its "start" shape, and د shows its "end" shape. | ن د سے جڑا: ن کی شکل "الگ" سے "شروع" ہو گئی، اور د "آخر" شکل میں ہے۔ | ☐ |

#### کتاب (kitāb, Book). Pieces: کتا · ب

| Added | Partial word | Shapes, right to left | Message (English) | Message (Urdu) | OK? |
|---|---|---|---|---|---|
| ک | ک | ک الگ | ک starts the word. With nothing after it yet, it shows its "alone" shape. | لفظ ک سے شروع ہوتا ہے۔ ابھی اس کے بعد کچھ نہیں، اس لیے یہ "الگ" شکل میں ہے۔ | ☐ |
| ت | کت | ک شروع، ت آخر | ک joined ت: ک changed from its "alone" shape to its "start" shape, and ت shows its "end" shape. | ک ت سے جڑا: ک کی شکل "الگ" سے "شروع" ہو گئی، اور ت "آخر" شکل میں ہے۔ | ☐ |
| ا | کتا | ک شروع، ت درمیان، ا آخر | ت joined ا: ت changed from its "end" shape to its "middle" shape, and ا shows its "end" shape. | ت ا سے جڑا: ت کی شکل "آخر" سے "درمیان" ہو گئی، اور ا "آخر" شکل میں ہے۔ | ☐ |
| ب | کتاب | ک شروع، ت درمیان، ا آخر، ب الگ | ا never joins the next letter, so it keeps its "end" shape and ب starts a new piece in its "alone" shape. | ا اگلے حرف سے نہیں جڑتا، اس لیے وہ "آخر" شکل میں رہتا ہے اور ب "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |

#### روٹی (roṭī, Bread). Pieces: ر · و · ٹی

| Added | Partial word | Shapes, right to left | Message (English) | Message (Urdu) | OK? |
|---|---|---|---|---|---|
| ر | ر | ر الگ | ر starts the word. With nothing after it yet, it shows its "alone" shape. | لفظ ر سے شروع ہوتا ہے۔ ابھی اس کے بعد کچھ نہیں، اس لیے یہ "الگ" شکل میں ہے۔ | ☐ |
| و | رو | ر الگ، و الگ | ر never joins the next letter, so it keeps its "alone" shape and و starts a new piece in its "alone" shape. | ر اگلے حرف سے نہیں جڑتا، اس لیے وہ "الگ" شکل میں رہتا ہے اور و "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |
| ٹ | روٹ | ر الگ، و الگ، ٹ الگ | و never joins the next letter, so it keeps its "alone" shape and ٹ starts a new piece in its "alone" shape. | و اگلے حرف سے نہیں جڑتا، اس لیے وہ "الگ" شکل میں رہتا ہے اور ٹ "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |
| ی | روٹی | ر الگ، و الگ، ٹ شروع، ی آخر | ٹ joined ی: ٹ changed from its "alone" shape to its "start" shape, and ی shows its "end" shape. | ٹ ی سے جڑا: ٹ کی شکل "الگ" سے "شروع" ہو گئی، اور ی "آخر" شکل میں ہے۔ | ☐ |

#### انار (anār, Pomegranate). Pieces: ا · نا · ر

| Added | Partial word | Shapes, right to left | Message (English) | Message (Urdu) | OK? |
|---|---|---|---|---|---|
| ا | ا | ا الگ | ا starts the word. With nothing after it yet, it shows its "alone" shape. | لفظ ا سے شروع ہوتا ہے۔ ابھی اس کے بعد کچھ نہیں، اس لیے یہ "الگ" شکل میں ہے۔ | ☐ |
| ن | ان | ا الگ، ن الگ | ا never joins the next letter, so it keeps its "alone" shape and ن starts a new piece in its "alone" shape. | ا اگلے حرف سے نہیں جڑتا، اس لیے وہ "الگ" شکل میں رہتا ہے اور ن "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |
| ا | انا | ا الگ، ن شروع، ا آخر | ن joined ا: ن changed from its "alone" shape to its "start" shape, and ا shows its "end" shape. | ن ا سے جڑا: ن کی شکل "الگ" سے "شروع" ہو گئی، اور ا "آخر" شکل میں ہے۔ | ☐ |
| ر | انار | ا الگ، ن شروع، ا آخر، ر الگ | ا never joins the next letter, so it keeps its "end" shape and ر starts a new piece in its "alone" shape. | ا اگلے حرف سے نہیں جڑتا، اس لیے وہ "آخر" شکل میں رہتا ہے اور ر "الگ" شکل میں نیا ٹکڑا شروع کرتا ہے۔ | ☐ |
