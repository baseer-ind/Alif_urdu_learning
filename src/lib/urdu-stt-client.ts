// Records a short clip in the browser and asks the server to transcribe it with
// Google Speech-to-Text. Everything here is best-effort: on any failure it calls
// onUnavailable/onError (with a short reason, for diagnostics) so the caller can
// fall back to the browser recognizer. Nothing throws out of startCloudRecognition.

import {accessHeaders, reviewBuild} from './review';

// The cloud check sends a voice recording to Google, so it is used only for an adult learner who turned it
// on in Profile. Children (under 18 in India's DPDP Act) never send a recording: they use the browser's
// own recognizer or record-and-compare.
export const cloudConsentKey = 'alif-cloud-speech-consent';
export function cloudAllowed(): boolean {
  if (!reviewBuild) return false; // production: no cloud speech, recordings never leave the device
  try {return localStorage.getItem(cloudConsentKey) === 'yes' && (JSON.parse(localStorage.getItem('alif-progress-v1') ?? '{}') as {learner?: string}).learner === 'adult';}
  catch {return false;}
}

let cloudUnconfigured = false; // once the server answers 503, stop trying this session.
// After a quota (429), server (5xx) or network failure, skip the cloud for a while so
// the next attempt goes straight to the browser recognizer instead of paying to fail again.
let cloudBlockedUntil = 0;
const quotaCooldown = 10 * 60 * 1000;
const outageCooldown = 2 * 60 * 1000;
const uploadTimeout = 25000;
const cloudBlocked = () => cloudUnconfigured || Date.now() < cloudBlockedUntil;
// Test hook: forget cooldowns between tests.
export function resetCloudSttState() {cloudUnconfigured = false; cloudBlockedUntil = 0;}

type Picked = {mime: string; encoding: 'WEBM_OPUS' | 'OGG_OPUS'};
function pickMime(): Picked | null {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return null;
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return {mime: 'audio/webm;codecs=opus', encoding: 'WEBM_OPUS'};
  if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) return {mime: 'audio/ogg;codecs=opus', encoding: 'OGG_OPUS'};
  return null;
}

export function cloudSttSupported(): boolean {
  return cloudAllowed() && !cloudBlocked()
    && typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
    && pickMime() !== null;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
}

export type CloudHandlers = {
  onTranscript: (text: string) => void;   // recognized (possibly empty) text
  onUnavailable: (reason: string) => void; // cloud can't be used (unconfigured, quota, outage, network) — fall back to the browser recognizer
  onError: (reason: string) => void;       // mic blocked / recording failed — surface an error
  onPace?: () => void;                     // fires on each spoken word, for live word-by-word highlighting
  maxMs?: number;
};

