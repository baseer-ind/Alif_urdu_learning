# Monetization: future integration points

**Status: documentation only. Nothing here is built.**
- Pricing, payment gateways, subscriptions and new infrastructure are **not approved** for implementation.
- No paid launch until four things are settled:
  - commercial content permissions (current permission from Nazarat Nashr-o-Isha'at covers educational use; do not assume it covers commercial use);
  - children's privacy obligations (DPDP verifiable parental consent; COPPA);
  - payment compliance (RBI e-mandate rules, India's dark-patterns guidelines);
  - measured operating costs.

## Principles this must keep

- The core curriculum is free: all 62 lessons, narration, stories, writing, review and the browser's own read-aloud check.
- Anonymous learning keeps working with no account, as it does today.
- Paid cloud speech checking is not the main reason to subscribe. Plus and Family add educational value:
  - new original Alif story collections;
  - advanced modules;
  - printables;
  - offline audio packs;
  - progress insights;
  - more voices.
- Children never see upgrade prompts. Plans and payment sit behind the grown-up gate, on adult screens only.
- Entitlements are enforced on the server. The client only hides or shows things for convenience.

## Concepts

| Concept | Meaning | Notes |
|---|---|---|
| Plan | `free`, `plus` or `family` | Billed monthly or annually |
| Entitlement | A feature key a learner may use now | Derived from plan, one-off unlocks and institutional licences |
| Feature key | A string such as `stories.collection.<id>`, `module.<id>`, `audio.offline-pack`, `insights`, `profiles.multiple`, `stt.cloud` | One key for each gated thing; nothing gated by plan name |
| Allowance | A metered amount for a period, such as `stt.cloud` checks per month | Free tier keeps a small allowance on devices without a recognizer |
| Credit | A purchased top-up for a metered feature | Used after the monthly allowance |
| Unlock | A one-off purchase of one collection or module | Becomes an entitlement with no expiry |
| Institutional licence | A school or organisation seat pool | Grants entitlements to member accounts |

## Where each piece would connect in the current code

| Future piece | Integration point today | What changes then |
|---|---|---|
| Entitlement lookup | None. Everything is free and local. | A `GET /api/entitlements` Worker route returns feature keys for a signed-in user. Anonymous users get the free set, computed locally. |
| Premium story collections | `src/lib/stories.ts` (story data); `src/routes/stories.tsx` (library) | Add an optional `collection` id to a story. The library shows locked collections to adults only. Story text is served from the server once it is paid content, not bundled. |
| Advanced modules | `src/lib/plan.ts` (90-day plan) | New modules sit after the core plan and never replace core days. |
| Cloud speech allowance | `src/lib/urdu-stt-client.ts` (upload); `src/lib/urdu-stt.server.ts` (endpoint) | The server calls an atomic `consume_allowance(user, 'stt.cloud', 1)` before calling Google. If it is refused, the server returns 429; the client already falls back to "record and compare" on 429. |
| Offline audio packs | `vite-plugin-pwa` runtime caching (see the narration study) | A pack is a list of static audio URLs the service worker caches on request. |
| Progress sync | `src/lib/progress.tsx` (device-local) | Optional sign-in syncs with a union merge, so a device never loses local progress. Anonymous mode stays. |
| Billing webhooks | None | Worker routes under `/api/billing/*` verify gateway signatures and write `payment_events` and `subscriptions`. Entitlements come from those tables. |
| Plans and checkout UI | Claude Design boards `fm-PlansScreen`, `fm-Checkout`, `fm-Manage`, `fm-Allowance` | Built only after approval. Renewal is opt-in, cancelling is as easy as keeping, and prices include tax. |

## Deliberately not built now

Accounts, a database schema, payment SDKs, webhook handlers, feature-flag services and paywall components. Each depends on decisions that are not yet approved. Building them now would add code to test and secure with no user benefit.
