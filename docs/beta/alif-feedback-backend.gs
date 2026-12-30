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
const HEAD = ['Received (UTC)', 'Submission ID', 'Respondent type', 'Invite type', 'Invite ref', 'Test invite', 'Language'].concat(QUESTIONS);
const WORDS_HEAD = ['Received (UTC)', 'Submission ID', 'Respondent type', 'Word', 'Where (day, lesson or story)'];
// Codes are never stored: only an HMAC of each code, keyed with INVITE_PEPPER (Script Properties).
const INVITES_HEAD = ['Ref', 'Code hash', 'Type (family, adult or educator)', 'Active (TRUE/FALSE)', 'Expires', 'Test invite (TRUE/FALSE)', 'Note (no names)'];

/** Run once after adding this file: creates the tabs (rerun-safe) and a secret if there is none. */
function setupAppFeedback() {
  const ss = book_();
  tab_(ss, APP_TAB, HEAD);
  tab_(ss, WORDS_TAB, WORDS_HEAD);
  tab_(ss, INVITES_TAB, INVITES_HEAD);
  const props = PropertiesService.getScriptProperties();
  ['FEEDBACK_SECRET', 'INVITE_PEPPER', 'ADMIN_KEY'].forEach(function (k) { if (!props.getProperty(k)) props.setProperty(k, random_()); });
  Logger.log('Tabs ready in: ' + ss.getUrl());
  Logger.log('Next: run showFeedbackSecret once, then deploy this project as a web app (see the setup guide).');
}

/** Prints the shared secret so you can paste it into GitHub. Clear the log afterwards. */
function showFeedbackSecret() { Logger.log(PropertiesService.getScriptProperties().getProperty('FEEDBACK_SECRET') || 'Run setupAppFeedback first.'); }

/** Prints the address of your private invite page. Bookmark it; anyone with it can create invites, so keep it private. */
function showAdminLink() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_KEY')) props.setProperty('ADMIN_KEY', random_());
  Logger.log('Invite page (keep private): ' + ScriptApp.getService().getUrl() + '?admin=' + props.getProperty('ADMIN_KEY'));
  Logger.log('To disable it, delete ADMIN_KEY in Project Settings > Script Properties, then run this again for a new address.');
}

/**
 * Private invite page: WEB_APP_URL?admin=ADMIN_KEY. Creates invite links on demand; each link opens Alif's
 * feedback screen with the code filled in. Links are shown once and never stored, only their hashes.
 */
