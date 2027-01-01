# Educator review package: alphabet and joining lessons

**Status: AWAITING URDU EDUCATOR VERIFICATION.** One package for both lessons. Nothing here has been checked by an Urdu teacher yet. The lessons are not rolled out across the curriculum until it has been.

- **Part A:** alphabet lesson, the mark that tells each letter apart (38 letters).
- **Part B:** joining lesson, terms and teaching choices.
- **Part C:** recall prompts (building a word from its meaning).
- **Part D:** every joining message, step by step, for the five practice words.

Everything is generated from the app's own data and strings, so it shows exactly what learners see. Tick ☑ when a row is correct, or write the correction beside it. Corrections are applied only after review.

## Part A: alphabet lesson, letter marks
**Status: AWAITING URDU EDUCATOR VERIFICATION.** Nothing in this table has been checked by an Urdu teacher yet.
Until it has, the lesson's mark descriptions and mistake feedback are unverified.

This sheet is generated from the app's own data (`src/lib/learning.ts`, `src/lib/letter-marks.ts`), so it shows exactly what learners see.
Names, sounds and transliterations come from the existing curriculum and were not changed for this sheet. No Urdu-script letter names were added.

How to use it: tick ☑ when a row is correct, or write the correction beside it. Corrections are applied only after review.

Column notes
- **Mark (isolated form):** what the lesson says tells the letter apart, in English and in Urdu.
- **Look-alike group:** letters with the same base shape. Find questions offer these first.
- **Same sound (curriculum labels):** letters with the same sound label. Listening questions never offer two of these together.
- **Example feedback:** the English text shown when a learner taps the first look-alike (or, for letters with no group, the first neighbouring letter).

