import {feedbackRoles, validateSubmission, type Role} from './feedback-flow';
import {previewOverLimit} from './preview-access.server';

// Beta feedback: checks the request here, then forwards it to the Apps Script web app that owns the
// response spreadsheet. The script address and shared secret are Worker secrets and never reach the browser.
// Success is reported only when the script confirms the row was written (or was already there).
const reply = (status: number, body: Record<string, unknown>) => Response.json(body, {status});
const scriptErrors: Record<string, number> = {code: 403, role: 403, consent: 400, invalid: 400};

export async function handleFeedback(request: Request): Promise<Response> {
  const url = process.env['FEEDBACK_SCRIPT_URL'], secret = process.env['FEEDBACK_SECRET'];
  if (!url || !secret) return reply(503, {ok: false, error: 'unavailable'});
  const raw = await request.text();
  if (raw.length > 32_000) return reply(413, {ok: false, error: 'invalid'});
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return reply(400, {ok: false, error: 'invalid'}); }
  if (!body || typeof body !== 'object') return reply(400, {ok: false, error: 'invalid'});

  let forward: Record<string, unknown>;
  if (body['check'] === true) {
    if (typeof body['code'] !== 'string' || !/^[A-Z0-9-]{8,40}$/.test(body['code']) || !feedbackRoles.includes(body['role'] as Role)) return reply(400, {ok: false, error: 'code'});
    forward = {action: 'check', code: body['code'], role: body['role']};
  } else {
    const v = validateSubmission(body);
    if (!v.ok) return reply(400, {ok: false, error: v.error === 'consent' ? 'consent' : 'invalid', field: v.error});
    forward = {action: 'submit', ...v.value};
  }
  const limited = await previewOverLimit(forward['action'] === 'check' ? 'feedbackCheck' : 'feedback');
  if (limited) return reply(limited.status, {ok: false, error: limited.status === 429 ? 'limit' : 'unavailable'});

  let result: {ok?: boolean; status?: string; error?: string; invite?: string};
  try {
    const res = await fetch(url, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({...forward, secret}), redirect: 'follow', signal: AbortSignal.timeout(20_000)});
    result = await res.json();
  } catch {
    return reply(502, {ok: false, error: 'upstream'});
  }
  if (result?.ok === true) return reply(200, forward['action'] === 'check' ? {ok: true, invite: result.invite} : {ok: true, status: result.status === 'duplicate' ? 'duplicate' : 'saved'});
  const code = scriptErrors[result?.error ?? ''];
  return code ? reply(code, {ok: false, error: result.error}) : reply(502, {ok: false, error: 'upstream'});
}
