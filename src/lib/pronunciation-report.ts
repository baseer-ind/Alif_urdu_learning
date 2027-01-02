// Testers flag a wrong pronunciation while using the app: the last narration played is marked
// "incorrect" in the same device-local review store as /review/audio, so reports are batched with
// review marks and exported together. Nothing is regenerated per report. Review builds only.
import {reviewBuild} from './review';

export const reviewStoreKey = 'alif-audio-review-v2'; // v2: starts from the committed review (round 1 export)
export type ReviewMark = {status: 'pending' | 'correct' | 'incorrect'; say?: string; note?: string; choice?: 'original' | 'candidate' | 'neither'; at?: number};
// Newest mark per text wins; on a tie (undated marks: old device copies, old exports) the base is kept, so a stale copy
// can never override a newer committed decision.
export const mergeReview = (base: Record<string, ReviewMark>, incoming: Record<string, ReviewMark>) => {
  const out = {...base};
  for (const [k, m] of Object.entries(incoming)) if (!out[k] || (m.at ?? 0) > (out[k]!.at ?? 0)) out[k] = m;
  return out;
};
export const readReview = (): Record<string, ReviewMark> => {try {return JSON.parse(localStorage.getItem(reviewStoreKey) ?? '{}') as Record<string, ReviewMark>;} catch {return {};}};
export const writeReview = (next: Record<string, ReviewMark>) => {try {localStorage.setItem(reviewStoreKey, JSON.stringify(next));} catch {/* this device only */}};

let last = '';
const listeners = new Set<() => void>();
export const noteSpoken = (key: string) => {if (reviewBuild && key && key !== last) {last = key; listeners.forEach(l => l());}};
export const lastSpoken = () => last;
export const onSpoken = (l: () => void) => {listeners.add(l); return () => {listeners.delete(l);};};

export function reportPronunciation(key: string, where: string) {
  const all = readReview(), m = all[key];
  const note = [m?.note, `Reported in app (${where}, ${new Date().toISOString().slice(0, 10)})`].filter(Boolean).join('; ');
  writeReview({...all, [key]: {...m, status: 'incorrect', note, at: Date.now()}});
}