| # | Letter | Name | Sound | Mark (isolated form) | Mark (Urdu) | Look-alike group | Same sound (curriculum labels) | Example feedback (English) | Verified |
|---|---|---|---|---|---|---|---|---|---|
| 1 | ا | Alif | a / ā | no dots | کوئی نقطہ نہیں | — | ع | That's ب (Be). Look for Alif: no dots. | ☐ |
| 2 | ب | Be | b | 1 dot below | نیچے ایک نقطہ | ب پ ت ٹ ث | — | That's پ (Pe): 3 dots below. Be (ب) has 1 dot below. | ☐ |
| 3 | پ | Pe | p | 3 dots below | نیچے تین نقطے | ب پ ت ٹ ث | — | That's ب (Be): 1 dot below. Pe (پ) has 3 dots below. | ☐ |
| 4 | ت | Te | t | 2 dots above | اوپر دو نقطے | ب پ ت ٹ ث | ط | That's ب (Be): 1 dot below. Te (ت) has 2 dots above. | ☐ |
| 5 | ٹ | Tte | ṭ | a small ط on top | اوپر چھوٹا ط | ب پ ت ٹ ث | — | That's ب (Be): 1 dot below. Tte (ٹ) has a small ط on top. | ☐ |
| 6 | ث | Se | s | 3 dots above | اوپر تین نقطے | ب پ ت ٹ ث | س ص | That's ب (Be): 1 dot below. Se (ث) has 3 dots above. | ☐ |
| 7 | ج | Jeem | j | 1 dot inside its curve | گولائی کے اندر ایک نقطہ | ج چ ح خ | — | That's چ (Che): 3 dots inside its curve. Jeem (ج) has 1 dot inside its curve. | ☐ |
| 8 | چ | Che | ch | 3 dots inside its curve | گولائی کے اندر تین نقطے | ج چ ح خ | — | That's ج (Jeem): 1 dot inside its curve. Che (چ) has 3 dots inside its curve. | ☐ |
| 9 | ح | Baṛī he | h | no dots | کوئی نقطہ نہیں | ج چ ح خ | ہ ھ | That's ج (Jeem): 1 dot inside its curve. Baṛī he (ح) has no dots. | ☐ |
| 10 | خ | Khe | kh | 1 dot above | اوپر ایک نقطہ | ج چ ح خ | — | That's ج (Jeem): 1 dot inside its curve. Khe (خ) has 1 dot above. | ☐ |
| 11 | د | Daal | d | no dots | کوئی نقطہ نہیں | د ڈ ذ | — | That's ڈ (Ddaal): a small ط on top. Daal (د) has no dots. | ☐ |
| 12 | ڈ | Ddaal | ḍ | a small ط on top | اوپر چھوٹا ط | د ڈ ذ | — | That's د (Daal): no dots. Ddaal (ڈ) has a small ط on top. | ☐ |
| 13 | ذ | Zaal | z | 1 dot above | اوپر ایک نقطہ | د ڈ ذ | ز ض ظ | That's د (Daal): no dots. Zaal (ذ) has 1 dot above. | ☐ |
| 14 | ر | Re | r | no dots | کوئی نقطہ نہیں | ر ڑ ز ژ | — | That's ڑ (Rre): a small ط on top. Re (ر) has no dots. | ☐ |
| 15 | ڑ | Rre | ṛ | a small ط on top | اوپر چھوٹا ط | ر ڑ ز ژ | — | That's ر (Re): no dots. Rre (ڑ) has a small ط on top. | ☐ |
| 16 | ز | Ze | z | 1 dot above | اوپر ایک نقطہ | ر ڑ ز ژ | ذ ض ظ | That's ر (Re): no dots. Ze (ز) has 1 dot above. | ☐ |
| 17 | ژ | Zhe | zh | 3 dots above | اوپر تین نقطے | ر ڑ ز ژ | — | That's ر (Re): no dots. Zhe (ژ) has 3 dots above. | ☐ |
| 18 | س | Seen | s | no dots | کوئی نقطہ نہیں | س ش | ث ص | That's ش (Sheen): 3 dots above. Seen (س) has no dots. | ☐ |
| 19 | ش | Sheen | sh | 3 dots above | اوپر تین نقطے | س ش | — | That's س (Seen): no dots. Sheen (ش) has 3 dots above. | ☐ |
| 20 | ص | Suaad | s | no dots | کوئی نقطہ نہیں | ص ض | ث س | That's ض (Zuaad): 1 dot above. Suaad (ص) has no dots. | ☐ |
| 21 | ض | Zuaad | z | 1 dot above | اوپر ایک نقطہ | ص ض | ذ ز ظ | That's ص (Suaad): no dots. Zuaad (ض) has 1 dot above. | ☐ |
| 22 | ط | Toe | t | no dots | کوئی نقطہ نہیں | ط ظ | ت | That's ظ (Zoe): 1 dot above. Toe (ط) has no dots. | ☐ |
| 23 | ظ | Zoe | z | 1 dot above | اوپر ایک نقطہ | ط ظ | ذ ز ض | That's ط (Toe): no dots. Zoe (ظ) has 1 dot above. | ☐ |
| 24 | ع | Ain | ʿa | no dots | کوئی نقطہ نہیں | ع غ | ا | That's غ (Ghain): 1 dot above. Ain (ع) has no dots. | ☐ |
| 25 | غ | Ghain | gh | 1 dot above | اوپر ایک نقطہ | ع غ | — | That's ع (Ain): no dots. Ghain (غ) has 1 dot above. | ☐ |
| 26 | ف | Fe | f | 1 dot above | اوپر ایک نقطہ | — | — | That's ق (Qaaf). Look for Fe: 1 dot above. | ☐ |
| 27 | ق | Qaaf | q | 2 dots above | اوپر دو نقطے | — | — | That's ک (Kaaf). Look for Qaaf: 2 dots above. | ☐ |
| 28 | ک | Kaaf | k | no dots | کوئی نقطہ نہیں | ک گ | — | That's گ (Gaaf): two lines on top. Kaaf (ک) has no dots. | ☐ |
| 29 | گ | Gaaf | g | two lines on top | اوپر دو لکیریں | ک گ | — | That's ک (Kaaf): no dots. Gaaf (گ) has two lines on top. | ☐ |
| 30 | ل | Laam | l | no dots | کوئی نقطہ نہیں | — | — | That's م (Meem). Look for Laam: no dots. | ☐ |
| 31 | م | Meem | m | no dots | کوئی نقطہ نہیں | — | — | That's ن (Noon). Look for Meem: no dots. | ☐ |
| 32 | ن | Noon | n | 1 dot above | اوپر ایک نقطہ | ن ں | — | That's ں (Noon ghunna): no dots. Noon (ن) has 1 dot above. | ☐ |
| 33 | و | Wao | w / o | no dots | کوئی نقطہ نہیں | — | — | That's ہ (He). Look for Wao: no dots. | ☐ |
| 34 | ہ | He | h | no dots | کوئی نقطہ نہیں | — | ح ھ | That's ھ (Do-chashmi he). Look for He: no dots. | ☐ |
| 35 | ھ | Do-chashmi he | h | no dots | کوئی نقطہ نہیں | — | ح ہ | That's ی (Ye). Look for Do-chashmi he: no dots. | ☐ |
| 36 | ی | Ye | y | no dots | کوئی نقطہ نہیں | — | — | That's ے (Baṛī ye). Look for Ye: no dots. | ☐ |
| 37 | ے | Baṛī ye | e | no dots | کوئی نقطہ نہیں | — | — | That's ں (Noon ghunna). Look for Baṛī ye: no dots. | ☐ |
| 38 | ں | Noon ghunna | ñ | no dots | کوئی نقطہ نہیں | ن ں | — | That's ن (Noon): 1 dot above. Noon ghunna (ں) has no dots. | ☐ |

