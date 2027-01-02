# Recordings that need a native Urdu speaker

**Status 2027-01-02 (owner review, round 2):** 11 of the 14 beginner recordings were approved and are now played (see below).
**67** recordings stay held: learners never hear them. The app shows the letters and romanisation instead, and no lesson step
depends on hearing them (listening tasks, dictation and word building skip them).

- **63** held items have a round-2 candidate (another synthetic voice, already generated) that has not been judged yet.
  Reviewing those costs nothing: nothing new is generated.
- **2** now have a candidate reused from an existing recording, again with no new audio: اٹھ reuses اُٹھ (already marked
  correct), and منڈیر reuses مُنڈیر (not yet reviewed itself).
- **2** have no candidate and need a native speaker: ادھر (its only use, «اِدھر اُدھر», has both readings in one line, so one
  recording cannot fit) and ابا (no existing recording says it).

**What a reviewer does:** open `/review/audio` on the review preview with the tester code, play the candidate, then choose
"Candidate is better", "Original is better" or "Neither is right". Use **Copy corrections** or **Export review** and send it to the
developer, who commits the approvals; they reach learners after tests and a browser check. Pressing Incorrect after a pick now
cancels the pick (before 2027-01-02 the pick stayed and could be exported as an approval).

## 1. Beginner: letter lessons 1–22

**Approved 2027-01-02 (11), now played:** ٹ ٹے · چ چے · خ خے · ذ ذال · ژ ژے · ض ضُواد (round-2 voice Charon); ڈبہ ڈِبّہ ·
شہر شَہر (voice Algieba, marks added); شیر · ہاں · یاد (voice Charon). Verified in Chromium: Day 1 lesson 2 plays ٹ from the approved
file and completes with no "being checked" message.

**Still held (3):**

| Text | Say | First lesson | Used in | Review result |
|---|---|---|---|---|
| ہ | ہے, choṭī he (not the verb "hai") | 12 | L12 letter, L17 | Incorrect; the Charon candidate is not approved |
| سیب | as in the lesson | 6 | L6 example | Incorrect was the last mark, after a candidate pick (the pick was dropped, see above) |
| با | as in the lesson | 22 | L22 | Incorrect was the last mark, after an "original" pick (the pick was dropped) |

For these three, either the candidate gets a second listen, or a native speaker types the correct reading in the page.
A native recording also works.

## 2. Words: lessons 23–33 (13)

| Text | Say | First lesson | Used in |
|---|---|---|---|
| دس | as in the lesson | 23 | L23 |
| میز | as in the lesson | 26 | L26, L41, story:my-house-full |
| ابیض | as in the lesson | 28 | L28 |
| بلی | as in the lesson | 29 | L29, L37 |
| کتا | as in the lesson | 29 | L29, L57 |
| تو | as in the lesson | 30 | L30, L39, L44, L47, L51, L55 |
| سمت | as in the lesson | 30 | L30 |
| میں | as in the lesson | 30 | L30, L33, L37, L38, L39, L41 |
| ہوں | as in the lesson | 30 | L30, L41, L55, story:my-house, story:my-house-full, story:tortoise-race-full |
| ہے | as in the lesson | 30 | L30, L33, L34, L35, L36, L37 |
| اپریل | as in the lesson | 31 | L31, L60 |
| تم | as in the lesson | 33 | L33, L48, L49, L52, story:tortoise-and-hare |
| ہم | as in the lesson | 33 | L33, L37, L41, L55, L61, story:my-house-full |

## 3. Sentences and stories: lessons 34–62 (46)

