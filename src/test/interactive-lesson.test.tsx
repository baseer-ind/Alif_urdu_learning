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

vi.mock('@/lib/urdu-audio',()=>({initializeUrduAudio:vi.fn(),subscribeUrduAudio:vi.fn(()=>()=>{}),getUrduAudioStatus:vi.fn(()=>'ready'),getServerAudioStatus:vi.fn(()=>'ready'),playUrduAudio:vi.fn(()=>'started'),stopUrduAudio:vi.fn(),primeUrduRecording:vi.fn(),isUrduAudioPlaying:vi.fn(()=>false)}));
vi.mock('canvas-confetti',()=>({default:vi.fn()}));
vi.mock('@tanstack/react-router',async orig=>({...(await orig<object>()),Link:({children,to:_to,params:_p,...rest}:{children:ReactNode;to:string;params?:unknown})=>{void _to;void _p;return <a {...rest}>{children}</a>;}}));

const idx=(g:string)=>letters.findIndex(l=>l.glyph===g);
afterEach(()=>{cleanup();localStorage.clear();vi.useRealTimers();});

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
 const seed=(p:Partial<Progress>={})=>localStorage.setItem(progressKey,JSON.stringify({...initialProgress,language:'en',placement:'beginner',planStart:1,completed:[1],tasks:['lesson-1'],learner:'child',...p}));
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

 it('records the attempt in saved progress',async()=>{
  seed();await start();
  fireEvent.click(tile('ث'));fireEvent.click(tile('ت'));
  await act(async()=>{});
  const saved=JSON.parse(localStorage.getItem(progressKey)!) as Progress;
  expect(saved.skills?.['letter:ت']).toMatchObject({n:1,first:0,wrong:1,kinds:['find']});
 });

 it('gives the match game a tap-only path and explains a wrong pair',async()=>{
  seed();render(<ProgressProvider><LetterLesson day={2} indices={[idx('ت'),idx('ٹ')]}/></ProgressProvider>);await act(async()=>{});
  // Walk to the match step with Continue only (auto-continue on, but each step answered after a mistake-free click).
  localStorage.setItem('alif-auto-continue','0');
  const go=()=>fireEvent.click(screen.getByRole('button',{name:/Continue|Find/}));
  for(const g of ['ت','ٹ']){go();fireEvent.click(tile(g));go();
   const right=screen.getAllByRole('button').filter(b=>b.getAttribute('lang')==='ur');fireEvent.click(right.find(b=>b.textContent===g)!);go();}
  expect(screen.getByText(/Match each letter to its name/)).toBeTruthy();
  fireEvent.click(tile('ت'));fireEvent.click(screen.getByRole('button',{name:/Tte/}));
  expect(within(screen.getByRole('status')).getByText(/ت is Te, not Tte/)).toBeTruthy();
 });
});
