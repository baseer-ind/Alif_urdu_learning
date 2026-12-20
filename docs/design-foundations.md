# Design foundations (redesign phase 1)

This page describes the shared design layer under every Alif screen. The source designs are on the Claude Design canvas: the v2 boards and `spec-System`.

## Where it lives

| File | What it holds |
|---|---|
| `src/foundations.css` | Colour, depth, shape and motion tokens; the app shell (sidebar, tablet rail, phone tabs, top bar); Urdu typography rules; shared component styles; adult mode; reduced motion. It loads after `styles.css` (see `__root.tsx`), so the tokens re-colour every existing screen. |
| `src/components/alif/brand.tsx` | `LogoMark` (SVG tile with a drawn alif and a yellow dot) and `MascotArt` (Alif the bulbul, as SVG). |
| `src/components/alif/learning-ui.tsx` | `FeedbackPanel`, `Sheet` and `UrduText`. |
| `src/components/alif/shell.tsx` | `Shell`, `Logo`, `Mascot` (now the SVG bulbul), `LearnerChoice`. |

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

## Rules

- **Urdu.** Urdu text always sets `lang="ur"` and uses Noto Nastaliq Urdu with a line height of at least 2.3.
  - Never use letter spacing, italics or synthesised bold on it.
  - Arrows and chevrons flip in right-to-left layouts.
  - The hero art moves to the left side in RTL, so it never covers Urdu text.
- **Touch targets.** Every target is at least 44 px. On phones, the bottom tabs are 56 px tall.
- **Focus.** Focus shows a 3 px yellow ring.
- **Ledge buttons.** The main action (`Button variant="learn"`) sits on a solid ledge. It presses down 3 px when tapped.
- **Motion.**
  - Pages fade and rise 8 px on route change.
  - A correct answer pops in. A wrong one nudges once.
  - The current day on the path pulses gently. The mascot blinks.
  - All of this stops under `prefers-reduced-motion`.
- **Layout by screen width.**
  - Phone (760 px and below): compact top bar and five bottom tabs. Rewards is reached through the stars chip.
  - Tablet (761–1150 px): a 96 px icon rail.
  - Desktop (above 1150 px): the full sidebar.
- **Learner type.** `progress.learner` is `'child'` or `'adult'`. When unset, the app treats the learner as a child.
  - It changes only the presentation: adult mode hides the decorative mascot and sparkles.
  - Lessons, progress and XP are identical in both modes. There is no gate.
  - It is chosen during onboarding and can be changed in Settings.

## Compatibility

`normalizeProgress` accepts the new optional `learner` field and drops invalid values. Saves without the field load unchanged; a test covers this. Nothing else in saved progress changed.
