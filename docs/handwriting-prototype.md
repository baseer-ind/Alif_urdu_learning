# Handwriting and tracing (prototype)

**Status: prototype for review.** Route `/lesson/write`, not linked from the app, no XP, nothing saved to lesson progress. Based on the Claude Design canvas screen `v2-Write` (watch, trace, write and compare by eye).

## What the learner does

- **Pick a letter** (ا ب ت ن), then what to write: the letter on its own, its start, middle and end forms, or the curriculum word that goes with it (انار، بکری، تارا، ناک).
- **Watch.** An animated pen draws each stroke in order and the strokes are numbered. With reduced motion, the finished strokes are shown with their numbers instead.
- **Trace.** Start on the green dot and follow the path. The path fills as the learner goes, the dots light up when it is their turn, and a small burst marks the finish. The app reacts to a start at the wrong end ("Urdu is written from the right") and to leaving the path.
- **Less help each time.** The guide is full, then light, then just the start point, then nothing. A clean trace removes one step. Leaving the path twice or starting at the wrong end adds one back. The level is kept per letter and form in `alif-writing-v1`, which is separate from lesson progress.
- **Write.** No guide. Then "Compare" lays the model over the learner's own writing, and the learner rates it themselves (looks the same, close, not yet). "Not yet" brings more guidance back next time. In child mode there is also "Ask a grown-up to check".
- **Forms and words** are written over the font's own shape (Noto Nastaliq Urdu), which fades as the guide level drops. No path is checked for these, and the screen says so.
- Undo removes the last stroke, Clear erases everything, and every mode can be restarted. Drawing works with a finger, pen or mouse. Pointer events are smoothed, and fast swipes cannot skip checkpoints.

## Educational safeguards

- **The engine and the data are separate.** `src/lib/handwriting.ts` holds a generic engine (checkpoints, order, direction, leaving the path, guide levels) and, apart from it, `demoStrokes`. Each stroke model has `status: 'demo-placeholder'`, and a test fails if any is marked otherwise.
- **The stroke paths are not verified Urdu stroke order.** They were drawn for the prototype, and the screen labels them "Demonstration path: not yet reviewed by a teacher". Before release, an educator supplies or approves the paths (same format: an SVG path plus checkpoints in a 320 × 220 box) for each letter and form.
- **Nothing claims the handwriting is correct.** Tracing reports only that the guide was followed in order and direction. Free writing is compared by eye and rated by the learner. The app says it does not score handwriting.

## Local assessment options, and their limits for Nastaliq

| Technique | What it can tell | Limits for Urdu Nastaliq |
|---|---|---|
| Ordered checkpoints (used here) | Right start, direction, order, roughly on the path | Only as good as the stroke data. Says nothing about proportion or the shape between checkpoints. |
| Template matching ($1/$P-style point-cloud) | How close a free drawing is to a template | Nastaliq letters differ mostly in dots and small hooks, which point clouds underweight. Needs many verified templates for each form. Penalises valid personal handwriting. |
| Dynamic time warping on strokes | Similarity of stroke paths, tolerating speed changes | Needs teacher-written reference strokes. Sensitive to the slant and baseline drop typical of Nastaliq. |
| Raster overlap with the font glyph | How much ink lies on the printed shape | Printed Nastaliq is not handwriting: a correct handwritten letter can overlap poorly. Rewards slow tracing, not writing. |
| On-device ML recognisers | Which letter was written | No small, free, offline Urdu Nastaliq handwriting model fit for children that we could verify. Accuracy and bias are unknown. |

**Recommendation:** keep checkpoint tracing plus self or grown-up comparison until educator-approved stroke data exists. Then trial DTW against teacher-written references, as practice feedback only, never as a grade.

## Possible premium features later (not built, no restrictions added)

Longer writing programmes that adapt by letter family, joined-word and sentence writing, printable practice sheets matching the learner's level, and progress insights for a parent or teacher (letters that need more guidance, wrong starts over time). All of these depend on the verified stroke data first.

## Corrections after first review

- **Wording follows the help level.** With less help, the instructions no longer mention a path, circles or a green dot that are not on screen.
- **Help is not ability.** The meter is labelled "Help given", with the note "This shows how much help is given, not how well you write". A finished trace says "This is tracing practice, not a handwriting grade".
- **Watch does not teach a claimed stroke order.** A warning is shown first: "Demonstration only, not teacher-checked". The printed letter is shown and nothing animates until the learner presses "Play the demonstration". The prompts no longer state an order or direction.
- **No drawing needed.** The Look mode shows the printed shape (letter, form or word) and asks the learner to find it among the other prototype letters, by tap or keyboard.

## Integration note: one list of non-joining letters

The handwriting branch (`src/lib/handwriting.ts`, `stops`) and the joining branch (PR 16, `src/lib/joining.ts`, `nonJoining`, checked with HarfBuzz against the app's font) each define the letters that never join the next letter. The branches are kept separate for now. When they are integrated, keep a single verified shared definition and have both lessons use it. Do not merge PR 16 into this branch just for this.

## Not done in this prototype

- Educator-approved stroke data.
- Real-device testing on phones and tablets: drawing was tested with mouse input in a headless browser.
- Wiring into the curriculum.
- Saving self-ratings to lesson progress.
