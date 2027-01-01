# Phase 2 plan: interactive learning experience

Status: **direction approved.** Slices 1 and 2 are built for the 13 alphabet lessons (`src/components/alif/letter-lesson.tsx`) as the quality benchmark. Word, joining and sentence lessons still use the older flow until the benchmark is approved.

## Where we start from

Today each lesson item takes three taps on buttons that teach nothing: **Next** (to the quiz), pick an answer, **Check**, then **Next** again (`src/routes/lesson.$day.tsx`). A 6-letter lesson has about 24 taps, and 12 of them are Next or Check. There are two kinds of question: pick the letter for a sound, and pick the meaning of a word. Wrong answers only say "try again". Revision is a whole day replayed, not the items the learner got wrong. Writing is a printable worksheet, and nothing checks it.

The curriculum (`src/lib/curriculum.ts`, `src/lib/plan.ts`) stays as it is. Phase 2 changes how items are practised, not what is taught.

## Weak points to settle before building

1. **Correct Nastaliq stroke data does not exist as an open dataset that we know of.** Letter-formation animation and tracing need stroke order and direction for every letter in all its joined forms. An Urdu calligraphy teacher has to write this data or check it. Without that review, we would be teaching wrong strokes. That is worse than having no animation. **This blocks slices 4 and 5.**
2. **Nastaliq joined shapes come from the font, not from code.** The font (Noto Nastaliq Urdu) shapes text: letters joined with a zero-width joiner (U+200D) draw their initial, medial and final forms. That is enough to *show* the forms. Splitting a rendered word back into its letters is not reliable in Nastaliq, because letters stack and overlap. So the word-building tiles must be whole letters that the font then joins. We should not try to cut up glyphs.
3. **Speech recognition is not dependable enough to mark answers.** Cloud speech-to-text has costs and limits (`docs/narration-cost-and-abuse.md`). Listening exercises play audio and the learner taps an answer. Speaking stays optional practice and never blocks progress.
4. **Adaptive practice needs per-item history.** Saved progress has no per-letter data today. This adds one optional field, so old saves still load (the same pattern as `learner` in Phase 1).

## What we will build (slices)

Each slice ships on its own, behind no flag, and leaves the app working. The order puts the work with the most learning value and the least risk first.

### Slice 1: fewer Next buttons, focused lesson flow
- Tapping an answer checks it at once. No separate Check button.
- A correct answer shows the feedback, plays the sound and moves on after about 1.2 s. A Continue button stays visible for anyone who wants control. If reduced motion is set, or the learner changes it in Settings, there is no auto-advance.
- "Meet the letter" and its quiz become one screen. The quiz appears under the letter after it has been heard once, or after one tap.
- Moving between items is a horizontal slide. It slides the other way in RTL, and it turns into a fade when reduced motion is set.
- **Done when:** a 6-letter lesson takes 12 taps or fewer, every action can be done with the keyboard, and the existing lesson tests are updated and passing.

### Slice 2: mistakes that teach
- Each wrong answer is matched against a confusion table:
  - letters with the same sound: ت ط · س ص ث · ز ذ ض ظ · ح ہ · ک ق;
  - letters with the same shape and different dots: ب پ ت ٹ ث · ج چ ح خ · د ڈ ذ · ر ڑ ز ژ;
  - similar meanings.
- Feedback names the difference. For example: "That's ص. ص and س sound the same. س has three teeth." Both letters are shown side by side, with audio.
- A missed item comes back later in the same lesson (once) and in the next revision.
- **Done when:** the confusion table has unit tests, and an Urdu teacher has reviewed every feedback message.

### Slice 3: listening and identification
- Hear a sound or a word, then tap the right letter or word from 3 to 4 tiles. There is a replay button, and a slow replay.
- It reuses `ListenButton` and the existing narration (`src/lib/urdu-audio.ts`). Static pre-recorded audio is the recommended source (see the narration cost doc), so this adds no per-play cost.
- **Done when:** it works offline from cached audio, and every tile has an accessible name.

### Slice 4: letter shapes and joining
- A shape explorer shows each letter in its four positions: isolated, initial, medial and final. They are drawn by the font with joiners, and each has audio.
- Non-joining letters are taught clearly: ا د ڈ ذ ر ڑ ز ژ و ے never join to the next letter. The explorer shows the break.
- Interactive joining: two or three letter tiles snap into place. The live word above them is redrawn by the font, so the learner sees the shapes change.
- **Done when:** a native reader has checked every form on screen. Note that shapes come from the font. The stroke animation (slice 5) is separate.