| Text | Say | First lesson | Used in |
|---|---|---|---|
| ہیں | as in the lesson | 34 | L34, L36, L37, L39, L41, L45 |
| یہ | as in the lesson | 34 | L34, L36, L37, L39, L40, L44 |
| کیا | as in the lesson | 36 | L36, L47, L51, L57, story:price-of-a-lie, story:crows-plan |
| بھر | as in the lesson | 39 | L39, story:grapes-are-sour |
| بیل | as in the lesson | 39 | L39, story:grapes-are-sour |
| نہ | as in the lesson | 39 | L39, L47, L51, L58, story:grapes-are-sour, story:crows-plan |
| یہی | as in the lesson | 40 | L40 |
| بیت | as in the lesson | 41 | L41, story:my-house-full |
| سا | as in the lesson | 41 | L41, L51, story:my-house, story:my-house-full, story:crows-plan-full |
| صبح | as in the lesson | 41 | L41, L55, story:my-house, story:my-house-full, story:tortoise-race-full |
| صحن | as in the lesson | 41 | L41, story:my-house, story:my-house-full |
| ابا | as in the lesson | 43 | L43 |
| استانی | as in the lesson | 43 | L43 |
| تھے | as in the lesson | 43 | L43, story:tortoise-and-hare, story:sun-and-wind |
| گئی | as in the lesson | 43 | L43, L44, L51, story:crows-plan, story:clever-fox-full, story:crows-plan-full |
| گی | as in the lesson | 43 | L43, L50 |
| اب | as in the lesson | 44 | L44, L57, story:clever-fox-full |
| اے | as in the lesson | 44 | L44, story:clever-fox, story:clever-fox-full |
| بس | as in the lesson | 44 | L44, story:clever-fox, story:clever-fox-full |
| تھا | as in the lesson | 44 | L44, L47, L51, L53, L55, L59 |
| تھی | as in the lesson | 44 | L44, L51, L53, story:clever-fox-full, story:crows-plan-full, story:honest-woodcutter |
| سن | as in the lesson | 44 | L44, story:clever-fox-full |
| سنا | as in the lesson | 44 | L44, story:clever-fox, story:clever-fox-full |
| طرح | as in the lesson | 44 | L44, L47, story:clever-fox-full, story:price-of-a-lie-full |
| کسی | as in the lesson | 44 | L44, L51, L59, story:clever-fox-full, story:crows-plan-full |
| باب | as in the lesson | 46 | L46 |
| دن | as in the lesson | 47 | L47, story:price-of-a-lie, story:price-of-a-lie-full, story:tortoise-and-hare, story:lion-and-mouse, story:ant-and-grasshopper |
| ہنس | as in the lesson | 47 | L47, story:price-of-a-lie-full |
| ہو | as in the lesson | 48 | L48, L51, L57, L61, story:crows-plan, story:crows-plan-full |
| گے | as in the lesson | 50 | L50 |
| ادھر | as in the lesson | 51 | L51, story:crows-plan-full |
| ذہن | as in the lesson | 51 | L51, story:crows-plan-full |
| سطح | as in the lesson | 51 | L51, story:crows-plan, story:crows-plan-full |
| سیر | as in the lesson | 51 | L51, L61, story:crows-plan, story:crows-plan-full |
| ملا | as in the lesson | 51 | L51, story:crows-plan, story:crows-plan-full |
| منڈیر | as in the lesson | 51 | L51, story:crows-plan-full |
| زید | as in the lesson | 53 | L53 |
| اعلان | as in the lesson | 55 | L55, story:tortoise-race-full |
| اٹھ | as in the lesson | 55 | L55, story:tortoise-race-full |
| دور | as in the lesson | 55 | L55, story:tortoise-race-full |
| پھر | as in the lesson | 55 | L55, story:tortoise-race-full, story:sun-and-wind |
| نیم | as in the lesson | 57 | L57 |
| چگ | as in the lesson | 57 | L57 |
| بلب | as in the lesson | 59 | L59 |
| منت | as in the lesson | 59 | L59 |
| تنا | as in the lesson | 61 | L61 |

## 4. Only in story texts (tapped words) (5)

| Text | Say | First lesson | Used in |
|---|---|---|---|
| اُس | as in the lesson |  |  |
| بحث | as in the lesson |  | story:sun-and-wind |
| ٹڈا | as in the lesson |  | story:ant-and-grasshopper |
| ٹڈے | as in the lesson |  | story:ant-and-grasshopper |
| پری | as in the lesson |  | story:honest-woodcutter |
