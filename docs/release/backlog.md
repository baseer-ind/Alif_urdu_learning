# Content backlog after launch

Ranked by how many learners each item reaches and how cheaply it can be closed. Reports from learners re-rank it (see `monitoring.md`): an item learners write in about moves up.

Rules that still apply:
- no AI voices and no restart of pronunciation-correction experiments;
- no invented stroke order, letter forms or joining rules;
- nothing goes live until a native Urdu speaker or educator has approved it.

## 1. The 78 unverified recordings

Full list, ranked: `audio-unverified.csv`. Every item was reviewed as incorrect, and none has an approved correction, so none can be fixed without a native speaker. Learners hear nothing for these items and see a short note. No exercise depends on them (tested on every lesson).

| Priority | Items | Why first | What closes it |
|---|---|---|---|
| **P1a** | 7 letters with a round-2 candidate already prepared: ٹ چ خ ذ ژ ض ہ | Part 1, first heard on days 1–6, so nearly every learner meets them. A candidate recording already exists. | A native speaker listens to each prepared candidate and approves or rejects it (about 15 minutes). |
| **P1b** | The other 22 Part 1 items (first heard days 8–30) | Still inside the first 30 days, where most learners are | A native speaker records each word once on a phone in a quiet room, following `docs/pronunciation-review.md`. Drop the files into the library's format, then run the audio review screen in a review build. |
| **P2** | 31 Part 2 items (days 31–60) | Reached only by learners who stay past a month | Same as P1b |
| **P3** | 5 Part 3 items, 3 story-only items, 10 from the practice word pool | Fewest learners | Same as P1b |

When a batch is approved: add the files, remove the items from the held-back list, play each one in a review build, then ship it like any other change. Mark the rows `approved` in the CSV.

**Cost:** one native-speaker session of about 2–3 hours covers all 78 items, if a volunteer or the Alif educator does it. Anything paid needs the owner's approval first.

## 2. The four lessons waiting for educator review

They return 404 in production (`beforeLoad: reviewOnly`) and work only in review builds.

| Priority | Lesson | Route | Blocked on | What closes it |
|---|---|---|---|---|
| **1** | Letters journey (alphabet marks) | `/lesson/journey` | Letter-mark descriptions and mistake feedback (38 letters) | An educator ticks or corrects Part A of `docs/educator-review-package.md` |
| **2** | Join letters and build words | `/lesson/join` | Joining terms, teaching choices and every joining message for the practice words | Parts B and D of the same package, in the same session as Part A |
| **3** | Read and understand | `/lesson/read` | Recall prompts (building a word from its meaning) | Part C of the same package. Check with the educator that Part C covers everything this lesson shows before release. |
| **4** | Handwriting practice | `/lesson/write` | The stroke paths were drawn for the prototype. They are **not verified Urdu stroke order**. | A published, verifiable stroke-order source or an educator's written stroke order for each letter. Until then the lesson stays off, and no stroke data gets invented. See `docs/handwriting-prototype.md`. |

Lessons 1–3 need one educator session on one document. Lesson 4 needs a source first.

## 3. Unverified translations

The interface has six languages: English, Hindi, Arabic, Bengali, Spanish and Urdu. A test (`src/test/translations.test.ts`) checks that every interface string has each language in the right script. It cannot tell whether the wording is natural or correct.

No native speaker has reviewed these yet:
- the strings added for the launch:
  - the offline banner (`copy.offlineNote`);
  - the "welcome back" note (`resumedCopy` in `src/lib/lesson-resume.ts`);
  - everything in `public/offline.html`;
- the 15 Urdu interface strings added for the launch (first line of the `urduUI` map in `src/lib/urdu-ui.ts`).

The older interface strings may also never have been reviewed by native speakers; this is unknown.

| Priority | Language | Why |
|---|---|---|
| 1 | Urdu (interface) | Urdu text is what learners study, so a wrong Urdu word teaches the wrong thing |
| 2 | Hindi | Most likely largest guide-language group for learning Urdu script. Unmeasured: analytics records no language. |
| 3 | Arabic, Bengali | Right-to-left layout (Arabic) and complex script (Bengali) fail in less obvious ways |
| 4 | Spanish | Smallest expected audience |

What closes it: one native speaker per language reads the strings in context. Switch the language under Profile, then walk Day 1, a lesson, a story, the offline page (turn the network off) and Profile. Corrections go into `text(...)` calls in the same place.

## 4. Loading performance (measured, not yet fixed)

Measured on the live site with Chrome emulating a slow mobile link (400 ms round trip, 400 kbps), cold cache, median of 3 runs:

| Page | First paint | Largest paint | Fully loaded |
|---|---|---|---|
| `/` | 3.7 s | 7.6 s | 14.5 s |
| `/lesson/1` | 3.7 s | 8.4 s | 15.3 s |

Compressed bytes on the wire:
- about 290 KB of JavaScript: the main bundle is 132 KB, and the content chunk (curriculum and stories) is 81 KB, loaded on every page;
- 40 KB of CSS;
- about 300 KB of fonts: the Urdu Nastaliq font alone is 234 KB and arrives last.

Tried and rejected: self-hosting the three fonts instead of Google Fonts. First paint got **slower** (4.67 s against 4.32 s on the same server, 5 runs each), so it was not shipped.

Next candidates, biggest expected gain first. Measure each the same way before shipping it.
1. Load the curriculum and story text only on pages that need all of it (the home path needs only the day list). Expected saving: most of 81 KB on the first page. This restructures code, so weigh it against learner reports.
2. Cut render-blocking CSS: 40 KB across two files, much of it unused on the first page.
3. Re-test fonts once 1 and 2 are done; font timing matters more when JavaScript is smaller.
