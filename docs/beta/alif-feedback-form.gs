/**
 * Alif beta feedback form: builds the Google Form described in docs/beta/feedback-questionnaire.md,
 * with a linked response spreadsheet. Safe to rerun: when the form already exists, it only prints the links.
 * The form is created CLOSED to responses. Open it with openForResponses() once the release checklist allows.
 */
const TITLE = 'Alif Beta Feedback Form';
const SHEET_TITLE = 'Alif Beta Feedback (Responses)';
const AGREE = ['Strongly disagree', 'Strongly agree'];

function createAlifFeedbackForm() {
  const existing = findForm_();
  if (existing) { report_(existing, 'Form already exists, nothing created'); return; }

  const form = FormApp.create(TITLE);
  PropertiesService.getScriptProperties().setProperty('FORM_ID', form.getId());
  form.setDescription(
    'Thank you for testing Alif. It takes about 5 minutes. Please do not write a child\'s name or any other ' +
    'personal details in your answers.\n\nPrivacy questions and deletion requests: privacy@arusa.app\n' +
    'Feedback about the beta: feedback@arusa.app\nAnything else about Alif: alif@arusa.app');
  configure_(form);

  // Section 1: consent. "No" ends the form without collecting anything else.
  const consent = form.addMultipleChoiceItem()
    .setTitle('I am an invited Alif beta tester. If the learner is under 18, I am their parent or guardian and have signed the consent form.')
    .setRequired(true);

  const about = form.addPageBreakItem().setTitle('About the learner')
    .setHelpText('Only an age group is asked for. Please don\'t add names.');
  consent.setChoices([
    consent.createChoice('Yes', about),
    consent.createChoice('No', FormApp.PageNavigationType.SUBMIT),
  ]);
  choice_(form, 'Who used Alif?', ['Child (under 13)', 'Teen (13–17)', 'Adult (18+)'], true);
  choice_(form, 'Which is this?', ['After the first week', 'End of the beta'], true);
  form.addTextItem().setTitle('Phone and browser').setHelpText('For example: Samsung A14, Chrome');
  choice_(form, 'Days completed so far', ['1–5', '6–15', '16–30', '31–60', '61–90'], true);
  choice_(form, 'Urdu before starting', ['None', 'A little', 'Could read some'], true);

  section_(form, 'Usability', '1 = strongly disagree, 5 = strongly agree');
  scale_(form, 'It was clear what to do next.');
  scale_(form, 'Buttons and letters were easy to tap and read.');
  para_(form, 'Where did you get stuck or confused?');

  section_(form, 'Learning');
  scale_(form, 'I can now recognise more Urdu letters or words than before.');
  scale_(form, 'Exercises got harder as I got better.');
  para_(form, 'Which activity helped you learn the most, and which the least?');
  para_(form, '(Teachers and fluent readers) Is anything in the content wrong: letter forms, joining, meanings, story questions? Please give the day or story.');

  section_(form, 'Engagement');
  scale_(form, 'I wanted to come back the next day.');
  para_(form, 'What was the most fun? What was boring?');

  section_(form, 'Pronunciation and audio');
  scale_(form, 'The recorded Urdu sounded correct and natural.');
  para_(form, 'Did any word sound wrong? List the words with the day or story.',
    'The in-app Report button only saves a note on your phone, so please list them here.');
  choice_(form, 'Were you stuck because a word had no sound?', ['No', 'Yes'], true);
  form.addTextItem().setTitle('If yes: where was a word silent?');
  choice_(form, '(Adults who used the cloud pronunciation check) Did the pronunciation feedback seem right?',
    ['Usually right', 'Sometimes wrong', 'Often wrong', 'Didn\'t use it'], false);

  section_(form, 'Problems');
  choice_(form, 'Did anything break, freeze or lose your progress?', ['No', 'Yes'], true);
  para_(form, 'If yes: what happened, and on which day?');
  choice_(form, 'Did offline use, or a backup and restore, fail?', ['Didn\'t try', 'Worked', 'Failed (describe above)'], false);

  section_(form, 'Suggestions');
  para_(form, 'One thing we should change first.');
  form.addScaleItem().setTitle('How likely are you to recommend Alif to someone learning Urdu?')
    .setBounds(0, 10).setLabels('Not at all likely', 'Extremely likely').setRequired(true);

  const sheet = SpreadsheetApp.create(SHEET_TITLE);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  report_(form, 'Form created (closed to responses)');
}

/** Run only when the release checklist allows inviting testers. */
function openForResponses() { const f = findForm_(); if (!f) throw new Error('Run createAlifFeedbackForm first.'); setOpen_(f, true); report_(f, 'Form is now OPEN to responses'); }
function closeForResponses() { const f = findForm_(); if (!f) throw new Error('Run createAlifFeedbackForm first.'); setOpen_(f, false); report_(f, 'Form is now CLOSED to responses'); }

function configure_(form) {
  try { form.setEmailCollectionType(FormApp.EmailCollectionType.DO_NOT_COLLECT); } catch (e) { form.setCollectEmail(false); }
  try { form.setRequireLogin(false); } catch (e) { /* only on Workspace accounts */ }
  form.setLimitOneResponsePerUser(false) // true would force Google sign-in; testers answer twice
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setProgressBar(true)
    .setConfirmationMessage('Thank you! For urgent problems, email feedback@arusa.app with a screenshot.');
  setOpen_(form, false);
}

function setOpen_(form, open) {
  form.setAcceptingResponses(open);
  try { form.setPublished(open); } catch (e) { /* older forms have no separate publish switch */ }
}

function findForm_() {
  const id = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  if (id) { try { if (!DriveApp.getFileById(id).isTrashed()) return FormApp.openById(id); } catch (e) { /* deleted */ } }
  const files = DriveApp.getFilesByName(TITLE);
  while (files.hasNext()) {
    const f = files.next();
    if (f.getMimeType() === MimeType.GOOGLE_FORMS && !f.isTrashed()) {
      PropertiesService.getScriptProperties().setProperty('FORM_ID', f.getId());
      return FormApp.openById(f.getId());
    }
  }
  return null;
}

function report_(form, status) {
  let sheetUrl = 'not linked';
  try { sheetUrl = SpreadsheetApp.openById(form.getDestinationId()).getUrl(); } catch (e) { /* no destination yet */ }
  let responder = 'available once published';
  try { responder = form.getPublishedUrl(); } catch (e) { /* unpublished */ }
  Logger.log('%s\nEdit form:       %s\nResponder link:  %s\nResponses sheet: %s\nAccepting responses: %s',
    status, form.getEditUrl(), responder, sheetUrl, form.isAcceptingResponses());
}

function section_(form, title, help) { const p = form.addPageBreakItem().setTitle(title); if (help) p.setHelpText(help); }
function scale_(form, title) { form.addScaleItem().setTitle(title).setBounds(1, 5).setLabels(AGREE[0], AGREE[1]).setRequired(true); }
function para_(form, title, help) { const p = form.addParagraphTextItem().setTitle(title); if (help) p.setHelpText(help); }
function choice_(form, title, options, required) { form.addMultipleChoiceItem().setTitle(title).setChoiceValues(options).setRequired(required); }