### Slice 5: animated formation and guided tracing (blocked by weak point 1)
- The letter is drawn stroke by stroke from reviewed stroke data (SVG paths with order and direction), with a replay control.
- The learner traces with a finger, pen or mouse (pointer events) on a canvas over a faded guide. Strokes are scored on order, direction and closeness, and the scoring is lenient for children.
- There is a non-drawing alternative: watch the animation, then pick the correct stroke order. Tracing is never required to progress, so keyboard-only and motor-impaired learners are not blocked.
- **Done when:** a calligraphy reviewer has signed off the stroke data, and tracing works on touch and with a mouse.

### Slice 6: drag-and-drop word building
- Letter or syllable tiles are dragged into right-to-left slots to spell a heard word, and the font joins them as they land.
- Every drag has a tap equivalent: tap a tile, then tap a slot. It also works with the keyboard (arrow keys move, Enter places). Drag and drop alone fails WCAG 2.5.7 (Dragging Movements, AA).
- It uses native pointer events and adds no dependency.
- **Done when:** the same exercise can be completed by touch, mouse, keyboard alone, and screen reader.

### Slice 7: adaptive practice and skill mastery
The record behind it is already written by slices 1 and 2 (`src/lib/mastery.ts`), so later revision has real data to work from. Each letter (key `letter:ت`) stores:

| Field | Meaning |
|---|---|
| `n`, `first` | exercises answered; answered right on the first try with no clue |
| `wrong`, `hints` | wrong taps and clues used, all time |
| `kinds` | exercise types completed (`find`, `listen`, `match`) |
| `box`, `due` | spaced-revision box 1–5 and next revision date (1, 2, 4, 8, 16 days; a mistake resets to box 1) |
| `log` | the last 12 attempts: date, kind, first try, wrong taps, clues |

Levels come from demonstrated ability, never age:
- **new**: not yet answered;
- **learning**: answered at least once;
- **familiar**: at least 2 first-try answers across at least 2 kinds of exercise;
- **mastered**: first-try answers on at least 3 different days, with first-try successes in at least 2 kinds of exercise (an attempted kind answered only after a mistake does not count), the latest one right, and at least 4 of the last 5 right first time.

It is plain date arithmetic: no AI and no server. It is capped at 600 items with 12 log entries each. Damaged records are dropped on load, and saves without the field load unchanged (tests cover both).

Still to build in this slice: the "due today" revision session that reads this record, and mastery on Me.

## Child and adult experiences

The learner field from Phase 1 also adjusts:
- the auto-advance delay (longer for children);
- how lenient tracing is (more for children);
- the tone of feedback (playful or plain);
- density (adults see more items on each screen and fewer celebrations).

Content and progress are the same for both.

## Future plans (Free, Plus, Family, single unlocks): hooks only

No payments, accounts or entitlement service are built. Each exercise type and each content pack gets a stable `featureKey`, for example `trace`, `word-build` or `stories-pack-2`, following `docs/monetization-integration-points.md`. One function, `isUnlocked(featureKey)`, returns `true` for everything for now. Later it can be connected to a real entitlement check without touching the exercises. No paid launch happens until content permissions, children's privacy and payment compliance are settled (standing instruction).

## Testing for every slice

- Unit tests (Vitest) for the logic: the confusion table, scheduling, tracing scores and the progress migration.
- A browser script (Playwright) extending `scripts/e2e/phase1-regression.cjs` with each new exercise, done by touch and by keyboard.
- axe with zero violations, plus the manual keyboard and 320 px reflow checks used in Phase 1.
- Each slice gets its own PR and is deployed to its own PR preview for hands-on review before merge.

## Delivered in slices 1 and 2 (alphabet lessons 1–13)

- **Four interactive steps for each lesson:**
  - **Meet** the letter: tap to hear it, see its mark ("2 dots above"), and an example word;
  - **Find** it among same-shape look-alikes (ت ٹ ث ب);
  - **Listen** and pick it: the other options never share its sound;
  - **Match** every letter in the lesson to its name, by tapping.