function doGet(e) {
  const key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  const p = (e && e.parameter) || {};
  if (!key || !same_(String(p.admin || ''), key)) return HtmlService.createHtmlOutput('Not found.');
  let made = [];
  if (p.type) {
    if (!ALLOWED[p.type]) return HtmlService.createHtmlOutput('Unknown type.');
    made = issue_(p.type, clamp_(p.count, 1, 20, 1), clamp_(p.days, 1, 365, 60), false, String(p.note || '').slice(0, 60));
  }
  return HtmlService.createHtmlOutput(adminPage_(key, made)).setTitle('Alif invites').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function adminPage_(key, made) {
  const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  const rows = made.map(function (m) {
    const msg = 'You are invited to share feedback on the Alif beta. Open this link (valid until ' + m.expires + '): ' + m.link;
    return '<li><b>' + esc(m.type) + '</b> · ' + esc(m.ref) + ' · until ' + esc(m.expires) +
      '<input readonly value="' + esc(m.link) + '" onclick="this.select()">' +
      '<button type="button" onclick="var i=this.previousSibling;i.select();document.execCommand(\'copy\');this.textContent=\'Copied\'">Copy</button> ' +
      '<a target="_blank" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">WhatsApp</a></li>';
  }).join('');
  return '<style>body{font:16px system-ui;max-width:560px;margin:16px auto;padding:0 12px;color:#1d2b2a}input,select,button{font:inherit;padding:8px;margin:4px 0}' +
    'li input{width:100%;box-sizing:border-box}li{margin:14px 0}a,button{color:#00796b}.warn{background:#fff3cd;padding:10px;border-radius:8px}</style>' +
    '<h2>Alif beta invites</h2>' +
    (made.length ? '<p class="warn">Copy or send these now. They are shown only once. Record the reference (INV-…), not the link, in your consent records.</p><ol>' + rows + '</ol><hr>' : '') +
    '<form method="get" action="' + esc(ScriptApp.getService().getUrl()) + '" target="_top"><input type="hidden" name="admin" value="' + esc(key) + '">' +
    '<label>Type<br><select name="type"><option value="adult">Adult learner</option><option value="educator">Teacher</option>' +
    '<option value="family">Family (child, teen, parent): only after the signed consent form is on file</option></select></label><br>' +
    '<label>How many links <input type="number" name="count" value="1" min="1" max="20"></label><br>' +
    '<label>Valid for days <input type="number" name="days" value="60" min="1" max="365"></label><br>' +
    '<label>Note (e.g. consent form number, never a name)<br><input name="note" maxlength="60"></label><br>' +
    '<button>Create links</button></form>' +
    '<p>A link authorises feedback only. It is not age verification or parental consent. Revoke a link by setting Active to FALSE for its reference in the Invites tab.</p>';
}

/**
 * Adds invitation codes. Change TYPE, COUNT and DAYS, run, then send each code to one invited household or person.
 * The codes appear ONCE, in this run's log; the sheet keeps only a hash and a reference (Ref) to note in your records.
 * A code authorises sending feedback; it is not age verification or consent. Issue a family code only after
 * the parent or guardian's signed consent form is on file, which you keep outside the app.
 */
function makeInviteCodes() {
  const TYPE = 'family'; // family, adult or educator
  const COUNT = 5;
  const DAYS = 60; // the code stops working after this many days
  issue_(TYPE, COUNT, DAYS, false);
}

/** Two synthetic codes (adult and family) for the end-to-end tests: marked as test data, expire in 3 days, no consent records. */
function makeTestInvites() { issue_('adult', 1, 3, true); issue_('family', 1, 3, true); }

/** Deletes every response, pronunciation note and invite marked as test data, after the end-to-end tests. */
function deleteTestData() {
  const ss = book_();
  const app = ss.getSheetByName(APP_TAB), rows = app.getDataRange().getValues();
  const ids = {};
  for (let i = rows.length - 1; i >= 1; i--) if (rows[i][5] === true) { ids[rows[i][1]] = true; app.deleteRow(i + 1); }
  const words = ss.getSheetByName(WORDS_TAB), w = words.getDataRange().getValues();
  for (let i = w.length - 1; i >= 1; i--) if (ids[w[i][1]]) words.deleteRow(i + 1);
  const inv = ss.getSheetByName(INVITES_TAB), v = inv.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) if (v[i][5] === true) inv.deleteRow(i + 1);
  Logger.log('Deleted ' + Object.keys(ids).length + ' test responses and the test invites.');
}

function issue_(type, count, days, test, note) {
  if (!ALLOWED[type]) throw new Error('TYPE must be family, adult or educator');
  const sheet = book_().getSheetByName(INVITES_TAB);
  const expires = new Date(Date.now() + days * 864e5), day = expires.toISOString().slice(0, 10);
  const app = PropertiesService.getScriptProperties().getProperty('APP_URL') || 'https://alif-preview-pr-20.ataulnadeem.workers.dev';
  const made = [];
  for (let i = 0; i < count; i++) {
    const code = 'ALIF-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase();
    const ref = 'INV-' + Utilities.getUuid().slice(0, 8).toUpperCase();
    sheet.appendRow([ref, hash_(code), type, true, expires, test, safe_(note || '')]);
    made.push({type: type, ref: ref, code: code, expires: day, link: app + '/feedback?invite=' + code});
    Logger.log((test ? 'TEST ' : '') + type + '  ' + ref + '  code: ' + code + '  link: ' + made[i].link + '  expires ' + day);
  }
  return made;
}
function clamp_(v, lo, hi, d) { v = parseInt(v, 10); return isNaN(v) ? d : Math.min(hi, Math.max(lo, v)); }
function random_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

