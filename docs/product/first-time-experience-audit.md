# First-time experience: audit and plan

Audited 1 January 2027 on https://alif.arusa.app in a fresh browser (iPhone 13 size and desktop). No stored data, no instructions, as someone who has never heard of Alif and knows no Urdu.

## What a newcomer goes through today

1. **Lands on a dashboard, not a welcome.** The first screen says "A little Urdu. A little every day.", then shows a 0-day streak, 0 XP and "Level 1 · Beginner". It also shows a profile avatar they never chose and the full navigation. Nothing says what Alif is, who it is for, what they will be able to do, or that it is free.
2. **Language comes second, and looks like a settings page.** "Let's begin" opens the language picker. The navigation and the stat badges stay on screen, there is no step indicator, and nothing says how many steps are left.
3. **"A child" is preselected** under "Who is learning?" for every visitor. Adults who don't notice get the child experience, and there is no guardian step at all.
4. **The level check starts with a test.** "Which letter is Alif?" appears before anything has been taught. The way out for a complete beginner, "I don't know", **is hidden under the bottom navigation bar** on a phone. So is the Continue button (**bug**). "I don't know" then moves to the next question: a true beginner taps it four times to be told they are a beginner.
5. **The level result is good.** "Beginner: starting with the letters", a 30-day goal and "Start day 1". It is the first screen that explains the course.
6. **Day 1 assumes context.** "Writing practice · 6" (6 of what?). The notebook card's "A grown-up saw the notebook" shows even to adult learners.
7. **First lesson works, but explains nothing about the controls.** An unlabeled pause icon (it turns auto-continue off) sits top right. "Listen" and "Find Alif" are clear once tried. There is no first-time hint about how lessons flow (hear → find → check → XP).
8. **No account.** Progress lives on this device only. The only way to move devices is a backup file on the Profile page. There is no goal setting beyond the fixed plan, and nothing like "what you'll achieve this week".

## What already exists and will be reused, not rebuilt

| Exists | Where | Reuse in the new flow |
|---|---|---|
| Guide language picker (6 languages, right-to-left for Urdu and Arabic) | `/welcome`, `languages` in `learning.ts` | The language step |
| Learner type: child, teen, adult (changes tone and decoration) | Settings sheet, `/welcome` | The age-group step, with no default and a guardian branch |
| Adaptive level check that stops when things get hard | `/placement`, `placement.ts` | The proficiency step, preceded by a "Completely new / I know some letters / I can read" choice so beginners skip the test |
| Personalised plan result (level, 30-day target, plan days) | placement result | The "your plan" step |
| 90-day plan, day pages, next activity, revision queue, weak letters, daily goal | `plan.ts`, `/`, `/day/$n`, `/revise` | The dashboard sections |
| Streak, XP, stars, levels, rewards, certificates | `learning.ts`, `rewards.ts`, `/rewards`, `/certificate` | Dashboard achievements |
| Grown-up gate (a question only an adult can answer) | `ParentGate` | The guardian step and guardian-only settings |
| Mid-lesson recovery, offline pages, backup and restore | `lesson-resume.ts`, service worker, Profile | Guest mode keeps all of it; backup stays as the no-account option |

## Gaps against the brief

| Brief item | Today | To build |
|---|---|---|
| What Alif is and what you'll learn | Missing | 3 short animated intro screens, skippable |
| Registration, login, guest mode | Guest only, no accounts | Accounts (see below). Guest stays the default and needs no sign-up. |
| Age group and guardian involvement | Child preselected; no guardian step | Pick an age group, no default. Under 18: a guardian step behind the grown-up gate, and no account for the child (see the policy below). |
| Instruction language | Exists | Move into the onboarding steps |
| Current proficiency | Test only | Self-report first; test only if they know some |
| Goals and daily goal | Fixed plan | "Why are you learning?" (read the Quran or Urdu books / talk to family / school / heritage / curiosity) and a daily time goal (5, 10 or 15 minutes). This only changes the recommended pace and wording; the curriculum does not change. |
| Personalised recommendation | Partial (level result) | "Your plan" screen: level, pace, first week, what you'll read by day 30 |
| Interactive tutorial | Missing | A guided first lesson with 3 coach marks (hear, find, check) that shows once |
| Dashboard: today, continue, progress, achievements, revision, next steps | Most of the data exists, spread over the home page | Reorganise the home page around "Today" (one clear primary action), then progress, revision and achievements |
| Bugs found | — | Quiz buttons under the bottom navigation; child preselected; adult sees "A grown-up saw the notebook"; unlabeled pause icon; "Writing practice · 6" |

## Accounts: research and recommendation

Requirements:
- free at Alif's scale;
- secure sign-in;
- cross-device sync;
- guest-to-account migration;
- account recovery, profile management and deletion;
- no learner data sent to a third party beyond what the provider must hold.

| Option | Free tier | Fit | Catch |
|---|---|---|---|
| **Supabase Auth + Postgres** (recommended) | 50,000 monthly active users, 500 MB database | Email one-time codes, Google sign-in, row-level security, self-service deletion; the codebase already has the Supabase client | Your account already has 2 active free projects, which is the limit. Free projects also pause after a week with no traffic. The Lovable-managed project in `supabase/config.toml` isn't in your account. |
| Cloudflare D1 + an auth library on the Worker (for example Better Auth) | D1 free: 5 GB, 5 million reads a day | Everything stays on the account that already hosts Alif; no new vendor | More code that we must secure ourselves |
| Firebase Auth + Firestore | Generous free tier | Mature | A Google account-linked vendor for a children's app; Firestore rules are another security surface |
| Clerk | 10,000 monthly active users | Polished sign-in screens | A third party holding learner identities; pricing beyond the free tier |

Every option needs an **email sender** for sign-in codes and recovery. The providers' built-in senders are rate-limited to a few emails an hour. A free transactional sender, for example Resend (3,000 emails a month), needs DNS records on `arusa.app`, which only you can add.

## Children's privacy policy (proposed, before any account exists)

- **Accounts are for adults (18+) only at first.** This follows India's DPDP Act (verifiable parental consent for anyone under 18) and COPPA (under 13).
- **Children and teens keep learning as guests.** It's the same full course, with progress on the device, exactly as today.
- **A guardian can create an account and add learner profiles later** (family profiles). The profiles hold a nickname and progress only: no child email, no real name, no birth date.
- Before accounts go live: update the privacy page (what an account stores, where, how to delete it), and add a deletion flow that erases server data immediately.
- Legal review of this policy is recommended before the launch of family profiles. It's not needed for adult-only accounts with minimal data, but it's prudent.

## Plan

Each phase is built on a branch, checked on its private preview address by clicking through every screen, and merged only when it works. Production stays as it is until then.

1. **Onboarding and fixes** (no accounts needed):
   - the intro screens, then language, age group (with the guardian branch), level (self-report first), goal and daily time;
   - "your plan", then a guided first lesson;
   - fix the five bugs above.
2. **Dashboard:** reorganise the home page around today's one action, then continue, progress and mastery, revision, achievements and next steps. It reuses `plan.ts`.
3. **Accounts for adults:** sign-in with an emailed code or Google; sync that merges (a device never loses progress); guest-to-account migration on first sign-in; recovery; profile; deletion. This needs your decisions below.
4. **Family profiles under a guardian account:** after a legal check.
5. **Then resume the measured code-splitting work.** With JavaScript blocked, first paint on slow 3G drops from 3.7 s to 2.6 s, so smaller JavaScript will help.
