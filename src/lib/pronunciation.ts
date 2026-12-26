// Educator-reviewed narration corrections. The displayed curriculum never changes: an entry,
// keyed by the original text, only changes what is spoken (`say`, e.g. with diacritics), the
// voice for that one item, a fresh `take`, or a native-speaker `recording` in the library folder.
// A key `word@line` applies to that word only when tapped in that line (same spelling, other reading).
// Any change gives the item a new file name, so approved recordings and caches stay valid.
import overrides from './pronunciation-overrides.json';
import backlog from './pronunciation-backlog.json';
import {audioHash, defaultUrduVoice, speakingRate} from './urdu-tts-content';

export type Override = {say?: string; voice?: string; take?: number; recording?: string; note?: string};
const table = overrides as Record<string, Override>;
export const textOf = (key: string) => key.split('@')[0]!;
// The key to speak for a word tapped in a line: contextual only when such an override exists.
export const inContext = (word: string, line: string) => table[`${word}@${line}`] ? `${word}@${line}` : word;

export const narration = (text: string, o?: Override) =>
  ({say: o?.say?.trim() || text, voice: o?.voice || defaultUrduVoice, take: o?.take, recording: o?.recording});
export const narrationOf = (key: string) => narration(textOf(key), table[key] ?? table[textOf(key)]);
export async function fileOf(n: ReturnType<typeof narration>, slow = false) {
  if (n.recording) return n.recording;
  return `${await audioHash(n.say, `${n.voice}@${speakingRate(slow)}${n.take ? `#${n.take}` : ''}`)}.mp3`;
}
// Library file for an item; identical to the original naming when there is no override.
export const libraryFile = (key: string, slow = false) => fileOf(narrationOf(key), slow);
// Recordings a reviewer marked wrong and nobody has fixed: learners never hear them (audio work is frozen;
// a native-speaker recording will replace them). An approved correction for the key lifts the hold.
const held = new Set(backlog.map(b => b.key));
export const withheld = (key: string) => !table[key] && !table[textOf(key)] && held.has(textOf(key));
