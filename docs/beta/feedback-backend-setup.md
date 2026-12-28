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

Codes are how consent is enforced. Each code has a type, and the script accepts only these respondent types for it:

| Code type | May answer as | Issue it when |
|---|---|---|
| `family` | child, teen, parent | the parent or guardian's **signed consent form is on file** |
| `adult` | adult learner | an invited adult tester has agreed to the tester terms |
| `educator` | teacher, adult learner | an invited teacher has agreed |

1. In the script editor, open `alif-feedback-backend`, find `makeInviteCodes`, set `TYPE` and `COUNT`, save, **Run**.
2. The codes appear in the log and in the **Invites** tab. Send one code to each household or person.
   Put a note in column D if useful, but **no names** (for example, your consent-form number).
3. To revoke a code, set its **Active** cell to `FALSE`. Answers already received stay; to delete them after a
   withdrawal, filter **App responses** and **Pronunciation notes** by the code / submission ID and delete the rows.

## 5. Tell me, and I run the end-to-end tests

After steps 1 to 4, tell me and give me one **adult** test code and one **family** test code (codes are not
secrets in the way the script secret is; they only let someone submit feedback, and you can revoke them after
testing). I redeploy the preview, submit real responses, test a rejected consent, a wrong code type, a duplicate,
invalid requests and a network failure, and read the spreadsheet back to check every column.

## What lands in the spreadsheet

- **App responses**: one row per submission. Columns: received time, submission ID, respondent type, invite
  type, invite code, language, then one column per question in a fixed order. Filters are on the header row:
  filter by *Respondent type* to analyse children, teens, adults, parents and teachers separately.
- **Pronunciation notes**: one row per reported word, with the day, lesson or story where it was heard,
  linked to the response by submission ID.
- **Invites**: your codes.
- The Google Form's own tab is unchanged.

Scales are stored as numbers: 1 to 5 for teens, adults, parents and teachers; children use three faces stored
as 1, 3 and 5 so they sit on the same scale. Recommendation is 0 to 10.

## Safety properties

- Secret checked by the script on every request (constant-time comparison); stored in Script Properties and
  as a Worker secret only.
- Server-side validation: known questions only, allowed values only, text capped at 500 characters, word
  notes at 60, at most 10 words, request body at 32 KB. Text that would start a spreadsheet formula is stored as plain text.
- Consent: the consent answer must be "yes", and the invite code type must allow the respondent type,
  checked again by the script at submission time.
- Duplicates: each response carries a random ID; the script checks and writes under a script-wide lock,
  so retries and simultaneous copies produce one row.
- Failures: the app shows "received" only after the script confirms the row; otherwise the answers stay on
  the device with a *Try again* button.
