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
