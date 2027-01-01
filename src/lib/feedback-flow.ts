// Beta feedback: the question flow and its validation, shared by the screen and the server.
// Source of truth: docs/beta/feedback-questionnaire.md (Qn noted per step). Wording lives in feedback-copy.ts.

export const feedbackRoles = ['child', 'teen', 'adult', 'parent', 'educator'] as const;
export type Role = typeof feedbackRoles[number];
export type Answers = Record<string, unknown>;
export type Kind = 'consent' | 'invite' | 'single' | 'scale' | 'multi' | 'text' | 'days' | 'nps' | 'words' | 'handoff';
export type Opt = {v: string; emoji: string};
export type Step = {id: string; kind: Kind; roles?: readonly Role[]; when?: (a: Answers) => boolean; optional?: boolean; opts?: Opt[]; max?: number};
export type WordNote = {word: string; where: string};

const all = feedbackRoles;
const notChild: Role[] = ['teen', 'adult', 'parent', 'educator'];
const learners: Role[] = ['child', 'teen', 'adult', 'parent'];
export const activityOpts: Opt[] = [
  {v: 'letters', emoji: '🔤'}, {v: 'joining', emoji: '🔗'}, {v: 'writing', emoji: '✍️'}, {v: 'stories', emoji: '📖'},
  {v: 'games', emoji: '🎲'}, {v: 'revise', emoji: '🔁'}, {v: 'readaloud', emoji: '🎙️'}, {v: 'listening', emoji: '🎧'}];
const cloudOn = () => {try {return localStorage.getItem('alif-cloud-speech-consent') === 'yes';} catch {return false;}};

export const feedbackSteps: Step[] = [
  {id: 'consent', kind: 'consent'},                                                                   // Q1
  {id: 'invite', kind: 'invite'},                                                                     // Q1: consent on file, checked by the server
  {id: 'round', kind: 'single', roles: notChild, opts: [{v: 'week1', emoji: '🌱'}, {v: 'end', emoji: '🏁'}]}, // Q3
  {id: 'days', kind: 'days', roles: notChild},                                                         // Q5
  {id: 'before', kind: 'single', roles: ['teen', 'adult', 'parent'], opts: [{v: 'none', emoji: '🌑'}, {v: 'little', emoji: '🌓'}, {v: 'some', emoji: '🌕'}]}, // Q6
  {id: 'clear', kind: 'scale', roles: learners},                                                       // Q7
  {id: 'stuck', kind: 'text', optional: true, roles: ['teen', 'adult', 'parent'], when: a => Number(a['clear']) <= 3}, // Q9
  {id: 'tap', kind: 'scale', roles: ['teen', 'adult', 'parent']},                                      // Q8
  {id: 'learned', kind: 'scale', roles: learners},                                                     // Q10
  {id: 'harder', kind: 'scale', roles: ['teen', 'adult']},                                             // Q11
  {id: 'best', kind: 'multi', roles: learners, opts: activityOpts, max: 3},                            // Q12/15
  {id: 'least', kind: 'multi', optional: true, roles: ['teen', 'adult', 'parent'], opts: activityOpts, max: 3}, // Q12/15
  {id: 'content', kind: 'multi', roles: ['educator'], max: 6, opts: [
    {v: 'forms', emoji: '🔤'}, {v: 'joining', emoji: '🔗'}, {v: 'meanings', emoji: '📝'}, {v: 'stories', emoji: '📖'}, {v: 'level', emoji: '📈'}, {v: 'none', emoji: '✅'}]}, // Q13
  {id: 'contentNote', kind: 'text', roles: ['educator'], when: a => !(a['content'] as string[] | undefined)?.includes('none')}, // Q13
  {id: 'back', kind: 'scale', roles: learners},                                                        // Q14
  {id: 'audio', kind: 'scale', roles: all},                                                            // Q16
  {id: 'handoff', kind: 'handoff', roles: ['child']},
  {id: 'words', kind: 'words', optional: true, roles: all},                                            // Q17
  {id: 'silent', kind: 'single', roles: all, opts: [{v: 'no', emoji: '👍'}, {v: 'yes', emoji: '🔇'}]},  // Q18
  {id: 'silentWhere', kind: 'text', when: a => a['silent'] === 'yes'},                                 // Q19
  {id: 'cloud', kind: 'single', roles: ['adult'], when: cloudOn, opts: [{v: 'right', emoji: '🎯'}, {v: 'sometimes', emoji: '🤏'}, {v: 'often', emoji: '🙃'}]}, // Q20
  {id: 'broke', kind: 'single', roles: all, opts: [{v: 'no', emoji: '✨'}, {v: 'yes', emoji: '🐞'}]},   // Q21
  {id: 'brokeWhat', kind: 'multi', max: 6, when: a => a['broke'] === 'yes', opts: [
    {v: 'froze', emoji: '🧊'}, {v: 'lost', emoji: '💾'}, {v: 'offline', emoji: '📴'}, {v: 'backup', emoji: '🗂️'}, {v: 'audio', emoji: '🔈'}, {v: 'other', emoji: '❓'}]}, // Q22/23
  {id: 'brokeNote', kind: 'text', optional: true, when: a => a['broke'] === 'yes'},                    // Q22
  {id: 'change', kind: 'text', optional: true, roles: all},                                            // Q24
  {id: 'nps', kind: 'nps', roles: all},                                                                // Q25
];

