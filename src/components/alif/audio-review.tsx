// Tester-only review of the narration library: listen to every recording, mark it, and write a
// corrected narration text. Marks stay on this device; "Export corrections" produces entries for
// src/lib/pronunciation-overrides.json, which regenerates only the corrected recordings.
// Prepared candidates (pronunciation-candidates.json) play beside the original; only the
// reviewer's choice puts one into the exported overrides. Nothing is approved automatically.
import {useEffect, useMemo, useRef, useState} from 'react';
import {Copy, Download, Play, Upload} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {accessHeaders} from '@/lib/review';
import {audioLibrary} from '@/lib/audio-library';
import {letters, sentences, normalizeWords} from '@/lib/learning';
import {curriculum} from '@/lib/curriculum';
import {stories} from '@/lib/stories';
import {defaultUrduVoice, spokenWords} from '@/lib/urdu-tts-content';
import candidateNotes from '@/lib/pronunciation-candidates.json';
import committedReview from '@/lib/pronunciation-review.json';
import backlog from '@/lib/pronunciation-backlog.json';
import {mergeReview, readReview, writeReview, type ReviewMark} from '@/lib/pronunciation-report';

type Item = {text: string; rate: number; file: string; say?: string; voice?: string};
type Status = 'pending' | 'correct' | 'incorrect';
type Choice = 'original' | 'candidate' | 'neither';
type Mark = ReviewMark;
type Candidate = {key: string; say: string; voice: string; file: string};
type Row = {text: string; normal?: Item; slow?: Item; sources: string[]; kind: string; priority: number; candidate?: Candidate; line?: string};
const notes = candidateNotes as Record<string, {note?: string; check?: string; lines?: string[]; recording?: string}>;
// Committed review (survives new devices and cleared storage), overridden only by this device's newer marks.
const marks = (): Record<string, Mark> => mergeReview(committedReview as Record<string, Mark>, readReview());
const marked = /[\u064B-\u065F\u0670]/;

// Where each text appears, so reviewers can search by lesson or story.
function sourcesOf() {
  const map = new Map<string, Set<string>>();
  const add = (texts: string[], label: string) => texts.forEach(t => {if (!map.has(t)) map.set(t, new Set()); map.get(t)!.add(label);});
  letters.forEach(l => {add([l.glyph], 'Alphabet'); add([l.word], 'Alphabet words');});
  curriculum.forEach((day, i) => {
    const label = `Lesson ${i + 1}${'title' in day ? `: ${day.title.en}` : ': letters'}`;
    if (day.kind === 'letters') day.letters.forEach(n => {const l = letters[n]; if (l) add([l.glyph, l.word], label);});
    else day.items.forEach(item => add([item.main, ...(item.parts ?? []), ...normalizeWords(item.main)], label));
  });
  sentences.forEach(s => add([s.urdu, ...normalizeWords(s.urdu), ...spokenWords(s.urdu)], 'Sentences'));
  stories.forEach(st => st.sentences.forEach(s => add([s.urdu, ...normalizeWords(s.urdu), ...spokenWords(s.urdu)], `Story: ${st.title.en}`)));
  return map;
}

