/**
 * Alif in-app feedback: receiving end. Add this as a SECOND file in the same Apps Script project as
 * alif-feedback-form.gs. It writes the app's answers into the existing "Alif Beta Feedback (Responses)"
 * spreadsheet, in new tabs, and leaves the Google Form (closed) and its own tab untouched.
 *
 * Only Alif's server calls this web app. Every request must carry the shared secret kept in Script
 * Properties (FEEDBACK_SECRET). Apps Script cannot read request headers, so it travels in the body.
 * Steps: docs/beta/feedback-backend-setup.md.
 */
const APP_TAB = 'App responses';
const WORDS_TAB = 'Pronunciation notes';
const INVITES_TAB = 'Invites';
// Which respondent types each invitation type may answer as. A family code is issued only after the
// signed parental consent form is on file, so choosing "child" with an adult or teacher code is refused.
const ALLOWED = {family: ['child', 'teen', 'parent'], adult: ['adult'], educator: ['educator', 'adult']};
// Fixed column order: one column per question, so the tab filters and sorts cleanly.
const QUESTIONS = ['round', 'days', 'before', 'clear', 'stuck', 'tap', 'learned', 'harder', 'best', 'least', 'content', 'contentNote',
  'back', 'audio', 'words', 'silent', 'silentWhere', 'cloud', 'broke', 'brokeWhat', 'brokeNote', 'change', 'nps'];
const HEAD = ['Received (UTC)', 'Submission ID', 'Respondent type', 'Invite type', 'Invite code', 'Language'].concat(QUESTIONS);

/** Run once after adding this file: creates the tabs (rerun-safe) and a secret if there is none. */
function setupAppFeedback() {
  const ss = book_();
  tab_(ss, APP_TAB, HEAD);
  tab_(ss, WORDS_TAB, ['Received (UTC)', 'Submission ID', 'Respondent type', 'Word', 'Where (day, lesson or story)']);
  tab_(ss, INVITES_TAB, ['Code', 'Type (family, adult or educator)', 'Active (TRUE/FALSE)', 'Note (no names)']);
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FEEDBACK_SECRET')) props.setProperty('FEEDBACK_SECRET', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  Logger.log('Tabs ready in: ' + ss.getUrl());
  Logger.log('Next: run showFeedbackSecret once, then deploy this project as a web app (see the setup guide).');
}

/** Prints the shared secret so you can paste it into GitHub. Clear the log afterwards. */
function showFeedbackSecret() { Logger.log(PropertiesService.getScriptProperties().getProperty('FEEDBACK_SECRET') || 'Run setupAppFeedback first.'); }

/** Adds invitation codes. Change TYPE and COUNT, run, then send each code to one invited household or person. */
function makeInviteCodes() {
  const TYPE = 'family'; // family (only after the signed consent form), adult or educator
  const COUNT = 5;
  if (!ALLOWED[TYPE]) throw new Error('TYPE must be family, adult or educator');
  const sheet = book_().getSheetByName(INVITES_TAB);
  for (let i = 0; i < COUNT; i++) {
    const code = 'ALIF-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
    sheet.appendRow([code, TYPE, true, '']);
    Logger.log(TYPE + ': ' + code);
  }
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ok: false, error: 'invalid'}); }
  const secret = PropertiesService.getScriptProperties().getProperty('FEEDBACK_SECRET');
  if (!secret || !same_(String(body.secret || ''), secret)) return out_({ok: false, error: 'auth'});
  const invite = inviteType_(String(body.code || ''));
  if (!invite) return out_({ok: false, error: 'code'});
  if (ALLOWED[invite].indexOf(body.role) < 0) return out_({ok: false, error: 'role'});
  if (body.action === 'check') return out_({ok: true, invite: invite});
  if (body.action !== 'submit') return out_({ok: false, error: 'invalid'});
  if (body.consent !== true) return out_({ok: false, error: 'consent'});
  if (!/^[0-9a-f-]{36}$/.test(String(body.id))) return out_({ok: false, error: 'invalid'});

  // One writer at a time: the duplicate check and the write happen together, so two copies of the
  // same submission arriving at once still produce one row.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ok: false, error: 'busy'});
  try {
    const ss = book_();
    const app = ss.getSheetByName(APP_TAB);
    if (app.getRange('B:B').createTextFinder(body.id).matchEntireCell(true).findNext()) return out_({ok: true, status: 'duplicate'});
    const a = body.answers || {};
    const now = new Date();
    app.appendRow([now, body.id, body.role, invite, body.code, body.lang].concat(QUESTIONS.map(function (q) { return cell_(q, a[q]); })));
    const words = (a.words || []).map(function (w) { return [now, body.id, body.role, safe_(w.word), safe_(w.where)]; });
    if (words.length) ss.getSheetByName(WORDS_TAB).getRange(ss.getSheetByName(WORDS_TAB).getLastRow() + 1, 1, words.length, 5).setValues(words);
    SpreadsheetApp.flush();
    return out_({ok: true, status: 'saved'});
  } finally {
    lock.releaseLock();
  }
}

function book_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const form = findForm_(); // from alif-feedback-form.gs
  if (!form) throw new Error('Run createAlifFeedbackForm first.');
  props.setProperty('SHEET_ID', form.getDestinationId());
  return SpreadsheetApp.openById(form.getDestinationId());
}

function tab_(ss, name, head) {
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(head);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, head.length).setFontWeight('bold');
  if (!sheet.getFilter()) sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 2), head.length).createFilter();
  return sheet;
}

function inviteType_(code) {
  if (!/^[A-Z0-9-]{8,40}$/.test(code)) return null;
  const rows = book_().getSheetByName(INVITES_TAB).getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === code && rows[i][2] === true && ALLOWED[String(rows[i][1]).trim()]) return String(rows[i][1]).trim();
  }
  return null;
}

// Words go in their own tab; here they are summarised. Lists become "a, b". Text cannot start a formula.
function cell_(q, v) {
  if (v === undefined || v === null) return '';
  if (q === 'words') return safe_(v.map(function (w) { return w.word + ' (' + w.where + ')'; }).join('; '));
  if (Array.isArray(v)) return v.join(', ');
  return typeof v === 'string' ? safe_(v) : v;
}
function safe_(s) { s = String(s || ''); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function same_(a, b) { let d = a.length ^ b.length; for (let i = 0; i < b.length; i++) d |= b.charCodeAt(i) ^ a.charCodeAt(i % Math.max(a.length, 1)); return d === 0; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
