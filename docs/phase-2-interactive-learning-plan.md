# Phase 2 plan: interactive learning experience

Status: **plan only, not approved, nothing built.** It follows Phase 1 (PR 14) and needs separate approval before any code is written.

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
- Each letter, form and word gets a skill record, stored in an optional field:
  ```ts
  skills?: Record<string,{seen:number;correct:number;streak:number;due:string;level:0|1|2|3}>
  ```
- The levels are: new, learning, familiar, mastered. Mastered needs correct answers on several different days, in more than one kind of exercise (listen, read, build).
- Revision becomes "what is due": a short, mixed session drawn from the items most often missed and the items most overdue. The schedule is a simple Leitner box (doubling intervals), not a complex scheduler.
- The Practise hub shows "N items to revise", and Me shows mastery for each letter.
- **Done when:** `normalizeProgress` keeps old saves valid, with a test. Scheduling has unit tests. The size of saved progress stays bounded.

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

## Out of scope

- New curriculum content.
- Speech scoring as a pass or fail gate.
- Accounts or cloud sync.
- Payments.
- New dependencies, unless a slice cannot be done without one. If that happens, it is raised for approval first.
