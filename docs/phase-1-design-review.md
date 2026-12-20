# Phase 1 design review (PR 14)

This review asks whether the app now looks and feels like a premium, modern learning app, or like the old app with new colours. It was written by checking the running build on phone (390 px and 320 px), tablet and desktop, in English and Urdu. It also uses the UI/UX guidance skill (language-learning and kids product rules), the approved Claude Design boards, and how Duolingo, Brilliant, Busuu and Khan Academy Kids handle interaction. Their branding was not copied.

## Verdict

**Phase 1 is a solid foundation, but it is not yet a premium learning app.** The shell, navigation, colour, type scale, touch sizes and accessibility are now at a modern standard. The learning screens themselves are still the old flow with new styling:
- the lesson is the same Next → pick → Check → Next loop;
- stories are the same long list;
- writing is still a print worksheet.

That gap is what Phase 2 is for. Do not judge Phase 1 as the finished experience.

## What changed and holds up

| Area | Before (main) | Now (PR 14) | Evidence |
|---|---|---|---|
| Visual hierarchy | Every block the same weight. Home was 14 phone screens tall. | One dark hero with a single yellow "Continue learning" action. Home is 2.8 screens. | `measure-ui.cjs` |
| Navigation | 6 cramped bottom tabs (8 px labels) | 4 sections everywhere, as in the approved design. Breadcrumbs. The tabs slide away inside a lesson. | Walkthrough video |
| Typography | 115 text nodes under 12 px on Home | 2 left (decorative separators). Urdu is at least 14 px with line height ≥ 2.3. | `measure-ui.cjs` |
| Colour | 527 contrast failures (axe, English) | 0 | axe, 10 routes × phone and desktop × English and Urdu |
| Touch | Many targets 32–40 px | Shell, navigation and lesson controls ≥ 44 px | `measure-ui.cjs` |
| Feedback | Plain coloured text | A pop when correct, a single nudge when wrong, announced to screen readers | Unit tests, demo |
| RTL | The hero mascot covered the Urdu call to action | Hero mirrored; arrows flip | Urdu screenshots |
| 320 px phones | The top bar and the learning path scrolled sideways | Fixed in this round | Manual check below |

## What is still weak (most important first)

1. **The lesson is not interactive enough.** 12 of the roughly 24 taps in a 6-letter lesson are Next or Check. Duolingo, Busuu and Brilliant check an answer when it is tapped and keep you moving. Ours makes you ask for the check. *Phase 2, slice 1.*
2. **Wrong answers do not teach.** "Try again" is all the learner gets. Khan Academy Kids and Brilliant explain *why*. For Urdu, the useful explanation is the confusable pair: same sound (س ص ث) or same shape with different dots (ب پ ت). *Phase 2, slice 2.*
3. **Stories are 9.5 phone screens of large covers in a single column.** The Stories tab lacks a "continue reading" row and filters by level.
4. **Writing is a print sheet.** No tracing, no letter formation. *Phase 2, slice 5.* It is blocked on stroke data checked by a calligraphy expert.
5. **Some secondary screens were only re-coloured.** Read-aloud word buttons are 30 px tall. Writing letter tiles are 43 px. Rewards and certificate keep the old layout. `/read` and `/writing` skip heading levels. All of this predates the PR.
6. **Child and adult modes differ only in decoration.** Adult mode hides the mascot and sparkles. Density, tone and pace are the same. *Phase 2* adjusts pace and density.
7. **Repetition on Me.** "Beginner" appears three times (header, learner profile, level tag). The streak reads "0 day" instead of "0 days" (an older pluralisation bug).
8. **Motion was only measured in the dev build.** It showed 2 frames over 34 ms when switching tabs. It has not been profiled on a real low-end Android phone.

## Interaction principles adopted (not copied)

