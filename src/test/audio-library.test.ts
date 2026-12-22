import {describe, expect, it} from 'vitest';
import {existsSync, readFileSync} from 'node:fs';
import {defaultUrduVoice, seededAudioTexts} from '@/lib/urdu-tts-content';
import {libraryFile} from '@/lib/pronunciation';
import {audioLibrary} from '@/lib/audio-library';
import {stories} from '@/lib/stories';

const dir = `public${audioLibrary}`;
// Runs once the library has been generated (scripts/build-audio.ts).
describe.skipIf(!existsSync(`${dir}/manifest.json`))('narration library', () => {
  const manifest = existsSync(`${dir}/manifest.json`) ? JSON.parse(readFileSync(`${dir}/manifest.json`, 'utf8')) as {voice: string; items: {text: string; rate: number; file: string; bytes: number}[]; candidates?: {file: string; bytes: number}[]} : {voice: '', items: []};
  it('covers every narration text at normal speed and every story line at slow speed, with the approved voice', () => {
    expect(manifest.voice).toBe(defaultUrduVoice);
    const have = new Set(manifest.items.map(i => `${i.rate}|${i.text}`));
    expect(seededAudioTexts.filter(t => !have.has(`1|${t}`))).toEqual([]);
    expect(stories.flatMap(s => s.sentences.map(x => x.urdu)).filter(t => !have.has(`0.8|${t}`))).toEqual([]);
  });
  it('maps each item to its own existing, non-empty recording', async () => {
    for (const i of manifest.items) {
      expect(i.file).toBe(await libraryFile(i.text, i.rate !== 1));
      expect(existsSync(`${dir}/${i.file}`) && i.bytes > 500).toBe(true);
    }
    for (const c of manifest.candidates ?? []) { // review candidates sit beside the originals
      expect(existsSync(`${dir}/${c.file}`) && c.bytes > 500).toBe(true);
    }
  });
});
