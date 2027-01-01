# Razorpay sandbox setup: exact steps for the owner

Setting up the sandbox switches on **test payments only**, and only for the email addresses listed in `ADMIN_EMAILS`.
- Learners never see checkout in test mode.
- Real money cannot move: the app refuses to open checkout unless the key starts with `rzp_test_`.

Real payments stay off until all of these are done:
- commercial content rights are confirmed in writing;
- payment compliance is checked;
- this sandbox run has passed.

You need:
- a Razorpay account with **Subscriptions** enabled (Razorpay may ask you to activate the product);
- admin access to the GitHub repository `baseer-ind/Alif_urdu_learning`.

Never paste any key or secret into a chat, an email or an issue.

## Step 1. Razorpay test API keys
1. Sign in at dashboard.razorpay.com.
2. Switch the **Test Mode** toggle at the top of the dashboard on.
3. Go to **Account & Settings → API Keys → Generate Test Key**.
4. Razorpay shows a **Key Id** (it starts with `rzp_test_`) and a **Key Secret**. Keep the page open for step 3. The secret is shown only once.

## Step 2. Razorpay test webhook
Still in Test Mode, go to **Account & Settings → Webhooks → + Add New Webhook** and fill in:

| Field | Value |
|---|---|
| Webhook URL | `https://alif.arusa.app/api/billing/webhook` |
| Secret | A long random string that you make up, for example from a password manager (at least 32 characters). You will enter the same string in step 3. |
| Alert Email | Your own email |
| Active Events | Tick: `subscription.activated`, `subscription.charged`, `subscription.pending`, `subscription.halted`, `subscription.cancelled`, `subscription.completed`, `payment.captured`, `payment.failed`, `refund.processed` |

Then press **Create Webhook**.

## Step 3. GitHub repository secrets
Go to GitHub → `baseer-ind/Alif_urdu_learning` → **Settings → Secrets and variables → Actions → New repository secret**. Add one secret per row. **Name** must be typed exactly as shown.

| Name | Secret |
|---|---|
| `BILLING_MODE` | `test` |
| `RAZORPAY_KEY_ID` | the Key Id from step 1 (`rzp_test_…`) |
| `RAZORPAY_KEY_SECRET` | the Key Secret from step 1 |
| `RAZORPAY_WEBHOOK_SECRET` | the same Secret you typed in step 2 |
| `ADMIN_EMAILS` | the email you will sign in to Alif with. Separate several addresses with commas. |

The deploy copies these to the Worker only when they exist. It never prints them.

## Step 4. Deploy
Go to GitHub → **Actions → Deploy to Cloudflare** and open the latest run on `main`. Choose **Re-run all jobs**. Wait for it to finish with a green tick.

## Step 5. Test the full lifecycle
Sign in at https://alif.arusa.app/account with the `ADMIN_EMAILS` address. Then work through these checks:

| # | Do this | You should see |
|---|---|---|
| 1 | Open `/premium`, choose **monthly**, and pay with UPI ID `success@razorpay` or a Razorpay test card | "Welcome to Alif Plus". `/plus` tools unlock. A payment with a receipt link appears on `/account`. |
| 2 | Open `/premium` in two tabs and start checkout in both | Only **one** subscription in Razorpay → Subscriptions |
| 3 | In Razorpay, open the subscription and use its test options to charge the next cycle, if offered | A second payment on `/account`. The renewal date moves forward. |
| 4 | Pay a new checkout with UPI ID `failure@razorpay` | No Plus. Nothing is charged. |
| 5 | On `/account`, press **Cancel renewal** | "Ends on …". Plus is kept until then. |
| 6 | In Razorpay → Payments, refund the payment in full | Plus is removed. `/admin` shows the refund. |
| 7 | In Razorpay → Webhooks, open the webhook and resend an earlier event | Nothing changes. Duplicate events are ignored. |
| 8 | On `/admin`, press **Check all subscriptions with Razorpay** | No failures |

Note the date and result of each row in `docs/product/commercial-plan.md` §9. Alternatively, tell the engineering session which rows passed; never send keys.

## Already verified without Razorpay (stand-in server)
All of this was checked locally against a stand-in for the Razorpay API, on 2027-01-01:
- activation;
- renewal;
- duplicate webhook delivery;
- a failed renewal attempt while paid time remains (Plus kept);
- retries exhausted, or halted (Plus removed);
- late, older events ignored;
- cancellation (kept until the period ends, then removed);
- full refund (removed at once);
- duplicate checkouts;
- test and live isolation;
- the admin reconcile.

That proves the app's own logic. It does **not** prove that Razorpay sends what the stand-in assumes. Step 5 proves that.

## Going live later
Going live needs all of the following, in this order:
1. Written content-rights confirmation and a compliance check.
2. Step 5 passed.
3. The owner replaces the three Razorpay secrets with **live** keys and a live webhook secret.
4. The owner sets `BILLING_MODE` to `live`.

The app refuses to run live mode with a `rzp_test_` key.
