// Phase 1 regressions: quiz answer positions, same-sound distractors, the lesson
// XP message, progress protection and Urdu language attributes.
import {act,cleanup,renderHook,waitFor} from '@testing-library/react';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {letters,initialProgress,type Progress} from '@/lib/learning';
import {curriculum,type Item} from '@/lib/curriculum';
import {acceptsLetter,arrange,glossOptions,letterQuestion,seedOf,soundKey} from '@/lib/quiz';
import {backupKey,loadProgress,ProgressProvider,progressKey,saveProgress,unreadablePrefix,useProgress} from '@/lib/progress';
import {useFinish} from '@/lib/lesson-finish';
import {dictationChoices} from '@/lib/plan';
import {steps} from '@/lib/placement';

vi.mock('@/lib/urdu-audio',()=>({initializeUrduAudio:vi.fn(),subscribeUrduAudio:vi.fn(()=>()=>{}),getUrduAudioStatus:vi.fn(()=>'ready'),getServerAudioStatus:vi.fn(()=>'ready'),playUrduAudio:vi.fn(()=>'started'),stopUrduAudio:vi.fn(),primeUrduRecording:vi.fn()}));
vi.mock('canvas-confetti',()=>({default:vi.fn()}));
beforeEach(()=>{localStorage.clear();});
afterEach(()=>{cleanup();vi.restoreAllMocks();});

const letterLessons=curriculum.map((d,i)=>({d,lesson:i+1})).filter(({d})=>d.kind==='letters') as {d:{kind:'letters';letters:number[]};lesson:number}[];
const glossLessons=curriculum.map((d,i)=>({d,lesson:i+1})).filter(({d})=>d.kind!=='letters') as {d:{items:Item[]};lesson:number}[];

describe('letter quiz',()=>{
 it('never offers a second letter with the same sound, for every letter and many seeds',()=>{
  letters.forEach((target,i)=>{for(let seed=0;seed<60;seed++){
   const q=letterQuestion(i,seed);
   expect(q.options).toHaveLength(3);expect(new Set(q.options).size).toBe(3);
   expect(q.options[q.answer]).toBe(i);
   const sameSound=q.options.filter(o=>soundKey(letters[o]!)===soundKey(target));
   expect(sameSound,`${target.glyph} seed ${seed}`).toEqual([i]);
   expect(q.options.map((_,k)=>acceptsLetter(q,k)).filter(Boolean)).toHaveLength(1);
  }});
 });
 it('the old ambiguous cases are fixed: س without ص or ث, ض without ز ذ ظ',()=>{
  const seen=(glyph:string)=>letters.findIndex(l=>l.glyph===glyph);
  for(let seed=0;seed<60;seed++){
   const s=letterQuestion(seen('س'),seed).options.map(o=>letters[o]!.glyph);expect(s).not.toContain('ص');expect(s).not.toContain('ث');
   const z=letterQuestion(seen('ض'),seed).options.map(o=>letters[o]!.glyph);for(const g of ['ز','ذ','ظ'])expect(z).not.toContain(g);
  }
 });
 it('accepts any letter with the target sound where one is offered',()=>{
  const sin=letters.findIndex(l=>l.glyph==='س');const suad=letters.findIndex(l=>l.glyph==='ص');const be=letters.findIndex(l=>l.glyph==='ب');
  const q={target:sin,options:[be,suad,sin],answer:2};
  expect(acceptsLetter(q,2)).toBe(true);expect(acceptsLetter(q,1)).toBe(true);expect(acceptsLetter(q,0)).toBe(false);expect(acceptsLetter(q,7)).toBe(false);
 });
 it('puts the correct letter in every position across the course, not always first',()=>{
  const positions=letterLessons.flatMap(({d,lesson})=>d.letters.map((index,step)=>letterQuestion(index,seedOf(lesson,step)).answer));
  expect(new Set(positions)).toEqual(new Set([0,1,2]));
  expect(positions.filter(p=>p===0).length).toBeLessThan(positions.length*0.6);
 });
 it('is deterministic: the same lesson step always lays out the same way',()=>{
  expect(letterQuestion(12,seedOf(5,0))).toEqual(letterQuestion(12,seedOf(5,0)));
 });
});

