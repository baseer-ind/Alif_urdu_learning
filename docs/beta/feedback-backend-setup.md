# In-app feedback: connecting the response spreadsheet

The app's feedback screen (`/feedback`, beta builds only, linked from Profile → More) sends answers to
Alif's server, which checks them and forwards them to an Apps Script web app. The script writes them to the
existing **Alif Beta Feedback (Responses)** spreadsheet. The Google Form stays closed as a backup.

```
phone ──► /api/public/feedback (Worker: validation, consent, daily limit) ──► Apps Script doPost (secret, invite check, lock + duplicate check) ──► spreadsheet
```

Nothing here costs money: Apps Script and Sheets are free within Google's quotas, and the daily limit
(300 submissions, 1,000 code checks, shared D1 counter) keeps use far below them.

## 1. Add the receiving script (about 5 minutes)

1. Open https://script.google.com and open the project you used for `alif-feedback-form.gs`.
2. Click **+** next to *Files* → **Script**. Name it `alif-feedback-backend`.
3. Replace its contents with `docs/beta/alif-feedback-backend.gs` from this branch. Save (Ctrl/Cmd + S).
4. In the function list at the top, choose **setupAppFeedback** and click **Run**. Approve the permission
   prompt (it needs access to your spreadsheets). The log prints the spreadsheet address.
   Your spreadsheet now has three new tabs: **App responses**, **Pronunciation notes** and **Invites**.
   It also creates two random values in **Project Settings → Script Properties**: `FEEDBACK_SECRET` (shared with
   Alif's server) and `INVITE_PEPPER` (used to hash invitation codes; never share it, never change it, or every code stops working).
5. Choose **showFeedbackSecret** → **Run**. Copy the long value from the log. You need it in step 3.
   The value stays in that run's log, which only you can see.

## 2. Deploy it as a web app

1. **Deploy** (top right) → **New deployment** → gear icon → **Web app**.
2. Description: `Alif feedback`. **Execute as: Me**. **Who has access: Anyone**.
   ("Anyone" is required because Alif's server has no Google sign-in. Every request without the secret is refused.)
3. **Deploy**, then copy the **Web app URL**. It looks like `https://script.google.com/macros/s/…/exec`.

If you later change the script, use **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy**,
so the URL stays the same.

## 3. Give the two values to the preview (GitHub secrets)

Repository **Settings → Secrets and variables → Actions → New repository secret**, twice:

| Name | Value |
|---|---|
| `PREVIEW_FEEDBACK_URL` | the Web app URL from step 2 |
| `PREVIEW_FEEDBACK_SECRET` | the value from step 1.5 |

The preview workflow installs them as Worker secrets on the next preview deploy. They never appear in code,
logs or the browser. Production is not touched: its workflow does not read these secrets, so its feedback
route stays off (503).

## 4. Make invitation codes

**What a code is, and is not.** A code only *authorises* sending feedback as certain respondent types. It is not
age verification and it is not parental consent. Consent is the signed form you collect and keep outside the app;
you issue a family code only after that form is on file. The app cannot check anyone's age.

The sheet never stores a code. It stores a random reference (`INV-…`), an HMAC hash of the code, the type,
**Active** and **Expires**. Each response records the reference, not the code. Each code has a type, and the
script accepts only these respondent types for it:

| Code type | May answer as | Issue it when |
|---|---|---|
| `family` | child, teen, parent | the parent or guardian's **signed consent form is on file** |
| `adult` | adult learner | an invited adult tester has agreed to the tester terms |
| `educator` | teacher, adult learner | an invited teacher has agreed |

1. In the script editor, open `alif-feedback-backend`, find `makeInviteCodes`, set `TYPE`, `COUNT` and `DAYS`
   (validity, default 60), save, **Run**.
2. The codes appear **once**, in that run's log, each next to its reference. Send one code to each household or
   person, and write its **reference** (not the code) in your own consent records. If a code is lost, revoke it and issue a new one.
3. **Revoke:** set the code's **Active** cell to `FALSE`. **Expire:** codes stop working after **Expires**; edit
   the date to shorten or extend. Answers already received stay; to delete them after a withdrawal, filter
   **App responses** by **Invite ref**, note the submission IDs, and delete those rows there and in **Pronunciation notes**.
4. Column G (Note) may hold your consent-form number, never a name.

## 4b. Day to day: your private invite page (no script editor needed)

1. After updating the script, redeploy it so the page exists: **Deploy → Manage deployments → pencil → Version:
   New version → Deploy**. The URL stays the same.
2. Run **showAdminLink** once. The log prints `Invite page (keep private): https://script.google.com/…/exec?admin=…`.
   Bookmark it on your phone and computer. Anyone with this address can create invites, so don't share it.
   To change it, delete `ADMIN_KEY` in **Project Settings → Script Properties** and run **showAdminLink** again.
3. Open the page any time: choose **Type**, **How many links**, **Valid for days**, an optional note (consent-form
   number, never a name) and tap **Create links**. Each link has **Copy** and **WhatsApp** buttons.
4. A link looks like `https://alif-preview-pr-20.ataulnadeem.workers.dev/feedback?invite=ALIF-…`. Opening it fills
   the code into the feedback screen and removes it from the address bar. Links are shown once; the sheet keeps only the hash.
5. Revoke or expire links exactly as in section 4 (Active = FALSE, or the Expires date).

If the app moves to another address (for example production later), set Script Property `APP_URL` to it.

## 5. Synthetic test invitations, then the end-to-end tests

For testing, do not use real families or create consent records. Run **makeTestInvites**: it creates one
**adult** and one **family** code marked **Test invite = TRUE**, valid for 3 days. Send me the two codes from the
log (they only allow test submissions and expire on their own). Every response made with them is marked
**Test invite = TRUE** in **App responses**.

I then redeploy the preview only and test real submissions, a rejected consent, a wrong code type, a duplicate,
invalid requests and a network failure, and read the spreadsheet back to check every column. Afterwards, run
**deleteTestData**: it removes the test responses, their pronunciation notes and the test invites.

## What lands in the spreadsheet

- **App responses**: one row per submission. Columns: received time, submission ID, respondent type, invite
  type, invite ref, test invite, language, then one column per question in a fixed order. Filters are on the header row:
  filter by *Respondent type* to analyse children, teens, adults, parents and teachers separately.
- **Pronunciation notes**: one row per reported word, with the day, lesson or story where it was heard,
  linked to the response by submission ID.
- **Invites**: reference, code hash, type, active, expiry, test flag, note. No codes.
- The Google Form's own tab is unchanged.

Scales are stored as numbers: 1 to 5 for teens, adults, parents and teachers; children use three faces stored
as 1, 3 and 5 so they sit on the same scale. Recommendation is 0 to 10.

## Safety properties

- The script checks the secret first, before it opens the spreadsheet (constant-time comparison). The secret
  is stored only in Script Properties and as a Worker secret.
- Invitation codes are stored only as HMAC-SHA-256 hashes; revoked or expired codes are refused.
- Server-side validation: known questions only, allowed values only, text capped at 500 characters, word
  notes at 60, at most 10 words, request body at 32 KB. Text that would start a spreadsheet formula is stored as plain text.
- Consent: the consent answer must be "yes", and the invite code type must allow the respondent type,
  checked again by the script at submission time.
- Duplicates: each response carries a random ID; the script checks and writes under a script-wide lock,
  so retries and simultaneous copies produce one row.
- Partial writes: pronunciation notes are written first, the response row last. The response row is the only
  proof of receipt. If any write fails, the script answers "not saved" and the app keeps the answers for a retry.
  The retry does not write the notes twice. Tested in `src/test/feedback-script.test.ts`.
- Failures: the app shows "received" only after the script confirms the row; otherwise the answers stay on
  the device with a *Try again* button.
