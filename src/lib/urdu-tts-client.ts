import {defaultUrduVoice, seededAudioTexts, type UrduVoice} from './urdu-tts-content';
import {libraryFile, textOf, withheld} from './pronunciation';
import {audioLibrary} from './audio-library';
import {accessHeaders} from './review';
import {isUrduAudioSource} from './urdu-audio-source';

type CachedAudio = {url:string; expires:number};
const urls = new Map<string, CachedAudio>();
const pending = new Map<string, Promise<string | undefined>>();
const failures = new Map<string, number>();
const reasons = new Map<string, number>(); // HTTP status of the last failure, 0 for network or bad data
const listeners = new Set<() => void>();
let revision = 0;
const cacheLifetime = 6 * 24 * 60 * 60 * 1000;
const retryDelay = 30000;
const cachePrefix = 'alif-urdu-audio-v2:'; // v2: Algieba voice and new speaking rates; older entries are pruned
const cacheKey = (text:string, voice:UrduVoice, slow = false) => `${cachePrefix}${voice}${slow ? '@slow' : ''}:${text}`;
// A signed link is a few hundred characters. Anything far larger is an inline MP3
// saved by an older version, which crowds learner progress out of localStorage.
const maxStoredEntry = 4096;
// Only remote links are kept on the device. Inline (data:) audio stays in memory for
// this visit: one sentence can be hundreds of KB, and localStorage holds about 5 MB
// shared with learner progress.
const persistable = (url:string) => /^https:\/\//.test(url);
const removeStored = (key:string) => {try {localStorage.removeItem(key);} catch { /* Storage may be disabled. */ }};

// Removes narration entries that are expired, unreadable, inline or oversized. Touches
// only keys with the narration prefix; learner progress and other data are never read
// or removed. With all=true it drops every narration entry (they are only a cache).
export function pruneNarrationCache(storage:Storage, {all = false, now = Date.now()}:{all?:boolean; now?:number} = {}):number {
  let keys:string[];
  try {keys = Array.from({length:storage.length}, (_, i) => storage.key(i)).filter((key):key is string => !!key && key.startsWith('alif-urdu-audio-'));}
  catch {return 0;}
  let removed = 0;
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      let keep = !all && key.startsWith(cachePrefix) && raw !== null && raw.length <= maxStoredEntry;
      if (keep) {
        const stored = JSON.parse(raw as string) as {url?:unknown; expires?:unknown} | null;
        keep = !!stored && typeof stored.url === 'string' && persistable(stored.url) && isUrduAudioSource(stored.url)
          && typeof stored.expires === 'number' && Number.isFinite(stored.expires) && stored.expires > now;
      }
      if (!keep) {storage.removeItem(key); removed++;}
    } catch {
      try {storage.removeItem(key); removed++;} catch { /* Leave it; never touch other keys. */ }
    }
  }
  return removed;
}
const changed = () => {revision++; listeners.forEach(listener => {try {listener();} catch {/* Optional audio observers must not reject playback. */}});};
export const subscribeCloudAudio = (listener:() => void) => {listeners.add(listener); return () => {listeners.delete(listener);};};
export const getCloudAudioRevision = () => revision;
export const getServerCloudAudioRevision = () => 0;

export function getCachedUrduUrl(text:string, voice:UrduVoice = defaultUrduVoice, slow = false) {
  const key = cacheKey(text, voice, slow);
  let cached = urls.get(key);
  if (!cached && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const stored = raw.length <= maxStoredEntry ? JSON.parse(raw) : null;
        if (stored && typeof stored.url === 'string' && persistable(stored.url) && isUrduAudioSource(stored.url) && typeof stored.expires === 'number' && Number.isFinite(stored.expires)) cached = stored;
        else removeStored(key);
      }
    } catch {removeStored(key);}
  }
  if (!cached || cached.expires <= Date.now()) {urls.delete(key); if (cached) removeStored(key); return undefined;}
  urls.set(key, cached);
  return cached.url;
}
export const isCloudAudioLoading = (text:string) => pending.has(cacheKey(text, defaultUrduVoice));
// After the tester code is accepted, earlier refusals must not keep audio off.
export const clearCloudAudioFailures = () => {failures.clear(); reasons.clear(); changed();};
export const cloudAudioReason = (text:string, slow = false) => reasons.get(cacheKey(text, defaultUrduVoice, slow));
export const cloudAudioFailed = (text:string) => (failures.get(cacheKey(text, defaultUrduVoice)) ?? 0) > Date.now();

// This optional service never rejects, including when called without a catch.
export function requestUrduAudio(text:string, voice:UrduVoice = defaultUrduVoice, slow = false):Promise<string | undefined> {
  const cached = getCachedUrduUrl(text, voice, slow);
  if (cached) return Promise.resolve(cached);
  const key = cacheKey(text, voice, slow);
  const existing = pending.get(key);
  if (existing) return existing;
  if ((failures.get(key) ?? 0) > Date.now()) return Promise.resolve(undefined);
  // Defer execution until pending is registered, including synchronous API failures.
  const request = Promise.resolve().then(async () => {
    try {
      // The deployed library comes first: no synthesis, no quota, cached for offline use.
      if (voice === defaultUrduVoice) {
        const file = `${location.origin}${audioLibrary}/${await libraryFile(text, slow)}`;
        const stored = await fetch(file).catch(() => undefined);
        if (stored?.ok && stored.headers.get('content-type')?.startsWith('audio/')) {
          urls.set(key, {url:file, expires:Date.now() + cacheLifetime}); failures.delete(key); reasons.delete(key);
          return file;
        }
      }
      const response = await fetch('/api/public/urdu-tts', {method:'POST', headers:{'Content-Type':'application/json',...accessHeaders()}, body:JSON.stringify(slow ? {text:textOf(text), voice, slow} : {text:textOf(text), voice}), signal:AbortSignal.timeout(25000)});
      if (!response.ok) {reasons.set(key, response.status); throw new Error('Narration request failed');}
      reasons.delete(key);
      const result = await response.json();
      if (!result || !isUrduAudioSource(result.url)) throw new Error('Invalid narration URL');
      const record = {url:result.url, expires:Date.now() + cacheLifetime};
      urls.set(key, record); failures.delete(key); reasons.delete(key);
      if (persistable(record.url)) {try {localStorage.setItem(key, JSON.stringify(record));} catch { /* Memory cache still works. */ }}
      return record.url;
    } catch {if (!reasons.has(key)) reasons.set(key, 0); failures.set(key, Date.now() + retryDelay); return undefined;}
    finally {pending.delete(key); changed();}
  });
  pending.set(key, request); changed();
  return request;
}

// Fetches narration for the texts of the lesson being opened, so Listen plays at once.
// Only allowlisted, not-yet-cached texts are requested: never the whole curriculum,
// which would cost every new visitor hundreds of paid synthesis calls.
export async function prewarmUrduAudio(texts:readonly string[] = []) {
  if (typeof window === 'undefined') return;
  const allowed = new Set(seededAudioTexts);
  const remaining = [...new Set(texts)].filter(text => allowed.has(text) && !withheld(text) && !getCachedUrduUrl(text));
  // Probe once; absent credentials stop the batch quietly, not dozens of calls.
  const first = remaining.shift();
  if (!first) return;
  try {if (!await requestUrduAudio(first)) return;} catch {return;}
  // Two concurrent requests avoid flooding the narration service.
  await Promise.all([0, 1].map(async () => {
    while (remaining.length) {
      const text = remaining.shift();
      if (!text) return;
      try {if (!await requestUrduAudio(text)) return;} catch {return;}
    }
  }));
}