| Principle | Seen in | In Alif |
|---|---|---|
| One obvious next step | Duolingo, Busuu | Done: a single hero action; Practise opens on "Today's plan". |
| Focus mode in lessons | Duolingo, Brilliant | Done: navigation hides; the action bar sticks to the bottom. |
| Instant feedback on tap | All four | Phase 2, slice 1 |
| Explain mistakes | Brilliant, Khan Academy Kids | Phase 2, slice 2 |
| Short, adaptive review | Duolingo, Busuu | Phase 2, slice 7 (Leitner boxes) |
| Calm, self-paced, no penalties for children | Khan Academy Kids | Kept: no lives, no timers, no loss of progress |
| Mastery you can see | Brilliant, Khan Academy | Phase 2, slice 7 (a level for each letter) |

## Navigation: why five tabs, and why four now

The five-tab version was **my deviation from the approved four-tab design, made without asking**. I mapped the existing routes onto tabs (Learn, Read aloud, Stories, Writing, Me; Rewards moved to the stars chip) instead of building the Practise hub the approved design called for. That was wrong. It made the app look like the old route list. It is now **four sections**: Home, Practise, Stories, Me. They are the same on phone, tablet and desktop.

How a new learner finds everything (shown in the walkthrough):

| Feature | Where | Taps from Home |
|---|---|---|
| Today's lesson | The Home hero "Continue learning", or Practise → Today's plan | 1 |
| Revision | Practise → Revise (locked, with a reason, until day 1 is done) | 2 |
| Read aloud | Practise → Read aloud | 2 |
| Writing practice | Practise → Practice writing | 2 |
| Stories | The Stories tab | 1 |
| Progress, streak, stars | The top bar (always visible), and Me | 0–1 |
| Rewards, certificate, privacy | Me → More, or the stars chip in the top bar for Rewards | 1–2 |
| Language, learner type | The globe button in the top bar (Settings), or Me | 1 |

Nothing that was reachable before has been removed. Every page under a section shows a breadcrumb back to it.

## Brand

The logo, mascot, app icons, favicon and theme colour are restored to the production originals in this PR. A side-by-side comparison (original against my unapproved redraw) is in the PR conversation and on the Claude Design canvas. One finding needs a decision from you: **the original `public/favicon.ico` is Lovable's default heart icon, not Alif.** Browsers that request `/favicon.ico` directly show it. I have left it unchanged until you approve a replacement.

## Accessibility: automated vs manual

**Automated (axe-core 4.10, WCAG 2.0/2.1/2.2 A and AA rules).** 0 violations on 10 routes plus the Settings sheet, on phone and desktop, in English and Urdu (44 scans). Main had 527 contrast violations in English. axe only finds the problems a machine can detect, roughly a third to a half of WCAG issues. **A clean axe run does not mean the app meets WCAG.**

**Scripted manual-style checks (Playwright driving a real browser, run on this branch):**

| Check | Result |
|---|---|
| The first Tab press reaches a visible "Skip to content"; Enter moves focus to `<main>` | Pass |
| Visible 3 px focus ring on each of the first 22 Tab stops; logical order (navigation, top bar, content, footer) | Pass |
| Settings dialog: focus moves in, Tab stays inside, has a name, Escape closes it and focus returns to the button (phone and desktop) | Pass |
| Reflow at 320 px and at 200% zoom (640 px): no sideways scrolling on 9 routes, English and Urdu | Pass, after fixing the top bar and learning path at 320 px in this round |
| Text spacing override (WCAG 1.4.12): no clipped controls | Pass |
| `prefers-reduced-motion`: page and mascot animations stop | Pass |
| One `main`; every `nav` labelled; the current tab marked with `aria-current`; no unnamed links or buttons | Pass |
| Urdu: the shell sets `lang="ur" dir="rtl"`; every Urdu text node sits inside `lang="ur"` | Pass |

**Not done (needed before claiming WCAG AA):**
- real screen readers: VoiceOver on iOS, TalkBack on Android, NVDA on Windows. In particular, how they read Urdu Nastaliq aloud;
- real devices and switch access;
- testing with children, older learners and people with low vision.

**Known gaps:**
- read-aloud word buttons are 30 px tall, and writing tiles are 43 px (both below the 44 px target);
- `/read` and `/writing` skip heading levels;
- the narration button's muted state relies on its icon and title.