// Held recordings (marked wrong, not played) that learners meet in the letter lessons 1-22: reviewed first.
const beginnerTexts = new Set(curriculum.slice(0, 22).flatMap(d => d.kind === 'letters' ? d.letters.flatMap(n => [letters[n]!.glyph, letters[n]!.word]) : d.items.flatMap(it => [it.main, ...(it.parts ?? []), ...normalizeWords(it.main)])));
const held = new Set(backlog.map(b => b.key));
const beginnerHeld = new Set(backlog.map(b => b.key).filter(k => beginnerTexts.has(k)));
export function AudioReview() {
  const [access, setAccess] = useState<'checking' | 'ok' | 'denied'>('checking');
  const [items, setItems] = useState<Item[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [error, setError] = useState('');
  const [state, setState] = useState<Record<string, Mark>>({});
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Status | 'all' | 'candidates' | 'beginner' | 'held'>('beginner');
  const [shown, setShown] = useState(40);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setState(marks());
    fetch('/api/public/preview-check', {method: 'POST', headers: accessHeaders()}).then(r => {
      if (!r.ok) {setAccess('denied'); return;}
      setAccess('ok');
      return fetch(`${audioLibrary}/manifest.json`).then(m => m.json()).then((m: {items: Item[]; candidates?: Candidate[]}) => {setItems(m.items); setCandidates(m.candidates ?? []);});
    }).catch(() => setError('Could not load the recordings list.'));
  }, []);

  const rows = useMemo(() => {
    const sources = sourcesOf(), byText = new Map<string, Row>();
    const glyphs = new Set(letters.map(l => l.glyph));
    const bareTwins = new Set(items.filter(i => !/\s/.test(i.text) && marked.test(i.text)).map(i => i.text.replace(/[\u064B-\u065F\u0670]/g, '')));
    for (const i of items) {
      let row = byText.get(i.text);
      if (!row) {
        const word = !/\s/.test(i.text), ambiguous = word && !marked.test(i.text) && (bareTwins.has(i.text) || [...i.text].length <= 3);
        const [kind, priority] = glyphs.has(i.text) ? ['Letter', 0] : ambiguous ? ['Ambiguous word', 1] : word ? ['Word', 2] : sources.get(i.text)?.has('Sentences') ? ['Sentence', 3] : ['Story or lesson line', 4];
        row = {text: i.text, sources: [...(sources.get(i.text) ?? [])], kind, priority};
        byText.set(i.text, row);
      }
      if (i.rate === 1) row.normal = i; else row.slow = i;
    }
    // A word@line candidate gets its own row: same spelling, the reading of that one line.
    for (const c of candidates) {
      const group = notes[c.key]?.lines; // one reading for several lines, e.g. میں → مَیں
      const [word, line] = (group ? [c.key.split(' → ')[0], `${group.length} lines, e.g. ${group[0]}`] : c.key.split('@')) as [string, string?];
      const base = byText.get(word);
      if (!line) {if (base) base.candidate = c; continue;}
      byText.set(c.key, {text: c.key, ...(base?.normal ? {normal: base.normal} : {}), sources: base?.sources ?? [], kind: 'Word in context', priority: 1, candidate: c, line});
    }
    return [...byText.values()].sort((a, b) => Number(!a.candidate) - Number(!b.candidate) || a.priority - b.priority || a.text.localeCompare(b.text));
  }, [items, candidates]);

  const save = (text: string, change: Partial<Mark>) => setState(s => {
    const merged: Mark = {status: 'pending' as Status, ...s[text], ...change, at: Date.now()};
    // A mark other than Correct cancels an earlier Original/Candidate pick, so a recording can never be
    // both rejected and approved (a later Incorrect used to keep the candidate and export it).
    if (change.status && change.status !== 'correct' && !change.choice) delete merged.choice;
    const next = {...s, [text]: merged};
    writeReview(next);
    return next;
  });
  const statusOf = (text: string): Status => state[text]?.status ?? 'pending';
  const q = query.trim().toLowerCase();
  const visible = rows.filter(r => (filter === 'all' || (filter === 'beginner' ? beginnerHeld.has(r.text) : filter === 'held' ? held.has(r.text) : filter === 'candidates' ? !!r.candidate : statusOf(r.text) === filter)) && (!q || r.text.includes(query.trim()) || r.sources.some(s => s.toLowerCase().includes(q)) || r.kind.toLowerCase().includes(q)));
  const count = (s: Status) => rows.filter(r => statusOf(r.text) === s).length;
  const play = (file: string) => {const a = audio.current ?? (audio.current = new Audio()); a.src = `${audioLibrary}/${file}`; void a.play().catch(() => setError('This recording could not play.'));};
  const download = (name: string, data: unknown) => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], {type: 'application/json'}));
    const link = document.createElement('a'); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
  };
  // Chosen candidates become overrides (same files, nothing regenerated); typed corrections become new ones.
  const corrections = () => Object.fromEntries([
    ...rows.filter(r => r.candidate && state[r.text]?.choice === 'candidate' && state[r.text]?.status === 'correct').flatMap(r => (notes[r.candidate!.key]?.lines?.map(l => `${r.text.split(' → ')[0]}@${l}`) ?? [r.candidate!.key]).map(k => [k, notes[r.candidate!.key]?.recording ? {recording: notes[r.candidate!.key]!.recording} : {say: r.candidate!.say, ...(r.candidate!.voice !== defaultUrduVoice ? {voice: r.candidate!.voice} : {})}])),
    ...Object.entries(state).filter(([, m]) => m.status === 'incorrect' && m.say?.trim()).map(([text, m]) => [text, {say: m.say!.trim(), ...(m.note ? {note: m.note} : {})}]),
  ]);
  const exportCorrections = () => download('pronunciation-overrides.json', corrections());
  // For sending approvals to the developer in chat: the same entries as the export, as text.
  const copyCorrections = () => navigator.clipboard.writeText(JSON.stringify({overrides: corrections(), held: Object.fromEntries(Object.entries(state).filter(([k]) => held.has(k)))}, null, 1)).then(() => setError(`Copied ${Object.keys(corrections()).length} corrections. Paste them to the developer.`), () => setError('Copying failed; use Export corrections instead.'));
  const choose = (r: Row, choice: Choice) => save(r.text, {choice, status: choice === 'neither' ? 'incorrect' : 'correct'});
  const importReview = (file?: File) => file?.text().then(t => {
    const incoming = JSON.parse(t) as Record<string, Mark>;
    setState(s => {const next = mergeReview(s, incoming); writeReview(next); return next;}); // an older export cannot undo newer marks
  }).catch(() => setError('That file is not a review export.'));

  if (access === 'checking') return <p className="audio-review-note">Checking tester access…</p>;
  if (access === 'denied') return <p className="audio-review-note">This page is for testers. Enter the tester access code under Practise → Tester access, then open it again.</p>;
  return <div className="audio-review">
    <h1>Audio review</h1>
    <p className="audio-review-note">{rows.length} texts · {items.length} recordings · <strong>{count('correct')}</strong> correct · <strong>{count('incorrect')}</strong> incorrect · <strong>{count('pending')}</strong> pending. Marks are saved on this device only; export them to share.</p>
    {error && <p role="alert" className="audio-review-note">{error}</p>}
    <div className="audio-review-tools">
      <Input type="search" placeholder="Search Urdu, lesson, story or kind" value={query} onChange={e => {setQuery(e.target.value); setShown(40);}} aria-label="Search recordings"/>
      <select className="native-select" value={filter} onChange={e => {setFilter(e.target.value as Status | 'all' | 'candidates' | 'beginner' | 'held'); setShown(40);}} aria-label="Show">
        <option value="beginner">Held: beginner lessons 1–22 ({beginnerHeld.size})</option><option value="held">Held: all ({held.size})</option><option value="candidates">With a candidate</option><option value="pending">Pending</option><option value="incorrect">Incorrect</option><option value="correct">Correct</option><option value="all">All</option>
      </select>
      <Button variant="outline" onClick={exportCorrections}><Download/>Export corrections</Button>
      <Button variant="outline" onClick={copyCorrections}><Copy/>Copy corrections</Button>
      <Button variant="outline" onClick={() => download('alif-audio-review.json', state)}><Download/>Export review</Button>
      <label className="audio-review-import"><Upload size={16}/>Import review<input type="file" accept="application/json" onChange={e => importReview(e.target.files?.[0])}/></label>
    </div>
    <ul className="audio-review-list">
      {visible.slice(0, shown).map(r => {const m = state[r.text]; return <li key={r.text}>
        <div className="audio-review-head">
          <span lang="ur" dir="rtl" className="urdu audio-review-text">{r.line ? r.text.split(/@| → /)[0] : r.text}</span>
          {r.line && <small>In the line <span lang="ur" dir="rtl">{r.line}</span></small>}
          <small>{r.kind}{r.sources.length ? ` · ${r.sources.slice(0, 3).join(' · ')}${r.sources.length > 3 ? ` +${r.sources.length - 3}` : ''}` : ''}</small>
          {(r.normal?.say || r.normal?.voice) && <small>Now spoken as <span lang="ur">{r.normal.say ?? r.text}</span>{r.normal.voice ? ` (${r.normal.voice})` : ''}</small>}
        </div>
        <div className="audio-review-actions">
          {r.normal && <Button size="sm" variant="secondary" onClick={() => play(r.normal!.file)} aria-label={`Play ${r.text}`}><Play/>Normal</Button>}
          {r.slow && <Button size="sm" variant="secondary" onClick={() => play(r.slow!.file)} aria-label={`Play ${r.text} slowly`}><Play/>Slow</Button>}
          {(['correct', 'incorrect', 'pending'] as Status[]).map(s => <Button key={s} size="sm" variant={statusOf(r.text) === s ? 'learn' : 'outline'} aria-pressed={statusOf(r.text) === s} onClick={() => save(r.text, {status: s})}>{s[0]!.toUpperCase() + s.slice(1)}</Button>)}
        </div>
        {r.candidate && <div className="audio-review-compare">
          <small>Candidate: <span lang="ur" dir="rtl" className="urdu">{r.candidate.say}</span>{notes[r.candidate.key]?.note ? ` — ${notes[r.candidate.key]!.note}` : ''}</small>
          {notes[r.candidate.key]?.check && <small className="audio-review-flag">Check: {notes[r.candidate.key]!.check}</small>}
          <div className="audio-review-actions">
            {r.normal && <Button size="sm" variant="secondary" onClick={() => play(r.normal!.file)} aria-label={`Play original ${r.text}`}><Play/>Original</Button>}
            <Button size="sm" variant="secondary" onClick={() => play(r.candidate!.file)} aria-label={`Play candidate ${r.candidate.say}`}><Play/>Candidate</Button>
            {(['original', 'candidate', 'neither'] as Choice[]).map(c => <Button key={c} size="sm" variant={state[r.text]?.choice === c ? 'learn' : 'outline'} aria-pressed={state[r.text]?.choice === c} onClick={() => choose(r, c)}>{c === 'neither' ? 'Neither is right' : `${c[0]!.toUpperCase() + c.slice(1)} is better`}</Button>)}
          </div>
        </div>}
        {statusOf(r.text) === 'incorrect' && <div className="audio-review-fix">
          <Input lang="ur" dir="rtl" placeholder="Corrected narration text, with diacritics" aria-label={`Corrected narration for ${r.text}`} value={m?.say ?? ''} onChange={e => save(r.text, {say: e.target.value})}/>
          <Input placeholder="Note (what was wrong)" aria-label={`Note for ${r.text}`} value={m?.note ?? ''} onChange={e => save(r.text, {note: e.target.value})}/>
        </div>}
      </li>;})}
    </ul>
    {visible.length > shown && <Button variant="outline" onClick={() => setShown(n => n + 40)}>Show more ({visible.length - shown} left)</Button>}
  </div>;
}
