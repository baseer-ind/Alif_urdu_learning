# Protecting the beta preview with Cloudflare Access (free)

**Status: steps only. No account settings have been changed.** Do these yourself in the Cloudflare dashboard, or approve them explicitly.

I couldn't open Cloudflare's documentation from my session, so these steps come from how the product works as I know it. Dashboard menu names change; points to confirm are marked **check**.

## What it does
Before the preview loads, visitors see a Cloudflare sign-in page. They enter their email address, receive a one-time code, and only addresses on your list get in.
- **Cost:** Cloudflare Zero Trust **Free** covers up to 50 users. That's enough for the India beta. **Check:** when you activate the Free plan, Cloudflare may ask for a payment method; the Free plan itself isn't charged.
- **Your own testing:** add your email to the list and the preview keeps working for you as now.

## Steps
1. **Turn on Zero Trust:** Cloudflare dashboard → **Zero Trust**. Choose a team name, for example `alif-beta`, which becomes `alif-beta.cloudflareaccess.com`, and the **Free** plan.
2. **Login method:** Zero Trust → Settings → Authentication → Login methods. Make sure **One-time PIN** is enabled (it is the default). Don't add social logins.
3. **Put Access in front of the preview Worker:**
   - Workers & Pages → `alif-preview-pr-20` → **Settings** → **Domains & Routes**.
   - On the `workers.dev` row, choose **Enable Cloudflare Access**. **Check:** the exact label.
   - This creates an Access application for `alif-preview-pr-20.ataulnadeem.workers.dev`.
4. **Who gets in:**
   - Zero Trust → Access → **Applications** → the new application → **Policies** → edit the default policy.
   - Action: **Allow**. Include: **Emails**, then list each tester's email and yours.
   - For many testers, use **Access groups** → a group "Alif beta testers", and reference it from the policy.
5. **Session length:** in the application settings, set **Session duration** to **1 week**. Shorter means children are asked to sign in again often; longer means less control.
6. **Test it:**
   - In a private window, the preview should show the Cloudflare sign-in page.
   - An address on the list gets in.
   - An address not on the list is refused.
   - Then open `/`, `/day/1` and `/profile` while signed in.

## Side effects to know
- **Offline use still works.** Pages already cached open without a network. When the session expires online, the next visit asks for the code again.
- **Installed app (home screen):**
  - Android: the first launch may open the sign-in page inside the app window, which works.
  - **iPhone:** home-screen apps keep separate cookies from Safari, so testers sign in once more inside the installed app.
  - Add both to the device checklist runs.
- **The tester access code for cloud speech stays as it is.** Access decides who can open the app. The code and daily limits still protect the paid speech routes.
- **My automated checks** of the preview stop working behind Access. They'd need an Access **service token** (Access → Service Auth → Service Tokens). Its secret must never be put in chat or in the repository. If you want those checks to continue, ask, and I'll request it through the secure credential form.
- **Other previews:** each Worker is protected separately. A future PR preview (for example `alif-preview-pr-21`) isn't covered until you repeat step 3.

## Undo
Workers & Pages → `alif-preview-pr-20` → Settings → Domains & Routes → `workers.dev` → **Disable Cloudflare Access**. You can also delete the application under Zero Trust → Access → Applications. The preview is reachable by link again straight away.
