# Alif launch readiness

State on 2027-01-01, after PR 37. Alif is public at https://alif.arusa.app as a **free** product. Paid Alif Plus is **not** launched.

**How to read this document:**
- **Tested** means automated and scripted browser checks in Chromium, with emulated phones and tablets.
- **Device-verified** means checked on a real phone. So far that is only Read along, checked by the owner.

## 1. Completed and deployed (free product)
| Area | Evidence |
|---|---|
| Website at `/` in six languages, picker, right-to-left, hreflang, sitemap | 24 journey checks and 30 language checks pass live; axe clean |
| Sample lesson `/try`, no sign-up, nothing saved | Journey checks live |
| Learning app at `/learn`: 62 lessons, stories, revision, writing, certificates | 20 onboarding scenarios live; 386 unit tests; QA walkthrough (see §3) |
| Installed app opens in learning (`start_url` `/learn`) | Emulated standalone; manifest valid; service worker precaches 95 files |
| Offline: opened pages and downloaded sections; offline page for the rest | QA agent, emulated offline |
| Interrupted lesson resumes at the same question | QA agent, reload and leave-and-return |
| Adult accounts (email code, Google), sync, sign-out, deletion, revocation | 25 account checks locally; QA agent, three emulated devices |
| Read along follows the reader and marks misheard words | **Owner's phone**; 10 browser checks |
| Slow connection: loading bar instead of ignored taps | Measured at 400 kbps |
| Privacy and Terms pages, reachable without onboarding | Legal-page checks live |
| No customer-facing "beta" wording | Checked on all main pages; the beta wording is left only in the internal review build |
| Cloudflare Web Analytics kept on | Unchanged |

## 2. Pending: needs the owner (decisions, credentials, devices)
| Item | Who | Why it can't be done here |
|---|---|---|
| Real Google sign-in, real email delivery, two-device sync, account deletion | Owner | Needs your own accounts and devices |
| Physical-device pass on Android and iPhone: install to home screen, reopen, offline, read-aloud exercise, landscape | Owner | No physical devices here |
| Native-speaker review of the Hindi, Arabic, Bengali, Spanish and Urdu text | Owner arranges reviewers | `docs/translation-review.md` lists what to check |
| Urdu lesson screens write letter names in Latin script, e.g. "نیا حرف: Alif" | Native reviewer decides | The curriculum and its wording are frozen |
| Website redesign proposal | Owner approval | Waiting on the design artifact review |

## 3. Known limitations (true today, not hidden)
- **Read-aloud exercise:** if the device lacks Urdu voice typing, the error message mentions Android settings, even on desktop. This needs a device check before the wording changes.
- **Stories:** reaching the last page with Listen and the arrows gives no completion screen. Read along and tapping the words do complete the page.
- **Phones:** the website's section links are hidden (there is no menu); sections are reached by scrolling.
- **Small screens and offline:**
  - At 320 px, a lesson's example word starts under the sticky bar.
  - Offline, Latin text falls back to the system font.
- **Certificates:** printed right after unlocking, they carry the confetti.
- **Speech recognition:** depends on the browser. Firefox and some iPhones have no Urdu recognition, so Read along falls back to the loudness mode, and the read-aloud exercise may not work there.
- **No claims made:**
  - educational effectiveness;
  - legal compliance;
  - compatibility with any particular device.

## 4. Paid Alif Plus: blocked until all of these are done
| Requirement | State |
|---|---|
| Written confirmation from the licensor that commercial use is allowed | **Blocked**: owner and licensor |
| Payment compliance check (Razorpay KYC, invoices, tax) | **Blocked**: owner |
| Children's privacy review (accounts are adults-only today) | **Blocked**: owner or legal |
| Real Razorpay sandbox run | **Pending**: owner follows `docs/RAZORPAY_SANDBOX_SETUP.md`, then step 5 |
| Subscription logic: activation, renewal, failed renewal, halted, cancel, period end, refund, duplicates, test/live isolation | **Tested** against a stand-in API (32 checks) |
| Server-side premium check and `/api/plus` | **Deployed**; signed-out 401 checked live |
| Real operating costs known | **Pending**: Razorpay fees are published; the rest is measured only after the sandbox run |
| Public mention of Plus or its prices | **Not allowed** until the owner approves; nothing is advertised |
| Original stories for Plus | **Not built**; removed from the Plus pages |

Real payments stay switched off: checkout opens only for admins with `rzp_test_` keys.

## 5. Where status is tracked
- `docs/FEATURE_STATUS.md`: each feature's stage (ARUSA standards §7).
- `docs/RAZORPAY_SANDBOX_SETUP.md`: the owner's payment setup steps.
- `docs/translation-review.md`: what native speakers should check.