export const childFaces = ['1', '3', '5'];
export const visibleSteps = (role: Role, a: Answers) => feedbackSteps.filter(s => (!s.roles || s.roles.includes(role)) && (!s.when || s.when(a)));
export const answerSteps = feedbackSteps.filter(s => !['consent', 'invite', 'handoff'].includes(s.kind));
export const languages = ['en', 'hi', 'ar', 'bn', 'es', 'ur'] as const;

export type Submission = {id: string; code: string; role: Role; lang: typeof languages[number]; consent: true; answers: Answers};
const clean = (s: string, max: number) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

// Strict server-side check: known keys only, values from the allowed sets, short text, consent given.
export function validateSubmission(body: unknown): {ok: true; value: Submission} | {ok: false; error: string} {
  if (!body || typeof body !== 'object') return {ok: false, error: 'body'};
  const b = body as Record<string, unknown>;
  if (b['consent'] !== true) return {ok: false, error: 'consent'};
  if (typeof b['id'] !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(b['id'])) return {ok: false, error: 'id'};
  if (typeof b['code'] !== 'string' || !/^[A-Z0-9-]{8,40}$/.test(b['code'])) return {ok: false, error: 'code'};
  if (!feedbackRoles.includes(b['role'] as Role)) return {ok: false, error: 'role'};
  if (!languages.includes(b['lang'] as typeof languages[number])) return {ok: false, error: 'lang'};
  const role = b['role'] as Role;
  const raw = b['answers'];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {ok: false, error: 'answers'};
  const answers: Answers = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const step = answerSteps.find(s => s.id === k);
    if (!step) return {ok: false, error: `unknown:${k}`};
    if (step.roles && !step.roles.includes(role)) return {ok: false, error: `role:${k}`};
    const values = step.opts?.map(o => o.v) ?? [];
    switch (step.kind) {
      case 'single': if (!values.includes(v as string)) return {ok: false, error: k}; answers[k] = v; break;
      case 'scale': if (!(role === 'child' ? childFaces : ['1', '2', '3', '4', '5']).includes(v as string)) return {ok: false, error: k}; answers[k] = Number(v); break;
      case 'days': if (!Number.isInteger(v) || (v as number) < 1 || (v as number) > 90) return {ok: false, error: k}; answers[k] = v; break;
      case 'nps': if (!Number.isInteger(v) || (v as number) < 0 || (v as number) > 10) return {ok: false, error: k}; answers[k] = v; break;
      case 'multi': if (!Array.isArray(v) || v.length > (role === 'child' ? 8 : step.max ?? 8) || v.some(x => !values.includes(x)) || new Set(v).size !== v.length) return {ok: false, error: k}; answers[k] = v; break;
      case 'text': if (typeof v !== 'string' || v.length > 500) return {ok: false, error: k}; answers[k] = clean(v, 500); break;
      case 'words': {
        if (!Array.isArray(v) || v.length > 10) return {ok: false, error: k};
        const notes: WordNote[] = [];
        for (const w of v) {
          if (!w || typeof w !== 'object' || typeof w.word !== 'string' || typeof w.where !== 'string' || w.word.length > 60 || w.where.length > 60 || Object.keys(w).length !== 2) return {ok: false, error: k};
          if (clean(w.word, 60)) notes.push({word: clean(w.word, 60), where: clean(w.where, 60)});
        }
        answers[k] = notes; break;
      }
      default: return {ok: false, error: k};
    }
  }
  return {ok: true, value: {id: b['id'] as string, code: b['code'] as string, role, lang: b['lang'] as Submission['lang'], consent: true, answers}};
}
