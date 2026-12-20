# Design foundations (redesign phase 1)

This page describes the shared design layer under every Alif screen. The source designs are on the Claude Design canvas: the v2 boards and `spec-System`.

## Where it lives

| File | What it holds |
|---|---|
| `src/foundations.css` | Colour, depth, shape and motion tokens; the app shell (sidebar, tablet rail, phone tabs, top bar); Urdu typography rules; shared component styles; adult mode; reduced motion. It loads after `styles.css` (see `__root.tsx`), so the tokens re-colour every existing screen. |
| `src/components/alif/learning-ui.tsx` | `FeedbackPanel`, `Sheet` and `UrduText`. |
| `src/components/alif/shell.tsx` | `Shell`, `Logo`, `Mascot`, `LearnerChoice`. `Logo` and `Mascot` are the original production brand (the ا tile and `src/assets/alif-mascot.png`), unchanged. |
| `src/routes/practice.tsx` | The Practise hub: today's plan, revision, read aloud and writing. |

## Tokens

Each text colour is listed with its contrast ratio on the background it sits on.

| Token | Value | Use |
|---|---|---|
| `--page` | `#fbf8f1` | Warm paper behind the app |
| `--background` | `#ffffff` | Cards, bars, sheets |
| `--foreground` | `#193331` | Body text, 13.9:1 |
| `--muted-foreground` | `#4c605d` | Secondary text, 6.6:1 |
| `--primary` | `#00766a` | Actions and brand. White on it is 5.5:1; on `--secondary` it is 4.8:1. |
| `--primary-ledge` | `#005c52` | The solid "ledge" under pressable things |
| `--secondary` / `--secondary-foreground` | `#e3f4f1` / `#006b5f` | Selected states, tags |
| `--accent-yellow` / `--focus` | `#f9bc1e` | Hero action and the focus ring |
| `--purple` | `#6f45c9` | Review and XP |
| `--success`, `--error` | `#00764a`, `#7f2416` | Feedback text on their soft backgrounds (5.6:1 and 9.0:1) |

Radii are `--r-sm` 12, `--r-md` 16, `--r-lg` 22 and `--r-xl` 28. Motion uses `--ease-out`, `--ease-spring` and the durations `--t-fast`, `--t-med` and `--t-slow`.

## Brand

The logo, mascot, app icons and theme colour are the original production assets. `favicon.ico` is the existing app icon scaled down; it replaces Lovable's default heart. The phase 1 tokens do not recolour them: the logo keeps its own teal (`--brand-teal`). Any brand change needs separate approval.

## Rules

- **Urdu.** Urdu text always sets `lang="ur"` and uses Noto Nastaliq Urdu with a line height of at least 2.3.
  - Never use letter spacing, italics or synthesised bold on it.
  - Arrows and chevrons flip in right-to-left layouts.
  - The hero art moves to the left side in RTL, so it never covers Urdu text.
- **Touch targets.** Shell, navigation and lesson controls are at least 44 px; the bottom tabs are 56 px tall. Not yet: read-aloud word buttons (30 px tall) and writing letter tiles (43 px). Both screens are rebuilt in phase 2.
- **Focus.** Focus shows a 3 px yellow ring.
- **Ledge buttons.** The main action (`Button variant="learn"`) sits on a solid ledge. It presses down 3 px when tapped.
- **Motion.**
  - Pages fade and rise 8 px on route change.
  - A correct answer pops in. A wrong one nudges once.
  - The current day on the path pulses gently. The mascot floats.
  - All of this stops under `prefers-reduced-motion`.
- **Layout by screen width.**
  - The same four sections everywhere: Home, Practise, Stories, Me (the approved navigation design). Phone (760 px and below): bottom tabs. Tablet (761–1150 px): a 96 px icon rail. Desktop: the full sidebar.
  - Practise collects today's plan, revision, read aloud and writing. Me collects progress, settings, rewards, certificate and privacy.
  - Pages below a section show a breadcrumb back to it (tablet and desktop).
  - Focus mode: inside a lesson the tabs slide away and the lesson's actions stick to the bottom of a phone screen.
  - Below 360 px the top bar tightens so nothing scrolls sideways at 320 px.
- **Learner type.** `progress.learner` is `'child'` or `'adult'`. When unset, the app treats the learner as a child.
  - It changes only the presentation: adult mode hides the decorative mascot and sparkles.
  - Lessons, progress and XP are identical in both modes. There is no gate.
  - It is chosen during onboarding and can be changed in Settings or on Me.

## Compatibility

`normalizeProgress` accepts the new optional `learner` field and drops invalid values. Saves without the field load unchanged; a test covers this. Nothing else in saved progress changed.