describe('word and sentence quiz options',()=>{
 it('has exactly one correct option, in every position across the course',()=>{
  const positions:number[]=[];
  for(const {d,lesson} of glossLessons)d.items.forEach((_,step)=>{
   const opts=glossOptions(d.items,step,lesson);
   expect(opts.filter(o=>o.correct)).toHaveLength(1);
   expect(new Set(opts.map(o=>o.gloss.en)).size,`lesson ${lesson} step ${step}`).toBe(opts.length);
   if(opts.length===3)positions.push(opts.findIndex(o=>o.correct));
  });
  expect(new Set(positions)).toEqual(new Set([0,1,2]));
 });
 it('arrange places the answer at every slot as the seed changes',()=>{
  const slots=new Set([0,1,2,3,4,5].map(seed=>arrange('right',['a','b'],seed).answer));expect(slots).toEqual(new Set([0,1,2]));
 });
});

describe('other quizzes keep varied answer positions',()=>{
 it('placement questions do not always put the answer first',()=>{
  const positions=steps.flatMap(s=>s.questions.map(q=>q.options.findIndex(o=>o.correct)));
  expect(new Set(positions).size).toBeGreaterThan(1);
 });
 it('dictation spellings put the real word in every position over the days',()=>{
  const word='دودھ';const positions=new Set(Array.from({length:30},(_,day)=>dictationChoices(word,day+1).indexOf(word)));
  expect(positions.size).toBeGreaterThan(1);
 });
});

describe('lesson finish XP',()=>{
 it('reports +50 on the first finish and +0 on a repeat',async()=>{
  const {result}=renderHook(()=>({finish:useFinish(5),learning:useProgress()}),{wrapper:ProgressProvider});
  await waitFor(()=>expect(result.current.learning.ready).toBe(true));
  let earned=-1;act(()=>{earned=result.current.finish.finish();});expect(earned).toBe(50);expect(result.current.learning.progress.xp).toBe(50);
  act(()=>{earned=result.current.finish.finish();});expect(earned).toBe(0);expect(result.current.learning.progress.xp).toBe(50);
 });
});

// A Storage stand-in whose methods can be made to fail.
class FakeStorage implements Storage {
 data=new Map<string,string>();failWrites=false;failReads=false;failKeys:string[]=[];
 get length(){return this.data.size;}
 key(i:number){return [...this.data.keys()][i]??null;}
 getItem(k:string){if(this.failReads)throw new DOMException('blocked','SecurityError');return this.data.get(k)??null;}
 setItem(k:string,v:string){if(this.failWrites||this.failKeys.some(p=>k.startsWith(p)))throw new DOMException('full','QuotaExceededError');this.data.set(k,v);}
 removeItem(k:string){this.data.delete(k);}
 clear(){this.data.clear();}
}
// Object.keys(storage) must list saved keys, as it does for the browser's localStorage.
const fake=()=>{const s=new FakeStorage();return new Proxy(s,{ownKeys:t=>[...t.data.keys()],getOwnPropertyDescriptor:(t,k)=>typeof k==='string'&&t.data.has(k)?{enumerable:true,configurable:true,value:t.data.get(k)}:undefined}) as FakeStorage;};
const saved:Progress={...initialProgress,language:'en',placement:'beginner',xp:250,completed:[1,2,3],tasks:['lesson-1','lesson-2','lesson-3'],dates:['2026-12-01']};

