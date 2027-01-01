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