function doPost(e) {
  // Authenticate first: nothing touches the spreadsheet until the shared secret matches.
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ok: false, error: 'invalid'}); }
  const secret = PropertiesService.getScriptProperties().getProperty('FEEDBACK_SECRET');
  if (!secret || !same_(String(body.secret || ''), secret)) return out_({ok: false, error: 'auth'});
  const invite = findInvite_(String(body.code || ''));
  if (!invite) return out_({ok: false, error: 'code'});
  if (ALLOWED[invite.type].indexOf(body.role) < 0) return out_({ok: false, error: 'role'});
  if (body.action === 'check') return out_({ok: true, invite: invite.type});
  if (body.action !== 'submit') return out_({ok: false, error: 'invalid'});
  if (body.consent !== true) return out_({ok: false, error: 'consent'});
  if (!/^[0-9a-f-]{36}$/.test(String(body.id))) return out_({ok: false, error: 'invalid'});

  // One writer at a time: the duplicate check and the write happen together, so two copies of the
  // same submission arriving at once still produce one row.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return out_({ok: false, error: 'busy'});
  try {
    const ss = book_();
    const app = ss.getSheetByName(APP_TAB), notes = ss.getSheetByName(WORDS_TAB);
    const has = function (sheet, col) { return !!sheet.getRange(col + ':' + col).createTextFinder(body.id).matchEntireCell(true).findNext(); };
    // The response row is written LAST and is the only proof of receipt. If anything fails before it, the app
    // shows "not sent" and retries; notes already written by a failed attempt are not written twice.
    if (has(app, 'B')) return out_({ok: true, status: 'duplicate'});
    const a = body.answers || {};
    const now = new Date();
    const words = (a.words || []).map(function (w) { return [now, body.id, body.role, safe_(w.word), safe_(w.where)]; });
    if (words.length && !has(notes, 'B')) notes.getRange(notes.getLastRow() + 1, 1, words.length, 5).setValues(words);
    SpreadsheetApp.flush();
    app.appendRow([now, body.id, body.role, invite.type, invite.ref, invite.test, body.lang].concat(QUESTIONS.map(function (q) { return cell_(q, a[q]); })));
    SpreadsheetApp.flush();
    return out_({ok: true, status: 'saved'});
  } catch (err) {
    return out_({ok: false, error: 'write'});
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
  else if (sheet.getRange(1, 1, 1, head.length).getValues()[0].join('|') !== head.join('|')) throw new Error('Tab "' + name + '" has different columns. Rename or delete it, then run again.');
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, head.length).setFontWeight('bold');
  if (!sheet.getFilter()) sheet.getRange(1, 1, Math.max(sheet.getMaxRows(), 2), head.length).createFilter();
  return sheet;
}

// An invite counts only if its hash matches, it is Active, and it has not expired. Set Active to FALSE to revoke.
function findInvite_(code) {
  if (!/^[A-Z0-9-]{8,40}$/.test(code)) return null;
  const h = hash_(code), now = new Date();
  const rows = book_().getSheetByName(INVITES_TAB).getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], type = String(r[2]).trim();
    if (r[1] === h && r[3] === true && r[4] instanceof Date && r[4] > now && ALLOWED[type]) return {ref: r[0], type: type, test: r[5] === true};
  }
  return null;
}

function hash_(code) {
  const pepper = PropertiesService.getScriptProperties().getProperty('INVITE_PEPPER');
  if (!pepper) throw new Error('Run setupAppFeedback first.');
  return Utilities.computeHmacSha256Signature(code, pepper).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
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