- **Instant checking.** A tap is the answer; there is no Check button. A clean first try moves on by itself, once the audio has finished and after a pause long enough to read the praise (1.6 s for children, 1.0 s for adults). After a mistake or a clue it waits for Continue, so the explanation is never cut short.
- **Learner control.** There is an Auto-continue on/off switch in the lesson bar, remembered on the device. It starts off when the device asks for reduced motion. A progress line on Continue shows the countdown.
- **Mistakes that teach.** A wrong tap is explained in the learner's language:
  - **same shape:** "That's ب (Be): 1 dot below. Te (ت) has 2 dots above.";
  - **different shape:** the mark to look for;
  - **listening:** what the chosen letter says.

  A Clue button names the mark first. Every letter missed, or found with a clue, comes back once at the end of the lesson.
- **Results.** The finish screen shows each letter: right first time or practised after a mistake, and its level.

### Needs an Urdu teacher's review before wider rollout
- The complete 38-letter sheet is in `docs/educator-review-package.md` (Part A), marked as awaiting Urdu educator verification.
- The marks table and its six translations (`src/lib/letter-marks.ts`). It is limited to dots and marks on the isolated letter forms. It says nothing about pronunciation beyond the curriculum's own sound labels.
- The feedback wording in all six languages.
- **Urdu names for the letters.** The curriculum has only Latin names (Te, Tte), so the Urdu interface shows those. I have not invented Urdu-script names.
- **The curriculum's romanisation of ط in طوطا as "ṭoṭā".** ط is normally dental "t" in Urdu. Flagged, not changed.

### Known limitations
- Audio on the PR preview uses the browser's voice, because the preview has no Google keys. The voice reads the isolated glyph as the letter's name, as the existing lessons already do.
- **No sound.** If sound cannot play (no voice installed, cloud speech refused or failed), the Meet and Listen steps say so on the page and show the written sound. A listening answer then counts as practice only: nothing is recorded and auto-continue does not move on. No microphone or cloud service is needed to finish a lesson.
- Joining, word building, tracing and comprehension (slices 3–6) are not built yet.

## Out of scope

- New curriculum content.
- Speech scoring as a pass or fail gate.
- Accounts or cloud sync.
- Payments.
- New dependencies, unless a slice cannot be done without one. If that happens, it is raised for approval first.

## Release candidate (`release/phase-2-rc`: PR 18, which carries PRs 16 and 17, then PR 19)

- Provisional lessons (`/lesson/join`, `/lesson/write`, `/lesson/journey`, `/lesson/read`) exist only in the
  review preview build (`VITE_ALIF_REVIEW=1`) and local development. Production answers them with Not Found and the
  Practise hub hides their cards. See `src/lib/review.ts`.
- Joining rules (non-joining letters, positional forms and their names) have one source, `src/lib/joining.ts`,
  still provisional until the educator review.
- Completed journey stages are announced to screen readers and labelled on the path.
- Interrupted exercises: a reload keeps the stage and summary, but the exercise restarts. Deferred.
- Rollback: main keeps XP, lessons and letter skills from a release-candidate record, but drops the
  build/recall history of `word:` skills. Only `/lesson/join` writes those, and it is not public.

Educator verification and real-device testing remain open.

## Sentence reading and comprehension (prototype, `/lesson/read`)

One course-book story ("The grapes are sour", 5 lines), using only its own curriculum Urdu,
transliteration and translations. Flow: read each line (tap a word to hear it; optionally reveal the
Roman spelling, shown under each word), choose the line's meaning (a wrong answer shows which line that
meaning belongs to), spaced review of lines that were missed or needed the Roman spelling (find the
Urdu line for a meaning), then put the story in order. No XP and nothing saved to progress.

- Results keep four things apart: audio listened to, Roman spelling shown, wrong answers, and right
  first time with no help. Listening alone does not trigger review. The summary says these are choice
  questions, not proof that the learner can read the line unaided.
- Meanings: the learner's language when the curriculum has its own translation. The book stores English
  in the Urdu slot, so Urdu-interface learners see English, labelled as English.
- Long lines are split only at their own commas and colons; the text and order are unchanged.
- Answer and story-order choices are shuffled once per attempt and do not move while answering.
- Word meanings are left out: the curriculum has none for these lines, and spelling lookups give wrong
  answers (میں is both "I" and "in").

### Questions for the educator

1. Word-by-word Roman spelling is shown for all five lines. The pairing was checked by word count, order
   and first sound, not by a teacher. Please confirm each pairing (e.g. کہ as "ki", ہیں as "haiñ").
2. Should showing the Roman spelling count against independent reading, as it does now, while listening does not?
3. Is a sentence-level Urdu explanation wanted for Urdu-interface learners, in place of the English meaning?
