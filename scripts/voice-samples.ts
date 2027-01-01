// Renders the same Alif passage with every Google Urdu voice, for a human listening comparison.
// Run in CI only (needs GOOGLE_TTS_API_KEY); writes voice-samples/*.mp3 and index.html.
import {mkdirSync, writeFileSync} from 'node:fs';
import {stories} from '../src/lib/stories';
import {letters} from '../src/lib/learning';

const key = process.env.GOOGLE_TTS_API_KEY;
if (!key) throw new Error('GOOGLE_TTS_API_KEY is not set');
const story = stories.find(s => s.id === 'grapes-are-sour')!;
const passage = story.book!.slice(0, 2).flatMap(p => p.lines.map(l => l.ur)).join(' ');
const drill = ['ا', 'ب', 'ٹ', 'ڑ', 'ں', 'ھ'].map(g => letters.find(l => l.glyph === g)?.word).filter(Boolean).join('، ') + '۔';
const api = (path: string, body?: object) => fetch(`https://texttospeech.googleapis.com/v1/${path}`, {
  method: body ? 'POST' : 'GET', headers: {'X-Goog-Api-Key': key, 'Content-Type': 'application/json'}, body: body && JSON.stringify(body)});

const {voices = []} = await (await api('voices?languageCode=ur-IN')).json() as {voices?: {name: string; ssmlGender: string}[]};
mkdirSync('voice-samples', {recursive: true});
const rows: string[] = [];
const render = async (name: string, text: string, file: string, rate?: number) => {
  const r = await api('text:synthesize', {input: {text}, voice: {languageCode: 'ur-IN', name}, audioConfig: {audioEncoding: 'MP3', ...(rate ? {speakingRate: rate} : {})}});
  const j = await r.json() as {audioContent?: string; error?: {message?: string}};
  if (!j.audioContent) return `failed (${r.status})`;
  writeFileSync(`voice-samples/${file}`, Buffer.from(j.audioContent, 'base64'));
  return `<audio controls preload="none" src="${file}"></audio>`;
};
for (const v of voices.sort((a, b) => a.name.localeCompare(b.name))) {
  const cells = [await render(v.name, passage, `${v.name}.mp3`), await render(v.name, passage, `${v.name}-slow.mp3`, 0.8), await render(v.name, drill, `${v.name}-words.mp3`)];
  rows.push(`<tr><td>${v.name}<br><small>${v.ssmlGender.toLowerCase()}</small></td><td>${cells.join('</td><td>')}</td></tr>`);
  console.log(`${v.name}: ${cells.map(c => c.startsWith('<') ? 'ok' : c).join(', ')}`);
}
writeFileSync('voice-samples/index.html', `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Alif Urdu voice comparison</title><style>body{font:15px system-ui;margin:16px}td{padding:6px;border-bottom:1px solid #ddd;vertical-align:top}.ur{font-size:22px;line-height:2}</style>
<h1>Alif Urdu voice comparison</h1><p>Comparison run before Algieba was chosen (normal = rate 1.0, slow = 0.8). Each voice reads the same text below.</p>
<p class="ur" dir="rtl" lang="ur">${passage}</p><p class="ur" dir="rtl" lang="ur">${drill}</p>
<table><tr><th>Voice</th><th>Passage (normal)</th><th>Passage (slow 0.8)</th><th>Letter words</th></tr>${rows.join('\n')}</table>`);
console.log(`${voices.length} voices, passage ${passage.length} characters`);
