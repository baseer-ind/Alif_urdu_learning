# Alif commercial plan: audit, gateway research, freemium model and pricing

**Status:** infrastructure built and tested locally. Payments are off in production until the owner approves the features and prices below, and adds Razorpay keys.

## 1. Audit of what exists
| Area | State |
|---|---|
| **Guest learning** | The whole 62-lesson course, stories, review, writing and offline downloads. Progress stays on the device. |
| **Accounts** | Email code and Google sign-in; adults only; sync that merges devices; export, sign out everywhere and delete. Concurrency-tested (`accounts.md`). |
| **Account dashboard** | Learning summary (lessons, streak, XP, days studied), plan and payments with receipts, and data controls. |
| **Entitlements** | `src/lib/plans.ts` has three tiers: free, registered and premium. Code checks feature keys, never plan names. The server decides the tier from verified payment records only. |
| **Billing** | Razorpay subscriptions, monthly and yearly (`src/lib/billing.server.ts`). It covers checkout signature verification, signed webhooks with idempotency and out-of-order protection, renewals, retries (`pending`), failed renewals (`halted`), cancelling at the end of the period, refunds and receipts (Razorpay invoices). |
| **Admin** | `/admin` is open only to `ADMIN_EMAILS`. It shows counts only: registered users, active learners, subscriptions, monthly recurring revenue, net revenue, refunds and average lessons. Guests are measured in Cloudflare Web Analytics. |
| **Guardian safeguards** | Accounts and payments are for adults only. On child and teen devices there is no upsell, and plans sit behind the grown-up check. Premium prompts appear once, only for signed-in adults after 5 lessons, and can be dismissed for good. |

## 2. Content rights: what we can and cannot charge for
The lessons, book stories and recorded audio come from Nazarat Nashr-o-Isha'at, with permission for **educational use**. Commercial use is not assumed. So:
- **Never paid:** the whole core course (lessons, narration, book stories, review, writing, offline, certificate). A test (`src/test/plans.test.ts`) fails if any of it moves out of the free tier.
- **Premium candidates** are only things the Alif team makes: software features and new original content.
- **Open risk:** the licensor could still regard a paid app that *contains* their free material as commercial use. **Before going live, get written confirmation from Nazarat Nashr-o-Isha'at** that a freemium app, whose paid features never include their material, is acceptable.

## 3. Payment gateway research (January 2027)
| Option | Fee (approx.) | Merchant of record? | Fit |
|---|---|---|---|
| **Razorpay** | About 2% for domestic UPI and cards; international cards about 3% plus GST; recurring-card add-on reported at about 0.9%; no setup or annual fee | No: we handle GST ourselves | **Best for India.** INR, UPI AutoPay and RBI e-mandate built in. Test mode works before KYC. |
| **Paddle** | 5% + US$0.50 per sale; monthly payouts, US$100 minimum | Yes: handles VAT and GST worldwide | Good later for international buyers. At ₹149 a month, the 50¢ fixed fee alone is about 28% of the price. |
| **Dodo Payments** | About 4% + 40¢, plus surcharges; published and contract rates reportedly differ | Yes | Reports of INR payout changes and frozen balances; not recommended yet. |

**Recommendation:** Razorpay for India first, which is built here. Add Paddle for international customers once there is demand, because it removes the burden of registering for foreign VAT. The billing tables and entitlement code are gateway-neutral.

