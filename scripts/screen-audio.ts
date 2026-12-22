// Speech-recognition screening of narration recordings. It ranks suspects for human review and
// never approves or replaces anything. Runs in CI (label "audio-screen"; needs GOOGLE_STT_API_KEY
// and ffmpeg). Words are packed about six to a clip with silence between, and split back by word
// timestamps, because v1 bills each request in 15-second steps.
// 1. Validate on recordings the reviewer already marked: continue only if mismatches catch at least
//    half of the "incorrect" ones and are at least twice as common there as among "correct" ones.
// 2. Screen the unreviewed single words of four or more letters; write src/lib/pronunciation-screen.json.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {audioLibrary} from '../src/lib/audio-library';
import review from '../src/lib/pronunciation-review.json';

const key = process.env.GOOGLE_STT_API_KEY;
if (!key) throw new Error('GOOGLE_STT_API_KEY is not set');
const prior = Number(process.env.PRIOR_STT_REQUESTS ?? 'NaN'), maxMinutes = 50;
if (!Number.isFinite(prior)) throw new Error('PRIOR_STT_REQUESTS (this month) is required');
const dir = `public${audioLibrary}`, tmp = 'screen-tmp';
mkdirSync(tmp, {recursive: true});
const manifest = JSON.parse(readFileSync(`${dir}/manifest.json`, 'utf8')) as {items: {text: string; rate: number; file: string}[]};
const marks = review as Record<string, {status?: string; choice?: string}>;
const strip = (s: string) => s.normalize('NFC').replace(/[\u064B-\u065F\u0670\u200c\u200d\s]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/ۂ|ة/g, 'ہ');
const words = manifest.items.filter(i => i.rate === 1 && !/\s/.test(i.text));
// Deterministic shuffle, so a re-run uses the same sample.
const order = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const pick = (status: string, n: number) => words.filter(i => marks[i.text]?.status === status && !marks[i.text]?.choice).sort((a, b) => order(a.text) - order(b.text)).slice(0, n);
const validation = [...pick('correct', 36), ...pick('incorrect', 36)];
const screen = words.filter(i => !marks[i.text] || marks[i.text]!.status === 'pending').filter(i => [...strip(i.text)].length >= 4);

const sh = (cmd: string, args: string[]) => {const r = spawnSync(cmd, args, {encoding: 'utf8'}); if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr.slice(-300)}`); return r.stdout;};
const seconds = (f: string) => Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const gap = 1.0;
sh('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=16000:cl=mono`, '-t', String(gap), `${tmp}/gap.wav`]);
type Clip = {items: typeof words; spans: [number, number][]};
const clips = (list: typeof words) => {
  const out: Clip[] = []; let cur: Clip = {items: [], spans: []}, t = gap;
  for (const i of list) {
    const wav = `${tmp}/${i.file}.wav`;
    sh('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${dir}/${i.file}`, '-ar', '16000', '-ac', '1', wav]);
    const d = seconds(wav);
    if (cur.items.length && (cur.items.length >= 6 || t + d + gap > 14)) {out.push(cur); cur = {items: [], spans: []}; t = gap;}
    cur.items.push(i); cur.spans.push([t, t + d]); t += d + gap;
  }
  if (cur.items.length) out.push(cur);
  return out;
};
const vClips = clips(validation), sClips = clips(screen);
const planned = vClips.length + sClips.length;
console.log(`validation ${validation.length} words in ${vClips.length} requests; screening ${screen.length} words in ${sClips.length} requests; preview requests already this month ${prior}`);
if ((prior + planned) * 0.25 > maxMinutes) throw new Error(`Worst case ${((prior + planned) * 0.25).toFixed(0)} billed minutes exceeds ${maxMinutes} of the 60 free: not run`);

let used = 0;
const recognise = async (c: Clip, n: number) => {
  const list = `${tmp}/list.txt`, flac = `${tmp}/clip${n}.flac`;
  writeFileSync(list, ['gap.wav', ...c.items.flatMap(i => [`${i.file}.wav`, 'gap.wav'])].map(f => `file '${f}'`).join('\n'));
  sh('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'flac', flac]);
  const r = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${encodeURIComponent(key)}`, {method: 'POST', headers: {'content-type': 'application/json'},
    body: JSON.stringify({config: {encoding: 'FLAC', sampleRateHertz: 16000, languageCode: 'ur-PK', alternativeLanguageCodes: ['ur-IN'], enableWordTimeOffsets: true},
      audio: {content: readFileSync(flac).toString('base64')}})});
  used++;
  const j = await r.json() as {results?: {alternatives?: {words?: {word: string; startTime: string}[]}[]}[]; error?: {message?: string}};
  if (!r.ok) throw new Error(`STT ${r.status} ${(j.error?.message ?? '').replace(/AIza[0-9A-Za-z_-]{20,}/g, '[key]').slice(0, 200)}`);
  const heard = c.items.map(() => '');
  for (const w of j.results?.flatMap(x => x.alternatives?.[0]?.words ?? []) ?? []) {
    const s = parseFloat(w.startTime);
    const k = c.spans.findIndex(([a, b]) => s >= a - gap / 2 && s < b + gap / 2);
    if (k >= 0) heard[k] += w.word;
  }
  return c.items.map((i, k) => ({text: i.text, file: i.file, heard: heard[k]!, score: distance(strip(heard[k]!), strip(i.text))}));
};
function distance(a: string, b: string) { // edit distance relative to the longer word: 0 match, 1 nothing alike
  const x = [...a], y = [...b]; if (!x.length || !y.length) return 1;
  let prev = Array.from({length: y.length + 1}, (_, k) => k);
  for (let p = 1; p <= x.length; p++) {const row = [p]; for (let q = 1; q <= y.length; q++) row[q] = Math.min(prev[q]! + 1, row[q - 1]! + 1, prev[q - 1]! + (x[p - 1] === y[q - 1] ? 0 : 1)); prev = row;}
  return +(prev[y.length]! / Math.max(x.length, y.length)).toFixed(2);
}
const run = async (cs: Clip[]) => {const out = []; for (const [n, c] of cs.entries()) out.push(...await recognise(c, n)); return out;};

const v = await run(vClips);
const rate = (status: string, min: number) => {const g = v.filter(r => marks[r.text]?.status === status); return g.filter(r => r.score > min).length / g.length;};
const rules = [0, 0.34].map(min => ({min, caught: rate('incorrect', min), falseAlarms: rate('correct', min)}));
for (const r of rules) console.log(`mismatch > ${r.min}: flags ${(r.caught * 100).toFixed(0)}% of incorrect, ${(r.falseAlarms * 100).toFixed(0)}% of correct`);
const useful = rules.find(r => r.caught >= 0.5 && r.caught >= 2 * r.falseAlarms);
const result: Record<string, unknown> = {method: 'Google STT v1 ur-PK, words packed with 1 s gaps; score = edit distance of heard vs written (marks ignored), 0 = match',
  validation: {words: v.length, rules, useful: !!useful}, requests: 0, suspects: [] as unknown[]};
if (useful) {
  const s = await run(sClips);
  result.suspects = s.filter(r => r.score > useful.min).sort((a, b) => b.score - a.score);
  result.screened = s.length;
  console.log(`screened ${s.length}; suspects ${(result.suspects as unknown[]).length}`);
} else console.log('Screening not useful on the validation sample: the full batch was not run.');
result.requests = used;
writeFileSync('src/lib/pronunciation-screen.json', JSON.stringify(result, null, 1));
writeFileSync(`${tmp}/requests`, String(used));
