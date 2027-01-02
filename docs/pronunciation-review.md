# Pronunciation review (PR 20 preview)

Nothing here is approved by AI analysis or speech recognition: a recording changes only when a
reviewer picks it in `/review/audio` (tester code required) and the exported file is committed.

## Batch 1: letters and ambiguous words (51 candidates)

- **39 single letters** are spoken by their letter name, as the lesson shows it (اَلِف، بے، جِیم…),
  not by the bare glyph. Flagged: ص ض ظ ژ (spelling variants; not found on Rekhta), ہ and ھ
  (the name ہے is spelled like the verb ہے "hai"), ی (often called چھوٹی یے), آ (name or sound?).
- **Words** with Rekhta and the curriculum's own romanisation in agreement: اس→اِس (this),
  اسے→اُسے, ان→اِن (flagged), کوا→کَوّا, کوے→کَوّے, منزل→مَنزِل, اٹھانا→اُٹھانا.
- **Same spelling, other reading:** اس is اُس ("he/his", romanised "Us") in five story lines; those
  lines have their own `اس@<line>` entry. Other lines use the word entry.
- **No candidate:** تو is always the conjunction "to" here; no diacritic forces that reading, so
  listen to the original first. If it is wrong, the next step is another voice or a native recording.
- **No correction needed:** اٹھ، اٹھا، اچھل، ادھر، بری، چلانے، منڈیر (and ابا، ایام، عصر، قابل، ماہ،
  مرہون) are never played: learners always hear their marked forms. They were generated only because
  an earlier allowlist included vowel-stripped copies.

## Round 1 result and round 2 (December 2026)

- Applied: the reviewer's 35 approved candidates (`pronunciation-overrides.json`, unchanged export).
  Kept as is: 259 recordings marked correct, and ح ط where the original was preferred.
- Review progress is committed in `src/lib/pronunciation-review.json` and loads under each device's
  own newer marks, so it survives new devices, cleared storage and deployments.
- Errors concentrate in short words spoken alone: 31% of 2-letter and 25% of 3-letter words were
  marked wrong, against about 11% of longer words (small sample). Even marked forms (اُس) failed with
  Algieba, so round 2 uses another voice (Charon) for the 74 items marked wrong or Neither, with marks
  only where the curriculum's reading is clear. Flagged: ہ (may say "hai"), کیا (kyā/kiyā), سیر, منت, ابیض, بیت.
- Not given candidates: words never played (ابا، اٹھ، ادھر، منڈیر), and unreviewed longer words
  (mostly correct so far); they stay pending. Testers flag any that sound wrong with the Report button.
- Report pronunciation: in the preview, after any narration, a small flag (bottom left) marks it
  incorrect in the same review store. Reports are corrected in the next batch, not one by one.

## How a choice takes effect

1. In the panel (filter "With a candidate"), play Original and Candidate, pick the better one, or
   "Neither is right" and type a corrected text.
2. Export corrections and commit the file as `src/lib/pronunciation-overrides.json`.
3. Chosen candidates already exist, so nothing is regenerated. Typed corrections: add the
   `audio-library` label, which synthesises only the missing files. Approved recordings never change.
4. If Algieba still fails, give the entry a `voice` (another approved Urdu voice) or a native-speaker
   `recording` file in `public/audio/algieba-v1/`.

## Next batches (after batch 1 is approved)

Remaining single words, then sentences and story lines, prepared the same way: curriculum
romanisation first, Rekhta for disagreements, uncertain readings flagged.

## Frozen (December 2026)

Audio experimentation is frozen. Approved recordings, corrections and review history stay as they are, and so does the in-app Report flag.
`src/lib/pronunciation-backlog.json` is the backlog of unresolved items: the recordings marked incorrect (64 after the owner's 2027-01-02 review) with no approved fix.
Learners never hear those recordings. Tapping one shows "being checked by a native Urdu speaker".
A native-speaker recording (an override with `recording`) or an approved correction lifts the hold automatically.
The 74 round-2 Charon candidates stay in the panel, unreviewed and unused.
