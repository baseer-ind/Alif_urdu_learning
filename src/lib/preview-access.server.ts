// Paid speech routes: in the tester preview they answer only to holders of the tester access code.
// The daily limit applies everywhere, production included, and fails closed: without the usage
// database (binding PREVIEW_USAGE, also used in production) there is no paid call at all. The preview workflow installs the Google keys only together with this code and
// the PREVIEW_USAGE D1 database (see .github/workflows/preview.yml).
export function previewDenied(request: Request): Response | null {
  const code = process.env['PREVIEW_ACCESS_CODE'];
  // Production builds make no paid Google calls, even if speech keys are ever added to the Worker.
  if (!(import.meta.env.DEV || import.meta.env['VITE_ALIF_REVIEW'] === '1')) return Response.json({error: 'Cloud speech is not available in this version.'}, {status: 503});
  if (!code) return null;
  const given = (request.headers.get('x-alif-access-key') ?? '').trim(); // phone keyboards add spaces
  // Constant-time compare, so the code cannot be guessed from response timing.
  let diff = given.length ^ code.length;
  for (let i = 0; i < code.length; i++) diff |= code.charCodeAt(i) ^ given.charCodeAt(i % Math.max(given.length, 1));
  return diff === 0 ? null : Response.json({error: 'Enter the tester access code to use cloud speech.'}, {status: 401});
}

// Requests per UTC day, shared by every Worker instance through D1.
export const previewLimits = {stt: 100, tts: 500, feedback: 300, feedbackCheck: 1000} as const;
// 15 s of speech at the review build's 32 kbit/s recorder setting, with 2x headroom for
// Opus variable bitrate and the container; base64 adds a third.
export const previewMaxBase64 = Math.ceil(15 * 32000 / 8 * 2 * 4 / 3);

type D1 = {prepare(sql: string): {bind(...v: unknown[]): {first<T>(): Promise<T | null>}}};

// Counts one paid call and refuses it past the day's limit. Fails closed without the database.
export async function previewOverLimit(kind: keyof typeof previewLimits, now = new Date()): Promise<Response | null> {
  const db = (globalThis as {__env__?: {PREVIEW_USAGE?: D1}}).__env__?.PREVIEW_USAGE;
  if (!db) return Response.json({error: 'Usage limits are not set up, so cloud speech is off.'}, {status: 503});
  let used: number;
  try {
    const row = await db.prepare('INSERT INTO usage(day,kind,n) VALUES(?,?,1) ON CONFLICT(day,kind) DO UPDATE SET n=n+1 RETURNING n')
      .bind(now.toISOString().slice(0, 10), kind).first<{n: number}>();
    used = Number(row?.n);
  } catch {
    return Response.json({error: 'Usage limits could not be checked, so cloud speech is off.'}, {status: 503});
  }
  if (!(used <= previewLimits[kind])) return Response.json({error: 'Today\'s limit for cloud speech is used up. It resets at 00:00 UTC.'}, {status: 429});
  return null;
}
