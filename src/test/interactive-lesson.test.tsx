// Phase 2 slices 1-2: look-alike options, mistake explanations, the mastery record,
// and the interactive letter lesson (instant checking, pacing, mistakes coming back).
import {act,cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import type {ReactNode} from 'react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {initialProgress,lessons,letters,normalizeProgress,type Progress} from '@/lib/learning';
import {seedOf} from '@/lib/quiz';
import {explainMistake,families,findOptions,markOf,markText} from '@/lib/letter-marks';
import {levelOf,normalizeSkills,recordAttempt,logLimit} from '@/lib/mastery';
import {ProgressProvider,progressKey} from '@/lib/progress';
import {LetterLesson} from '@/components/alif/letter-lesson';
import {resumeKey} from '@/lib/lesson-resume';

// Sound playback is driven by hand: a test says when audio really started or failed.
const audio=vi.hoisted(()=>({starts:0,failures:0,listeners:new Set<()=>void>()}));
const emit=()=>audio.listeners.forEach(l=>l());
vi.mock('@/lib/urdu-audio',()=>({initializeUrduAudio:vi.fn(),subscribeUrduAudio:(l:()=>void)=>{audio.listeners.add(l);return()=>{audio.listeners.delete(l);};},getUrduAudioStatus:vi.fn(()=>'ready'),getServerAudioStatus:vi.fn(()=>'ready'),playUrduAudio:vi.fn(()=>'started'),stopUrduAudio:vi.fn(),primeUrduRecording:vi.fn(),isUrduAudioPlaying:vi.fn(()=>false),
 getAudioStarts:()=>audio.starts,getAudioFailures:()=>audio.failures,reportAudioUnavailable:()=>{audio.failures++;emit();}}));
vi.mock('canvas-confetti',()=>({default:vi.fn()}));
vi.mock('@tanstack/react-router',async orig=>({...(await orig<object>()),Link:({children,to:_to,params:_p,...rest}:{children:ReactNode;to:string;params?:unknown})=>{void _to;void _p;return <a {...rest}>{children}</a>;}}));

const idx=(g:string)=>letters.findIndex(l=>l.glyph===g);
afterEach(()=>{cleanup();localStorage.clear();vi.useRealTimers();audio.starts=0;audio.failures=0;});

describe('letter marks',()=>{
 it('describes every letter in the alphabet',()=>{
  for(const l of letters)expect(markOf[l.glyph],l.glyph).toBeDefined();
 });
 it('gives letters of one shape family different marks, so a mix-up can always be explained',()=>{
  for(const f of families)expect(new Set(f.map(g=>markOf[g])).size,f.join(' ')).toBe(f.length);
 });
 it('has every mark phrase in all six languages',()=>{
  for(const m of Object.values(markText))for(const lang of ['en','hi','ar','bn','es','ur'] as const)expect(m[lang]).toBeTruthy();
 });
});

describe('find options',()=>{
 const lesson2=[idx('ت'),idx('ٹ'),idx('ث')];
 it('puts the target among same-shape look-alikes, this lesson first',()=>{
  const o=findOptions(idx('ت'),lesson2,7);
  expect(o).toHaveLength(4);expect(new Set(o).size).toBe(4);expect(o.filter(x=>x===idx('ت'))).toHaveLength(1);
  expect(o).toContain(idx('ٹ'));expect(o).toContain(idx('ث'));
 });
 it('spreads the right answer over all four slots across the course',()=>{
  const used=new Set<number>();lessons.forEach((g,d)=>g.forEach(l=>{used.add(findOptions(l,g,seedOf(d+1,l,1)).indexOf(l));used.add(findOptions(l,g,seedOf(d+1,l,7)).indexOf(l));}));
  expect([...used].sort()).toEqual([0,1,2,3]);
 });
 it('is deterministic and always has four different options for every letter',()=>{
  expect(findOptions(5,lesson2,3)).toEqual(findOptions(5,lesson2,3));
  letters.forEach((_,i)=>{const o=findOptions(i,[i],i);expect(new Set(o).size,letters[i]!.glyph).toBe(4);expect(o).toContain(i);});
 });
});

describe('mistake explanations',()=>{
 it('names the dots when the letters share a shape',()=>{
  const m=explainMistake(idx('ت'),idx('ب'),'look');
  expect(m.kind).toBe('dots');
  expect(m.text.en).toBe("That's ب (Be): 1 dot below. Te (ت) has 2 dots above.");
  expect(m.text.ur).toContain('اوپر دو نقطے');
 });
 it('falls back to the target mark for different shapes, and to the sound when listening',()=>{
  expect(explainMistake(idx('ت'),idx('چ'),'look').kind).toBe('other');
  const s=explainMistake(idx('ت'),idx('چ'),'listen');
  expect(s.kind).toBe('sound');expect(s.text.en).toContain('“ch”');
 });
 it('leaves no unfilled placeholder in any language',()=>{
  for(const [a,b] of [['ت','ب'],['ج','چ'],['ک','گ'],['ا','ن']] as const)for(const mode of ['look','listen'] as const){
   const m=explainMistake(idx(a),idx(b),mode);for(const v of Object.values(m.text))expect(v).not.toMatch(/[{}]/);
  }
 });
});

describe('mastery record',()=>{
 it('counts first tries, wrong taps, hints, kinds and schedules the next revision',()=>{
  let s=recordAttempt(undefined,'letter:ت',{kind:'find',wrong:0,hints:0},'2026-12-20');
  expect(s['letter:ت']).toMatchObject({n:1,first:1,wrong:0,hints:0,kinds:['find'],box:2,due:'2026-12-22'});
  s=recordAttempt(s,'letter:ت',{kind:'listen',wrong:2,hints:1},'2026-12-21');
  expect(s['letter:ت']).toMatchObject({n:2,first:1,wrong:2,hints:1,kinds:['find','listen'],box:1,due:'2026-12-22'});
 });
 it('keeps the history bounded',()=>{
  let s=recordAttempt(undefined,'x',{kind:'find',wrong:0,hints:0},'2026-12-01');
  for(let d=2;d<=28;d++)s=recordAttempt(s,'x',{kind:'find',wrong:0,hints:0},`2026-12-${String(d).padStart(2,'0')}`);
  expect(s['x']!.log).toHaveLength(logLimit);
 });
 it('needs right first tries on three days, in two kinds of exercise, for mastery',()=>{
  let s=recordAttempt(undefined,'x',{kind:'find',wrong:0,hints:0},'2026-12-01');
  expect(levelOf(s['x'])).toBe(1);
  s=recordAttempt(s,'x',{kind:'listen',wrong:0,hints:0},'2026-12-01');
  expect(levelOf(s['x'])).toBe(2); // familiar, but only one day so far
  s=recordAttempt(s,'x',{kind:'find',wrong:0,hints:0},'2026-12-02');
  s=recordAttempt(s,'x',{kind:'listen',wrong:0,hints:0},'2026-12-04');
  expect(levelOf(s['x'])).toBe(3);
  s=recordAttempt(s,'x',{kind:'find',wrong:1,hints:0},'2026-12-05');
  expect(levelOf(s['x'])).toBe(2); // a fresh mistake drops it back
  expect(levelOf(undefined)).toBe(0);
 });
 it('does not count merely attempting a second exercise type towards mastery',()=>{
  // Right first time in "find" on four days; "listen" attempted once, but only after a mistake.
  let s=recordAttempt(undefined,'x',{kind:'find',wrong:0,hints:0},'2026-12-01');
  s=recordAttempt(s,'x',{kind:'listen',wrong:1,hints:0},'2026-12-01');
  for(const d of ['02','03','04'])s=recordAttempt(s,'x',{kind:'find',wrong:0,hints:0},`2026-12-${d}`);
  expect(s['x']!.kinds).toEqual(['find','listen']);
  expect(levelOf(s['x'])).toBe(2);
  // One right-first-time listening answer on another day makes the evidence complete.
  s=recordAttempt(s,'x',{kind:'listen',wrong:0,hints:0},'2026-12-05');
  expect(levelOf(s['x'])).toBe(3);
 });
 it('classifies a record saved before this rule from its history alone',()=>{
  const saved={n:5,first:4,wrong:1,hints:0,kinds:['find','listen'],box:3,due:'2026-12-09',log:['2026-12-01|find|1|0|0','2026-12-01|listen|0|1|0','2026-12-02|find|1|0|0','2026-12-03|find|1|0|0','2026-12-04|find|1|0|0']};
  const n=normalizeProgress({...initialProgress,skills:{'letter:ت':saved}});
  expect(n.skills?.['letter:ت']).toEqual(saved);
  expect(levelOf(n.skills?.['letter:ت'])).toBe(2);
 });
 it('keeps valid records in saved progress, drops damaged ones, and leaves old saves unchanged',()=>{
  const good=recordAttempt(undefined,'letter:ب',{kind:'match',wrong:1,hints:0},'2026-12-20');
  const n=normalizeProgress({...initialProgress,skills:{...good,bad:{n:'x'},'letter:پ':{due:'nope'}}});
  expect(n.skills).toEqual(good);
  expect(normalizeSkills({x:{due:'2026-12-20',log:['junk','2026-12-20|find|1|0|0'],kinds:['find','fly'],n:-3,box:9}})).toEqual({x:{n:0,first:0,wrong:0,hints:0,kinds:['find'],box:5,due:'2026-12-20',log:['2026-12-20|find|1|0|0']}});
  const old={...initialProgress,language:'en' as const,xp:10};
  expect('skills' in normalizeProgress(old)).toBe(false);
 });
});

describe('interactive letter lesson',()=>{
 const seed=(p:Partial<Progress>={})=>{localStorage.removeItem(resumeKey);localStorage.setItem(progressKey,JSON.stringify({...initialProgress,language:'en',placement:'beginner',planStart:1,completed:[1],tasks:['lesson-1'],learner:'child',...p}));};
 const lesson2=[idx('ت'),idx('ٹ'),idx('ث')];
 beforeEach(()=>{localStorage.setItem('alif-auto-continue','1');});
 const start=async()=>{render(<ProgressProvider><LetterLesson day={2} indices={lesson2}/></ProgressProvider>);await act(async()=>{});fireEvent.click(screen.getByRole('button',{name:/Find Te/}));};
 const tile=(g:string)=>screen.getAllByRole('button').find(b=>b.textContent===g)!;

 it('checks a tap at once and explains a wrong one without moving on',async()=>{
  seed();vi.useFakeTimers({shouldAdvanceTime:true});await start();
  fireEvent.click(tile('ٹ'));
  expect(screen.getByRole('status').textContent).toContain('a small ط on top. Te (ت) has 2 dots above.');
  expect(screen.queryByRole('button',{name:/Continue/})).toBeNull();
  fireEvent.click(tile('ت'));
  expect(screen.getByRole('status').textContent).toContain('ت is Te: 2 dots above.');
  await act(async()=>{vi.advanceTimersByTime(5000);});
  // After a mistake the learner reads the explanation and continues when ready.
  expect(screen.getByRole('button',{name:/Continue/})).toBeTruthy();
  expect(screen.getByText(/Can you find Te/)).toBeTruthy();
 });

 it('moves on by itself after a clean first try, unless auto-continue is off',async()=>{
  seed();vi.useFakeTimers({shouldAdvanceTime:true});await start();
  fireEvent.click(tile('ت'));
  await act(async()=>{vi.advanceTimersByTime(2500);});
  expect(screen.getByText(/Which letter makes this sound/)).toBeTruthy();
  cleanup();localStorage.setItem('alif-auto-continue','0');seed();await start();
  fireEvent.click(tile('ت'));
  await act(async()=>{vi.advanceTimersByTime(5000);});
  expect(screen.getByText(/Can you find Te/)).toBeTruthy();
 });

 it('a refresh or a closed tab reopens the lesson at the same step',async()=>{
  seed();await start();
  fireEvent.click(tile('ث'));fireEvent.click(tile('ت'));
  fireEvent.click(screen.getByRole('button',{name:/Continue/}));
  await act(async()=>{});
  expect(screen.getByText(/Which letter makes this sound/)).toBeTruthy();
  cleanup();
  render(<ProgressProvider><LetterLesson day={2} indices={lesson2}/></ProgressProvider>);await act(async()=>{});
  expect(screen.getByText(/Which letter makes this sound/)).toBeTruthy();
  expect(screen.queryByRole('button',{name:/Find Te/})).toBeNull();
 });

 it('records the attempt in saved progress',async()=>{
  seed();await start();
  fireEvent.click(tile('ث'));fireEvent.click(tile('ت'));
  await act(async()=>{});
  const saved=JSON.parse(localStorage.getItem(progressKey)!) as Progress;
  expect(saved.skills?.['letter:ت']).toMatchObject({n:1,first:0,wrong:1,kinds:['find']});
 });

 it('gives the match game a tap-only path and explains a wrong pair',async()=>{
  seed();render(<ProgressProvider><LetterLesson day={2} indices={[idx('ب'),idx('پ')]}/></ProgressProvider>);await act(async()=>{});
  // Walk to the match step with Continue only (auto-continue on, but each step answered after a mistake-free click).
  localStorage.setItem('alif-auto-continue','0');
  const go=()=>fireEvent.click(screen.getByRole('button',{name:/Continue|Find/}));
  for(const g of ['ب','پ']){go();fireEvent.click(tile(g));go();
   const right=screen.getAllByRole('button').filter(b=>b.getAttribute('lang')==='ur');fireEvent.click(right.find(b=>b.textContent===g)!);go();}
  expect(screen.getByText(/Match each letter to its name/)).toBeTruthy();
  fireEvent.click(tile('ب'));fireEvent.click(screen.getByRole('button',{name:/Pe/}));
  expect(within(screen.getByRole('status')).getByText(/ب is Be, not Pe/)).toBeTruthy();
  // A matched pair is finished: tapping it again selects nothing.
  fireEvent.click(tile('ب'));fireEvent.click(screen.getByRole('button',{name:/^Be/}));
  expect(tile('ب').getAttribute('aria-disabled')).toBe('true');
  fireEvent.click(tile('ب'));expect(tile('ب').getAttribute('aria-pressed')).toBe('false');
 });
 const toListen=async()=>{localStorage.setItem('alif-auto-continue','0');seed();await start();fireEvent.click(tile('ت'));fireEvent.click(screen.getByRole('button',{name:/Continue/}));expect(screen.getByText(/Which letter makes this sound/)).toBeTruthy();};
 const saved=()=>(JSON.parse(localStorage.getItem(progressKey)!) as Progress).skills?.['letter:ت'];

 it('records a listening check only when sound really played',async()=>{
  await toListen();
  act(()=>{audio.starts++;emit();});
  fireEvent.click(tile('ت'));await act(async()=>{});
  expect(saved()?.kinds).toEqual(['find','listen']);
 });

 it('explains when sound cannot play, keeps practice open, and records nothing',async()=>{
  vi.useFakeTimers({shouldAdvanceTime:true});
  localStorage.setItem('alif-auto-continue','1');await toListen();
  act(()=>{audio.failures++;emit();});
  expect(screen.getByText(/Sound isn’t playing on this device. The sound is written “t”.*won’t count as a listening check/)).toBeTruthy();
  fireEvent.click(tile('ت'));
  await act(async()=>{vi.advanceTimersByTime(5000);});
  expect(saved()?.kinds).toEqual(['find']); // the find answer only
  expect(screen.getByText(/Which letter makes this sound/)).toBeTruthy(); // no automatic move without sound
  expect(screen.getByRole('button',{name:/Continue/})).toBeTruthy();
 });

 it('ignores taps on finished tiles and records each answer once',async()=>{
  localStorage.setItem('alif-auto-continue','0');seed();await start();
  fireEvent.click(tile('ث'));fireEvent.click(tile('ث'));fireEvent.click(tile('ت'));fireEvent.click(tile('ت'));fireEvent.click(tile('ٹ'));
  await act(async()=>{});
  expect(saved()).toMatchObject({n:1,wrong:1});
  expect(tile('ث').getAttribute('aria-disabled')).toBe('true');expect(tile('ت').getAttribute('aria-disabled')).toBe('true');
  expect(screen.getByRole('status').textContent).toContain('ت is Te');
 });

 it('puts focus on the new prompt after an automatic move',async()=>{
  seed();vi.useFakeTimers({shouldAdvanceTime:true});await start();
  fireEvent.click(tile('ت'));
  await act(async()=>{vi.advanceTimersByTime(2500);});
  expect(document.activeElement?.textContent).toMatch(/Which letter makes this sound/);
 });
});