// Returns stop(), which ends recording early and transcribes what was captured, and
// cancel(), which releases the microphone and never uploads. Exactly one handler
// (onTranscript, onUnavailable or onError) fires per session, and none after cancel().
export function startCloudRecognition(h: CloudHandlers): {stop: () => void; cancel: () => void} {
  const picked = pickMime();
  if (cloudBlocked() || !picked || typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    h.onUnavailable('unsupported');
    return {stop() {}, cancel() {}};
  }
  let recorder: MediaRecorder | undefined;
  let stream: MediaStream | undefined;
  let ctx: AudioContext | undefined;
  let stopped = false;
  let settled = false;
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const chunks: BlobPart[] = [];
  // Idempotent: closing an AudioContext twice rejects, and stop() and the mic prompt can both clean up.
  const cleanup = () => {
    clearTimeout(timer);
    const c = ctx; ctx = undefined;
    try {void c?.close()?.catch(() => {});} catch {/* ignore */}
    stream?.getTracks().forEach(t => t.stop());
  };
  const settle = (fire: () => void) => {if (settled || cancelled) return; settled = true; fire();};
  const unavailable = (reason: string, cooldown = 0) => {if (cooldown) cloudBlockedUntil = Math.max(cloudBlockedUntil, Date.now() + cooldown); settle(() => h.onUnavailable(reason));};
  // Create + resume the audio context now, inside the tap, so mobile keeps it running
  // (a context created after the mic prompt starts suspended and hears nothing).
  if (h.onPace) {
    try {
      const AC = window.AudioContext ?? (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (AC) {ctx = new AC(); void ctx.resume?.();}
    } catch {/* pacing optional */}
  }
  // Live word-by-word pacing: walk the highlight forward at reading cadence while the mic hears you.
  const startPace = (s: MediaStream) => {
    if (!ctx) return;
    try {
      void ctx.resume?.();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(s).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      let noise = 0.01, last = 0;
      const tick = () => {
        if (stopped || !ctx || ctx.state === 'closed') return;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {const v = (buf[i]! - 128) / 128; sum += v * v;}
        const rms = Math.sqrt(sum / buf.length);
        noise = noise * 0.997 + rms * 0.003; // slow noise floor
        const hi = Math.max(0.02, noise * 1.9);
        const now = performance.now();
        if (rms > hi && now - last > 190) {last = now; h.onPace?.();}
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch {/* pace tracking is optional */}
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    try {
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      else {cleanup(); settle(() => h.onError('stopped-before-recording'));}
    } catch {cleanup(); settle(() => h.onError('stop-failed'));}
  };
  const cancel = () => {
    cancelled = true;
    stopped = true;
    try {if (recorder && recorder.state !== 'inactive') recorder.stop();} catch {/* releasing the mic below is what matters */}
    cleanup();
  };
  navigator.mediaDevices.getUserMedia({audio: true}).then(s => {
    stream = s;
    if (stopped) {cleanup(); if (!cancelled) settle(() => h.onError('stopped-before-recording')); return;}
    if (h.onPace) startPace(s);
    try {recorder = new MediaRecorder(s, {mimeType: picked.mime, ...(reviewBuild ? {audioBitsPerSecond: 32000} : {})});}
    catch {cleanup(); unavailable('recorder-init'); return;}
    recorder.ondataavailable = e => {if (e.data.size) chunks.push(e.data);};
    recorder.onerror = () => {cleanup(); settle(() => h.onError('recorder-error'));};
    recorder.onstop = async () => {
      cleanup(); // the microphone is released before anything is uploaded
      if (settled || cancelled) return;
      let transcript: string;
      try {
        const blob = new Blob(chunks, {type: picked.mime});
        if (!blob.size) {settle(() => h.onError('empty-recording')); return;}
        const base64 = await blobToBase64(blob);
        if (cancelled) return;
        let res: Response;
        try {
          res = await fetch('/api/public/urdu-stt', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', 'x-alif-cloud-consent': 'adult', ...accessHeaders()},
            body: JSON.stringify({audio: base64, encoding: picked.encoding}),
            signal: AbortSignal.timeout(uploadTimeout),
          });
        } catch {unavailable('cloud-network', outageCooldown); return;}
        if (res.status === 503) {cloudUnconfigured = true; unavailable('cloud-503'); return;}
        if (res.status === 401) {unavailable('cloud-401'); return;} // preview without the tester access code
        if (res.status === 429) {unavailable('cloud-429', quotaCooldown); return;}
        if (res.status >= 500) {unavailable(`cloud-${res.status}`, outageCooldown); return;}
        if (!res.ok) {settle(() => h.onError(`cloud-http-${res.status}`)); return;}
        let data: unknown;
        try {data = await res.json();} catch {unavailable('cloud-invalid-response', outageCooldown); return;}
        const value = (data as {transcript?: unknown} | null)?.transcript;
        transcript = typeof value === 'string' ? value : '';
      } catch {unavailable('client-exception'); return;}
      settle(() => h.onTranscript(transcript));
    };
    recorder.start();
    timer = setTimeout(stop, Math.min(h.maxMs ?? 8000, 15000)); // never longer than 15 s
  }).catch(() => {cleanup(); settle(() => h.onError('mic-permission'));}); // permission denied or no microphone
  return {stop, cancel};
}