Sources:
- [Razorpay international costs](https://razorpay.com/blog/international-payment-costs-compared/)
- [Razorpay charges (third-party summary)](https://scalesaathi.in/guides/razorpay-charges/)
- [Dodo Payments for Indian sellers](https://www.worklancio.in/blog/dodo-payments-india-fees-gst-payouts)
- [Merchant-of-record fees compared](https://tiun.io/blog/merchant-of-record-fees-2026)
- [Paddle fees and payouts](https://founderpayouts.com/provider/paddle/)

Confirm all rates on each provider's own pricing page before signing.

## 4. Proposed freemium model (FOR APPROVAL)
| Tier | Who | What |
|---|---|---|
| **Free** (no account) | Everyone, any age | The complete course, as today |
| **Registered** (free account, adults) | Adults, and parents keeping a child's progress | Everything above, plus cloud sync, the account dashboard and data export |
| **Alif Plus** | Adults | Everything above, plus the four original features below |

The four Plus features (each still has to be built after approval):
1. **Progress insights:** which letters and words are weak, trends week by week, and a printable progress report for parents and teachers. Built from our mastery engine.
2. **Custom worksheets:** printable tracing and reading sheets from any letters and words the learner chooses. The alphabet is public domain; word lists come only from original or cleared sources.
3. **Original Alif stories:** a new collection written and illustrated by the Alif team (commissioning costs need a budget).
4. **Family:** up to 4 learners under one adult account. **Blocked** on the legal and privacy review for children's profiles (DPDP verifiable parental consent).

**Proposed prices (tax included):**
- **₹149 a month**, or **₹999 a year** (44% less than paying monthly).
- International pricing later, with Paddle, at about US$3.99 a month or US$29.99 a year.

**Reasoning:** the price sits below Indian consumer learning apps (about ₹199 to ₹499 a month), because the free tier already gives the whole course. Plus has to earn its price with tools, not by locking content.

**Honest assessment:** today Plus has no features built, so charging now would sell promises. Recommended order: approval, then build insights and worksheets (cheapest, fully original), then sandbox payments end to end, then soft launch, then original stories.

## 5. Compliance before real payments
- **Content:** written confirmation from the licensor (section 2).
- **Business and tax:** KYC on a registered business for Razorpay live mode. GST registration is needed once turnover passes the threshold, or for interstate supply depending on structure; ask an accountant. Prices are shown including tax.
- **RBI e-mandate:** Razorpay sends the pre-debit notice 24 hours before each renewal and handles authentication. Our copy promises a reminder before each renewal.
- **Consumer protection (Dark Patterns Guidelines 2023):**
  - cancelling is one button on the account page;
  - no pre-ticked boxes, no fake urgency, no guilt-trip copy;
  - the upsell can be dismissed for good.
- **Refund policy:** must be written into the Terms before going live. Proposal: a full refund on request within 7 days of the first payment; after that, cancel any time and keep access to the end of the period. Refunds are issued from the Razorpay dashboard; the webhook records them.
- **Children:** no payments by or upsell to children (already enforced). Family profiles wait for the privacy review.
- **Translations:** the Plus and billing screens are in English only while billing is in admin-only test mode. Translate them into the six languages before live.

## 6. How to test payments in sandbox (owner steps)
1. Create a Razorpay account. Test mode is available straight away.
2. In test mode, go to Settings → API Keys → Generate Test Key.
3. Add these GitHub secrets: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `ADMIN_EMAILS` (your email) and `BILLING_MODE` = `test`.
4. In Razorpay, go to Settings → Webhooks → Add: URL `https://alif.arusa.app/api/billing/webhook`, with a secret you make up. Select the events `subscription.*`, `payment.captured` and `refund.processed`. Save the same secret as the GitHub secret `RAZORPAY_WEBHOOK_SECRET`.
5. Re-run the deploy. Only your admin account sees Alif Plus; use test card `4111 1111 1111 1111` or UPI `success@razorpay`.

## 7. Tested locally (fake test keys, webhooks signed exactly as Razorpay signs them)
- **Access:** ordinary learners cannot see or start checkout in test mode; unknown plans are refused; an unreachable gateway grants nothing.
- **Checkout:** a forged checkout signature is refused; another account cannot claim a payment; a valid signature grants Plus.
- **Webhooks:** a bad signature is refused; duplicate events are processed once; a stale event cannot overwrite newer state.
- **Lifecycle:**
  - renewal date and payment are recorded;
  - refunds are recorded;
  - after cancelling, Plus lasts until the paid period ends;
  - a failed renewal removes Plus.
- **Privacy and permissions:** receipts and payments stay private to their account; the admin page is refused to learners and shows no emails.
- **Deletion:** deleting an account with an active subscription that cannot be cancelled keeps the account and tells the learner.
- **Browser:** the dashboard, plan and payments, admin page, grown-up gate and no child upsell were all checked.

**Not tested:** the real Razorpay checkout and the real API calls (api.razorpay.com is not reachable from this build machine). Section 6 covers them.

## 8. Status after the owner's provisional approval (January 2027)

Provisionally approved: **₹149/month and ₹999/year**, subject to product validation and content-rights clearance. Real payments are **not** approved yet.

**Built:** every tool runs on the learner's own device data and uses only the alphabet (letter shapes and names) and the learner's own words and answers. None of them uses lesson words, book stories or recorded audio.

| Priority feature | State | Source material |
|---|---|---|
| 1. Adaptive extra practice | Built: `/plus?tool=practice`. Letters are weighted by mastery, and distractors come from look-alike letter groups. | The alphabet only |
| 2. Detailed mastery insights | Built: level, first-try accuracy and due status for every letter, plus what to practise next. | The learner's own records |
| 3. Custom printable worksheets | Built: from the learner's own typed Urdu words (Urdu script only) or their weakest letters. | The learner's input |
| 4. Weekly progress report | Built: in-app and printable. Active days, answers, accuracy, strongest letters and letters that need work. | The learner's own records |
| 5. Original interactive stories | **Not built.** Shown as "coming soon". Needs stories written for Alif and reviewed by a native speaker, then served from the server with a server-side premium check. | Must be commissioned |
| 6. Advanced skill assessment | Built: 20 letters with no hints, covering all 14 look-alike groups, with a score per group. | The alphabet only |
| Family profiles | Deliberately not built: waits for the privacy review. | — |

**Billing hardening (PR 31, deployed with billing off):**
- one checkout reservation per account;
- a paid duplicate subscription is cancelled and refunded automatically;
- webhooks are recorded only after they have been processed;
- state is re-read from Razorpay (after checkout, when a renewal is overdue, and from an admin button);
- test and live records are kept separate;
- premium requires a captured, unrefunded payment.

**Translations:** the premium page, the plan card, the Plus tools and the dashboard prompt are in all six languages.

**Shortcut in the premium check:**
- The tools are gated in the browser, because they only reorganise the learner's own local data and nothing on the server can be taken from them.
- Anything served from the server, such as original stories, must check the tier on the server.

**Still required before real payments (the owner's part, unless noted):**
1. A test against the real Razorpay sandbox: test keys and webhook secret as GitHub secrets, and the webhook URL set in Razorpay. This session cannot reach the Razorpay API.
2. Legal review of the Terms (refund policy, legal entity, governing law), payment compliance (GST, invoices, RBI e-mandate reminders via Razorpay) and content-rights confirmation from the licensor.
3. A real test of sign-in, sync and deletion on the owner's own devices.
4. Original stories commissioned and reviewed, or feature 5 removed from the offer.
5. Switch `BILLING_MODE` to `live` only after items 1–4 are done.

## 9. Server-side premium enforcement and sandbox runbook (January 2027)

**Enforcement:**
- **One server check for paid content.** `premiumUser(request)` in `billing.server.ts` decides from the signed-in account's Razorpay-confirmed payment records, never from the browser.
- **Where paid content lives:** in the `plus_content` database table, not in the code. The repository is public, so anything committed would be readable by everyone.
- **What `/api/plus` serves:** only items that are published *and* have a native-speaker reviewer recorded.
- **Who gets it:**
  - signed out: 401;
  - registered but not paying: 403;
  - paying member: 200, never cached;
  - after a full refund, or with a subscription from the other mode (test vs live): 403 at once.
- **Tested:** 9 checks pass against a local copy of the site (`plusapi.mjs` in the session scratchpad).
- **Still browser-gated, by design:** the current Plus tools only rearrange the learner's own data on their device, so there is nothing on the server to protect.
- **To publish an original story:** insert it with `published = 1` and `reviewed_by` set, using `wrangler d1 execute alif-accounts --remote`.

**Sandbox lifecycle runbook:** the owner runs this once the test keys are set. Real payments stay off.
1. Set these GitHub secrets: `BILLING_MODE=test`, `RAZORPAY_KEY_ID` (a `rzp_test_` key), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `ADMIN_EMAILS` (your email). Then re-run the deploy.
2. In the Razorpay test dashboard, add the webhook `https://alif.arusa.app/api/billing/webhook` with these events: subscription.activated, subscription.charged, subscription.pending, subscription.halted, subscription.cancelled, subscription.completed, payment.captured, payment.failed, refund.processed.
3. Signed in as the admin, open `/premium`, choose monthly and pay with a Razorpay test card or UPI `success@razorpay`. Expected: "Welcome to Alif Plus", the `/plus` tools unlock, and a payment with a receipt appears on `/account`.
4. Tap checkout twice in two tabs. Expected: only one subscription in the Razorpay dashboard.
5. Cancel on `/account`. Expected: "Ends on …", with Plus kept until then.
6. Refund the payment in the Razorpay dashboard. Expected: Plus removed, and the admin page shows the refund.
7. Resend a webhook from the dashboard. Expected: nothing changes, because duplicate events are ignored.
8. On `/admin`, press "Check all subscriptions with Razorpay". Expected: no failures.
9. Record the results in this file before anyone asks for live keys.
