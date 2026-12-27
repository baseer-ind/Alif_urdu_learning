// Google Cloud Speech-to-Text for read-aloud grading. Optional and paid:
// without a key the endpoint reports "not configured" and the client falls back
// to the browser recognizer, so learning never depends on it. Audio size is
// capped here; the real bill guard is a per-day quota set on the API key in
// Google Cloud (budget alerts only warn, they don't stop spend).
import {safeProviderMessage} from './safe-log';
import {audioSeconds, oggOpusRate} from './audio-duration';
import {previewDenied, previewMaxBase64, previewOverLimit} from './preview-access.server';

type Body = {audio?: unknown; encoding?: unknown};

export async function handleUrduStt(request: Request): Promise<Response> {
  const denied = previewDenied(request); if (denied) return denied;
  // Only adults who turned the check on send this (the app never does for under-18s). Not proof of age;
  // the daily limit below is what bounds cost.
  if (request.headers.get('x-alif-cloud-consent') !== 'adult') return Response.json({error: 'Cloud speech checking is only for adult learners who turned it on.'}, {status: 403});
  const max = previewMaxBase64; // 15 s recordings
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > max + 4096) return Response.json({error: 'Recording is too large.'}, {status: 413});
  let body: Body;
  try {
    const raw = await request.text();
    if (raw.length > max + 4096) return Response.json({error: 'Recording is too large.'}, {status: 413});
    body = JSON.parse(raw) as Body;
  } catch {
    return Response.json({error: 'Send a JSON body with base64 audio.'}, {status: 400});
  }
  const audio = body.audio;
  if (typeof audio !== 'string' || audio.length < 100 || audio.length > max || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) {
    return Response.json({error: 'Provide a short base64 audio recording.'}, {status: 400});
  }
  const encoding = body.encoding === 'OGG_OPUS' ? 'OGG_OPUS' : 'WEBM_OPUS';
  // Length and Ogg sample rate are read from the audio itself, not trusted from the client.
  const bytes = Uint8Array.from(atob(audio), c => c.charCodeAt(0));
  const seconds = audioSeconds(bytes);
  const rate = encoding === 'OGG_OPUS' ? oggOpusRate(bytes) : undefined;
  if (seconds === undefined || (encoding === 'OGG_OPUS' && !rate)) return Response.json({error: 'Send a WebM or Ogg Opus recording.'}, {status: 400});
  if (seconds > 15.5) return Response.json({error: 'Recordings can be at most 15 seconds.'}, {status: 413});

  // A dedicated STT key is preferred (restrict it to Speech-to-Text and set a
  // daily quota); the TTS key is accepted as a fallback for single-key setups.
  const key = process.env['GOOGLE_STT_API_KEY'] ?? process.env['GOOGLE_TTS_API_KEY'];
  if (!key) return Response.json({error: 'Speech checking is not available yet.'}, {status: 503});
  const over = await previewOverLimit('stt'); if (over) return over;

  let response: Response;
  try {
    response = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        // WebM: Google reads the rate from the container. Ogg: it does not (it reports 0), so send OpusHead's.
        config: {encoding, ...(rate ? {sampleRateHertz: rate} : {}), languageCode: 'ur-PK', alternativeLanguageCodes: ['ur-IN'], maxAlternatives: 1, enableAutomaticPunctuation: false},
        audio: {content: audio},
      }),
    });
  } catch {
    return Response.json({error: 'Speech checking could not be reached. Please try again.'}, {status: 504});
  }
  if (!response.ok) {
    let message = 'Speech recognition failed.';
    try {const b = await response.clone().json(); if (typeof b?.error?.message === 'string') message = b.error.message;} catch {/* non-JSON error */}
    // Google's text can name the project, its APIs or key restrictions: server log only.
    // The recording itself is never logged.
    console.error(`Google STT failed [${response.status}]: ${safeProviderMessage(message, key)}`);
    const busy = response.status === 429;
    return Response.json({error: busy ? 'Speech checking is busy right now. Please try again later.' : 'Speech checking is not available right now.'}, {status: busy ? 429 : 502});
  }
  let transcript = '';
  try {
    const result = await response.json();
    const parts = Array.isArray(result?.results) ? result.results : [];
    transcript = parts.map((r: {alternatives?: {transcript?: string}[]}) => r.alternatives?.[0]?.transcript ?? '').join(' ').replace(/\s+/g, ' ').trim();
  } catch {
    return Response.json({error: 'Speech checking is not available right now.'}, {status: 502});
  }
  return Response.json({transcript}, {headers: {'Cache-Control': 'no-store'}});
}