describe('progress protection',()=>{
 it('loads readable progress as before (existing saves keep working)',()=>{
  const s=fake();s.setItem(progressKey,JSON.stringify(saved));
  const r=loadProgress(s);expect(r.storageOk).toBe(true);expect(r.restoredFromBackup).toBe(false);expect(r.progress?.xp).toBe(250);
 });
 it('restores damaged progress from the backup and sets the damaged copy aside',()=>{
  const s=fake();s.setItem(progressKey,'{"language":"en","xp":25');s.setItem(backupKey,JSON.stringify(saved));
  const r=loadProgress(s);
  expect(r.progress?.xp).toBe(250);expect(r.progress?.completed).toEqual([1,2,3]);expect(r.restoredFromBackup).toBe(true);
  const kept=[...s.data].filter(([k])=>k.startsWith(unreadablePrefix));expect(kept.map(([,v])=>v)).toEqual(['{"language":"en","xp":25']);
 });
 it('never throws damaged data away, even with no backup, and keeps only one copy of it',()=>{
  const s=fake();s.setItem(progressKey,'not json');
  expect(loadProgress(s).progress).toBeNull();loadProgress(s);
  expect([...s.data].filter(([k])=>k.startsWith(unreadablePrefix)).map(([,v])=>v)).toEqual(['not json']);
 });
 it('treats storage as unusable when the damaged copy cannot be set aside, so nothing overwrites it',()=>{
  const s=fake();s.setItem(progressKey,'not json');s.failKeys=[unreadablePrefix];
  const r=loadProgress(s);expect(r.storageOk).toBe(false);expect(s.data.get(progressKey)).toBe('not json');
 });
 it('reports blocked storage on read or write',()=>{
  const r1=fake();r1.failReads=true;expect(loadProgress(r1).storageOk).toBe(false);
  const r2=fake();r2.failWrites=true;expect(loadProgress(r2).storageOk).toBe(false);
 });
 it('saves the main copy and the backup together, and reports a failed save',()=>{
  const s=fake();expect(saveProgress(s,saved)).toBe(true);
  expect(JSON.parse(s.data.get(progressKey)!).xp).toBe(250);expect(s.data.get(backupKey)).toBe(s.data.get(progressKey));
  s.failWrites=true;expect(saveProgress(s,{...saved,xp:300})).toBe(false);expect(JSON.parse(s.data.get(progressKey)!).xp).toBe(250);
 });
 it('the app restores from backup on load and keeps saving',async()=>{
  localStorage.setItem(progressKey,'{broken');localStorage.setItem(backupKey,JSON.stringify(saved));
  const {result}=renderHook(()=>useProgress(),{wrapper:ProgressProvider});
  await waitFor(()=>expect(result.current.ready).toBe(true));
  expect(result.current.progress.xp).toBe(250);expect(result.current.storageOk).toBe(true);
  await waitFor(()=>expect(JSON.parse(localStorage.getItem(progressKey)!).xp).toBe(250));
  expect(Object.keys(localStorage).filter(k=>k.startsWith(unreadablePrefix)).map(k=>localStorage.getItem(k))).toEqual(['{broken']);
 });
 it('the app flags storage as unavailable when the browser blocks it',async()=>{
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new DOMException('blocked','SecurityError');});
  const {result}=renderHook(()=>useProgress(),{wrapper:ProgressProvider});
  await waitFor(()=>expect(result.current.ready).toBe(true));expect(result.current.storageOk).toBe(false);
 });
});

describe('Urdu language attributes',()=>{
 it('every element styled as Urdu text is marked lang="ur"',()=>{
  const dirs=['src/routes','src/components/alif'];const files=dirs.flatMap(d=>readdirSync(d,{recursive:true}).map(String).filter(f=>f.endsWith('.tsx')).map(f=>join(d,f)));
  const missing:string[]=[];
  for(const f of files){const src=readFileSync(f,'utf8');const re=/className=("([^"]*)"|\{`([^`]*)`\})/g;let m:RegExpExecArray|null;
   while((m=re.exec(src))){const cls=(m[2]??m[3]!.replace(/\$\{[^}]*\}/g,'')).split(/\s+/);if(!cls.includes('urdu'))continue;
    const tagStart=src.lastIndexOf('<',m.index);const tagEnd=src.indexOf('>',m.index);if(!/\blang=/.test(src.slice(tagStart,tagEnd)))missing.push(`${f}: ${m[0].slice(0,60)}`);}}
  expect(missing).toEqual([]);
 });
});
