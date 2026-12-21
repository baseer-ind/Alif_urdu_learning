// Educator-reviewed narration corrections. The displayed curriculum never changes: an entry,
// keyed by the original text, only changes what is spoken (`say`, e.g. with diacritics), the
// voice for that one item, a fresh `take`, or a native-speaker `recording` in the library folder.
// Any change gives the item a new file name, so approved recordings and caches stay valid.
import overrides from './pronunciation-overrides.json';
import {audioHash, defaultUrduVoice, speakingRate} from './urdu-tts-content';

export type Override = {say?: string; voice?: string; take?: number; recording?: string; note?: string};
const table = overrides as Record<string, Override>;

export const narrationOf = (text: string) => {
  const o = table[text];
  return {say: o?.say?.trim() || text, voice: o?.voice || defaultUrduVoice, take: o?.take, recording: o?.recording};
};
// Library file for an item; identical to the original naming when there is no override.
export async function libraryFile(text: string, slow = false) {
  const n = narrationOf(text);
  if (n.recording) return n.recording;
  return `${await audioHash(n.say, `${n.voice}@${speakingRate(slow)}${n.take ? `#${n.take}` : ''}`)}.mp3`;
}