### Part A questions

1. **ک described as "no dots".** That is true, but ک also has a stroke on top, and گ is described as having "two lines on top". Should ک be described as having one line on top?
2. **ٹ ڈ ڑ described as having "a small ط on top" (Urdu: اوپر چھوٹا ط).** Is this the wording you want taught, or a different name for the mark?
3. **ی and ے described as "no dots" in the isolated form.** Please confirm this for Urdu (not Arabic) usage.
4. **Feedback for undotted letters that don't share a shape group does not explain the difference.** Example: "That's ھ (Do-chashmi he). Look for He: no dots.", but ھ has no dots either. The same applies to ل/م, و/ہ and ی/ے. These need short shape descriptions (for example of ہ versus ھ), and I have not written them, because they would be unverified. Please supply wording, or confirm these pairs should not be offered together.
5. **Romanised names and sounds** (Baṛī he, Suaad, Zuaad, Toe, Zoe, Wao, ñ for ں, ʿa for ع) are kept as they are in the curriculum. Please confirm the spellings you want learners to see.
6. **The Urdu interface shows these Latin-script letter names**, because no verified Urdu-script names exist in the app. Please provide the Urdu names, if they should be used.
7. **The example word طوطا is romanised "ṭoṭā"**, which mixes ط (toe) with ṭ (the ٹ sound). Please confirm the intended romanisation.

## Part B: joining lesson, terms and teaching choices

1. **The position names start, middle, end and alone, in all six languages.** For Urdu: شروع، درمیان، آخر، الگ. Please confirm or give the terms teachers use.
2. **The phrase "stops after itself" (اپنے بعد رک جاتا ہے) for non-joining letters.**
3. **ی and ن change their dots inside a word.** The font gives ی two dots below at the start or in the middle, while the mark sheet describes the isolated ی as "no dots". The lesson only shows the font. Please confirm how this should be explained.
4. **The choice and order of the five practice words.**
5. **The romanisation shown after a build and as the "Show pronunciation" hint**, for example "roṭī", is the curriculum's own.
6. **Every joining message in the appendix**, English and Urdu: does each one describe the shape actually visible? Especially the rows where an earlier letter changes (end → middle).
7. **Recall prompts (Part C).**

## Part C: recall prompts

In a recall build the learner sees only the meaning in their interface language and the number of letters. Pronunciation (romanisation) and then spelling are optional hints. Only a first-try recall with no hint counts towards spelling from memory. The tile bank contains only the word's letters plus look-alikes.

| Word | Letters | en | hi | ar | bn | es | ur | Clear enough? Other Urdu words it could mean? |
|---|---|---|---|---|---|---|---|---|
| پانی (pānī) | 4 | Water | पानी | ماء | পানি | Agua | پانی → shown as "Water" | ☐ |
| چاند (chānd) | 4 | Moon | चाँद | قمر | চাঁদ | Luna | Moon | ☐ |
| کتاب (kitāb) | 4 | Book | किताब | كتاب → shown as "Book" | বই | Libro | Book | ☐ |
| روٹی (roṭī) | 4 | Bread | रोटी | خبز | রুটি | Pan | Bread | ☐ |
| انار (anār) | 4 | Pomegranate | अनार | رُمّان | ডালিম | Granada | انار → shown as "Pomegranate" | ☐ |

Questions:
1. Could any meaning reasonably point to a different Urdu word? If so, name it. The app accepts no alternatives until they are verified.
2. **Hindi and Bengali meanings are mostly the same word in another script** (पानी, পানি for پانی). For those readers that gives the pronunciation away, but not the Urdu spelling. Is that acceptable as the first cue, or should they see a different cue?
3. **Where the meaning is the Urdu word itself, recall shows the English meaning instead**: in the Urdu interface for پانی and انار, and in the Arabic interface for کتاب (كتاب). The others are already English in the Urdu data. Please supply the Urdu-interface cue you want, if any (for example a picture or a short description).

## Part D: every joining message, step by step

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
