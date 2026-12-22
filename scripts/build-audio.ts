// Builds the permanent narration library: every allowed narration text at normal speed, and
// every story line at slow speed, with the approved voice. Files are named by the same hash the
// app computes (text + voice@rate), so identical requests share one file. Already-generated
// files are kept, so re-running only fills gaps. Run in CI (needs GOOGLE_TTS_API_KEY).
import {existsSync, mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {defaultUrduVoice, seededAudioTexts, speakingRate} from '../src/lib/urdu-tts-content';
import {fileOf, libraryFile, narration, narrationOf, textOf} from '../src/lib/pronunciation';
import overrides from '../src/lib/pronunciation-overrides.json';
import candidates from '../src/lib/pronunciation-candidates.json';
import {audioLibrary} from '../src/lib/audio-library';
import {stories} from '../src/lib/stories';

const key = process.env.GOOGLE_TTS_API_KEY;
if (!key) throw new Error('GOOGLE_TTS_API_KEY is not set');
const dir = `public${audioLibrary}`;
mkdirSync(dir, {recursive: true});
const jobs = [
  ...seededAudioTexts.map(text => ({text, slow: false})),
  ...[...new Set(stories.flatMap(s => s.sentences.map(x => x.urdu)))].map(text => ({text, slow: true})),
  ...Object.keys(overrides).filter(k => k.includes('@')).map(text => ({text, slow: false})), // word@line readings
];
const items: {text: string; rate: number; file: string; bytes: number; say?: string; voice?: string; take?: number}[] = [];
let made = 0, chars = 0;
const failed: string[] = [];
const synth = async (text: string, rate: number, voice: string) => {
  let last = '';
  for (let attempt = 1; attempt <= 5; attempt++) {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {method: 'POST',
      headers: {'X-Goog-Api-Key': key, 'Content-Type': 'application/json'},
      body: JSON.stringify({input: {text}, voice: {languageCode: 'ur-IN', name: voice}, audioConfig: {audioEncoding: 'MP3', speakingRate: rate}})});
    const j = await r.json() as {audioContent?: string; error?: {message?: string}};
    if (r.ok && j.audioContent) return Buffer.from(j.audioContent, 'base64');
    last = `${r.status} ${(j.error?.message ?? '').replace(/AIza[0-9A-Za-z_-]{20,}/g, '[key]').slice(0, 200)}`;
    await new Promise(res => setTimeout(res, 3000 * attempt));
  }
  failed.push(`${rate} | ${text} | ${last}`);
  return undefined;
};
const queue = [...jobs];
await Promise.all(Array.from({length: 4}, async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const rate = speakingRate(job.slow);
    const n = narrationOf(job.text), file = await libraryFile(job.text, job.slow);
    if (!existsSync(`${dir}/${file}`)) {
      if (n.recording) {failed.push(`${rate} | ${job.text} | recording ${file} is missing`); continue;}
      const mp3 = await synth(n.say, rate, n.voice);
      if (!mp3) continue; // left out of the manifest; the app synthesises it on demand
      writeFileSync(`${dir}/${file}`, mp3); made++; chars += n.say.length;
    }
    items.push({text: job.text, rate, file, bytes: statSync(`${dir}/${file}`).size, ...(n.say !== job.text ? {say: n.say} : {}), ...(n.voice !== defaultUrduVoice ? {voice: n.voice} : {}), ...(n.take ? {take: n.take} : {})});
  }
}));
// Candidate corrections for review: generated beside the originals, used by the app only once approved
// (copied into pronunciation-overrides.json, which then resolves to these same files).
// shortcut: normal speed only, as all current candidates are tapped words and letters; add slow when lines get candidates.
const reviewCandidates: {key: string; say: string; voice: string; file: string; bytes: number}[] = [];
for (const [key, c] of Object.entries(candidates as Record<string, {say?: string; voice?: string; take?: number}>)) {
  const n = narration(textOf(key), c), file = await fileOf(n);
  if (!existsSync(`${dir}/${file}`)) {
    const mp3 = await synth(n.say, speakingRate(), n.voice);
    if (!mp3) continue;
    writeFileSync(`${dir}/${file}`, mp3); made++; chars += n.say.length;
  }
  reviewCandidates.push({key, say: n.say, voice: n.voice, file, bytes: statSync(`${dir}/${file}`).size});
}
items.sort((a, b) => a.rate - b.rate || a.text.localeCompare(b.text));
const previous = existsSync(`${dir}/manifest.json`) ? readFileSync(`${dir}/manifest.json`, 'utf8') : '';
const manifest = JSON.stringify({version: audioLibrary.split('/').pop(), voice: defaultUrduVoice, rates: {normal: speakingRate(), slow: speakingRate(true)}, items, candidates: reviewCandidates}, null, 1);
if (manifest !== previous) writeFileSync(`${dir}/manifest.json`, manifest);
for (const f of failed) console.log(`FAILED ${f}`);
console.log(`${items.length} recordings (${made} new, ${chars} characters synthesised), ${(items.reduce((t, i) => t + i.bytes, 0) / 1048576).toFixed(1)} MB`);
