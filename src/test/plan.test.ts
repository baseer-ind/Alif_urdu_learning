import {describe,it,expect} from 'vitest';
import {plan,planDays,partDays,dayComplete,dayUnlocked,currentDay,daysDone,partComplete,activityDone,dayTask,planDayOfLesson,romanMode,awardDayTask,lessonOpen,dictationChoices,storyCheckSentences,creditEarlierDays,planCreditTask} from '@/lib/plan';
import {initialProgress,totalLessons,challengeLessons,certificateTask,type Progress} from '@/lib/learning';
import {seededAudioTexts} from '@/lib/urdu-tts-content';
import {storyTask,stories} from '@/lib/stories';
import {planDay,personalize,skillOf,understandTask,choicesFor} from '@/lib/plan';
import {withheld} from '@/lib/pronunciation';
import {buildPool,formQuestions} from '@/lib/joining';
import {curriculum,type Item} from '@/lib/curriculum';
import {recordAttempt} from '@/lib/mastery';

const learner = (patch:Partial<Progress>={}):Progress => ({...initialProgress,language:'en',placement:'beginner',...patch});
const lessonsOf = (d:typeof plan[number]) => d.activities.flatMap(a=>a.kind==='lesson'?[a.lesson]:[]);
// Everything a learner does on a day, as progress.
function finishDay(p:Progress,day:number):Progress {
 const d=plan[day-1]!;let next=p;
 for(const a of d.activities){
  if(a.kind==='lesson')next={...next,completed:[...next.completed,a.lesson]};
  else if(a.kind==='story')next=awardDayTask(next,dayTask(day,'story'),20);
  else if(a.kind==='understand')next=awardDayTask(next,understandTask(day,a.part),10);
  else next=awardDayTask(next,dayTask(day,a.kind),10);
 }
 return next;
}

describe('3-month plan',()=>{
 it('has 90 days in three parts of 30',()=>{
  expect(plan).toHaveLength(planDays);
  plan.forEach((d,k)=>{expect(d.day).toBe(k+1);expect(d.part).toBe(d.day<=30?1:d.day<=60?2:3);});
  expect(partDays).toEqual({1:[1,30],2:[31,60],3:[61,90]});
 });
 it('teaches every lesson exactly once, in order, with the basics in the first 30 days',()=>{
  expect(plan.flatMap(lessonsOf)).toEqual(Array.from({length:totalLessons},(_,k)=>k+1));
  expect(Math.max(...plan.slice(0,30).flatMap(lessonsOf))).toBe(challengeLessons);
  expect(planDayOfLesson(1)).toBe(1);expect(planDayOfLesson(36)).toBe(30);expect(planDayOfLesson(62)).toBeGreaterThan(60);
 });
 it('ends each part with a reading check',()=>{
  for(const day of [30,60,90])expect(plan[day-1]!.activities.some(a=>a.kind==='check')).toBe(true);
  expect(plan.filter(d=>d.activities.some(a=>a.kind==='check')).map(d=>d.day)).toEqual([30,60,90]);
 });
 it('gives parts 2 and 3 regular practice days and real stories',()=>{
  for(const part of [2,3] as const){const [a,b]=partDays[part];const days=plan.slice(a-1,b);const practice=days.filter(d=>d.activities.some(x=>x.kind==='dictation'));
   expect(practice.length).toBeGreaterThanOrEqual(8);
   // No more than two content days in a row without practice.
   let run=0;for(const d of days){run=d.activities.some(x=>x.kind==='review')?0:run+1;expect(run).toBeLessThanOrEqual(2);}}
  const ids=plan.flatMap(d=>d.activities.flatMap(a=>a.kind==='story'?[a.id]:[]));
  expect(ids.length).toBe(12);expect(new Set(ids).size).toBe(12);for(const id of ids)expect(stories.some(s=>s.id===id)).toBe(true);
 });
 it('only practises narrated text, with single short words for dictation',()=>{
  for(const d of plan)for(const a of d.activities){
   if(a.kind==='build')for(const w of a.words)expect(seededAudioTexts).toContain(w);
   if(!('items' in a))continue;
   for(const it of a.items)expect(seededAudioTexts).toContain(it.main);
   if(a.kind==='dictation')for(const it of a.items){expect(it.main).not.toMatch(/[\s،]/);expect(it.main.length).toBeLessThanOrEqual(8);}
   if(a.kind==='review')for(const it of a.items)expect(it.main.length).toBeLessThanOrEqual(60);
  }
 });
 it('unlocks a day only when the day before is complete',()=>{
  let p=learner();
  expect(dayUnlocked(1,p)).toBe(true);expect(dayUnlocked(2,p)).toBe(false);expect(currentDay(p)).toBe(1);
  p=finishDay(p,1);
  expect(dayComplete(1,p)).toBe(true);expect(dayUnlocked(2,p)).toBe(true);expect(dayUnlocked(3,p)).toBe(false);expect(currentDay(p)).toBe(2);expect(daysDone(p)).toBe(1);
  expect(dayUnlocked(0,p)).toBe(false);expect(dayUnlocked(91,p)).toBe(false);
 });
 it('does not let the notebook task block the next day',()=>{
  const p=finishDay(learner(),1);expect(p.tasks).not.toContain(dayTask(1,'paper'));expect(dayComplete(1,p)).toBe(true);
 });
 it('counts a story as read from the story reader or the day button',()=>{
  const d=plan.find(x=>x.activities.some(a=>a.kind==='story'))!;const a=d.activities.find(x=>x.kind==='story')!;if(a.kind!=='story')throw new Error();
  expect(activityDone(a,d.day,learner())).toBe(false);
  expect(activityDone(a,d.day,learner({tasks:[storyTask(a.id)]}))).toBe(true);
  expect(activityDone(a,d.day,learner({tasks:[dayTask(d.day,'story')]}))).toBe(true);
 });
 it('checks every story day with two narrated sentences',()=>{
  for(const d of plan)for(const a of d.activities)if(a.kind==='story'){const s=storyCheckSentences(a.id);expect(s.length).toBe(2);for(const x of s)expect(seededAudioTexts).toContain(x.urdu);}
 });
 it('offers three different spellings for each dictation word, one of them right',()=>{
  for(const d of plan)for(const a of d.activities)if(a.kind==='dictation')a.items.forEach((it,k)=>{const c=dictationChoices(it.main,d.day+k);expect(c).toHaveLength(3);expect(new Set(c).size).toBe(3);expect(c).toContain(it.main);});
 });
 it('keeps lessons after the basics locked until their plan day opens',()=>{
  let p=learner();for(let day=1;day<=32;day++)p=finishDay(p,day);
  expect(lessonOpen(39,p)).toBe(false); // day 34 waits for the day-33 practice
  p=finishDay(p,33);expect(lessonOpen(39,p)).toBe(true);
  expect(lessonOpen(20,learner({completed:Array.from({length:19},(_,k)=>k+1)}))).toBe(true);
 });
 it('credits earlier practice days to learners who finished lessons before the plan, once',()=>{
  const old=learner({completed:Array.from({length:44},(_,k)=>k+1),tasks:[certificateTask]});
  const p=creditEarlierDays(old);
  expect(p.tasks).toContain(planCreditTask);expect(p.tasks).toContain(dayTask(30,'check'));expect(p.tasks).toContain(dayTask(33,'review'));
  expect(currentDay(p)).toBe(planDayOfLesson(44)+1);
  expect(creditEarlierDays({...p,completed:[...p.completed,45,46,47,48,49]})).toEqual({...p,completed:[...p.completed,45,46,47,48,49]});
  const fresh=creditEarlierDays(learner());expect(fresh.tasks).toEqual([planCreditTask]);
 });
 it('completes parts in order and keeps old challenge certificates valid',()=>{
  let p=learner();for(let day=1;day<=30;day++)p=finishDay(p,day);
  expect(partComplete(1,p)).toBe(true);expect(partComplete(2,p)).toBe(false);
  for(let day=31;day<=60;day++)p=finishDay(p,day);expect(partComplete(2,p)).toBe(true);
  for(let day=61;day<=90;day++)p=finishDay(p,day);expect(partComplete(3,p)).toBe(true);expect(daysDone(p)).toBe(90);expect(currentDay(p)).toBe(90);
  expect(partComplete(1,learner({tasks:[certificateTask]}))).toBe(true);
 });
 it('counts practice days toward the streak',()=>{
  const p=awardDayTask(learner(),dayTask(33,'review'),30,'2026-12-19');
  expect(p.dates).toContain('2026-12-19');expect(p.xp).toBe(30);
  expect(awardDayTask(p,dayTask(33,'review'),30,'2026-12-19').xp).toBe(30);
 });
 it('fades Roman letters out over the three parts',()=>{
  expect(romanMode(20)).toBe('show');expect(romanMode(36)).toBe('show');expect(romanMode(37)).toBe('tap');expect(romanMode(55)).toBe('tap');expect(romanMode(56)).toBe('hide');
 });
});

describe('personal revision', () => {
  const practiceDay = Array.from({length: 90}, (_, k) => planDay(k + 1)!).find(d => d.activities.some(a => a.kind === 'dictation'))!;
  const planned = (kind: 'review' | 'dictation') => (practiceDay.activities.find(a => a.kind === kind) as {items: Item[]}).items;
  it('keeps the planned items when the learner has no records', () => {
    expect(personalize('dictation', planned('dictation'), undefined, '2026-12-22')).toEqual(planned('dictation'));
  });
  it('brings a word answered wrongly back first, keeping the activity length', () => {
    const missed = curriculum.flatMap(d => d.kind === 'letters' ? [] : d.items).find(it => it.main === 'بازار')!;
    const skills = recordAttempt(undefined, skillOf(missed), {kind: 'recall', wrong: 1, hints: 0}, '2026-12-21');
    const out = personalize('dictation', planned('dictation'), skills, '2026-12-22');
    expect(out[0]!.main).toBe('بازار');
    expect(out).toHaveLength(planned('dictation').length);
    expect(personalize('dictation', planned('dictation'), recordAttempt(undefined, skillOf(missed), {kind: 'recall', wrong: 0, hints: 0}, '2026-12-21'), '2026-12-22')[0]!.main).not.toBe('بازار'); // right first time: due in 2 days, not yet
  });
});

describe('word building and understanding in the plan', () => {
  it('builds four curriculum words on every practice day, easiest words first', () => {
    const builds = plan.flatMap(d => d.activities.flatMap(a => a.kind === 'build' ? [a.words] : []));
    expect(builds.length).toBeGreaterThan(15);
    for (const w of builds) expect(w).toHaveLength(4);
    expect(new Set(builds.flat()).size).toBeGreaterThan(38); // beyond the letter words, into lesson vocabulary
  });
  it('follows every story with reading for meaning', () => {
    for (const d of plan) {const s = d.activities.find(a => a.kind === 'story'); if (s) expect(d.activities.some(a => a.kind === 'understand' && a.id === (s as {id: string}).id)).toBe(true);}
  });
  it('keeps days finished before word building joined the plan finished', () => {
    const d = plan.find(x => x.activities.some(a => a.kind === 'build'))!;
    const tasks = d.activities.filter(a => a.kind !== 'build').map(a => dayTask(d.day, a.kind as 'review'));
    const p = {...initialProgress, language: 'en' as const, tasks};
    expect(dayComplete(d.day, p)).toBe(false); // still today's work
    const next = plan.find(x => x.day > d.day && x.activities[0]?.kind === 'lesson')!;
    const lesson = (next.activities[0] as {lesson: number}).lesson;
    expect(dayComplete(d.day, {...p, completed: [lesson]})).toBe(true); // learner had moved on
  });
});

describe('letters in personal revision', () => {
  it('brings a letter answered wrongly back into review, with look-alike choices', async () => {
    const {letterChoices} = await import('@/lib/plan');
    const practiceDay = plan.find(d => d.activities.some(a => a.kind === 'review'))!;
    const planned = (practiceDay.activities.find(a => a.kind === 'review') as {items: Item[]}).items;
    const skills = recordAttempt(undefined, 'letter:ث', {kind: 'find', wrong: 2, hints: 0}, '2026-12-21');
    const out = personalize('review', planned, skills, '2026-12-22');
    expect(out[0]!.main).toBe('ث');
    expect(skillOf(out[0]!)).toBe('letter:ث');
    expect(letterChoices(out[0]!).map(l => l.main)).toEqual(['ج', 'ٹ']);
    expect(personalize('dictation', planned, skills, '2026-12-22').some(it => it.main === 'ث')).toBe(false);
  });
});

describe('withheld recordings in the plan', () => {
  it('never dictates a word whose recording is withheld', async () => {
    const {withheld} = await import('@/lib/pronunciation');
    for (const d of plan) for (const a of d.activities) if (a.kind === 'dictation') for (const it of a.items) expect(withheld(it.main), it.main).toBe(false);
  });
});

describe('unified revision engine', () => {
  it('turns a missed story line into a revision question with other lines of the story as choices', async () => {
    const {revisionQueue, choicesFor, skillOf} = await import('@/lib/plan');
    const skills = recordAttempt(undefined, 'line:thirsty-crow:2', {kind: 'match', wrong: 1, hints: 0}, '2026-12-21');
    const [first] = revisionQueue(skills, '2026-12-22');
    const crow = stories.find(s => s.id === 'thirsty-crow')!;
    expect(first!.item.main).toBe(crow.sentences[2]!.urdu);
    expect(skillOf(first!.item)).toBe('line:thirsty-crow:2');
    expect(choicesFor(first!.item, []).map(c => c.main)).toEqual([crow.sentences[3]!.urdu, crow.sentences[1]!.urdu]);
  });
  it('does not bring back a mastered word before it is due', () => {
    const d = plan.find(x => x.activities.some(a => a.kind === 'review'))!;
    const planned = (d.activities.find(a => a.kind === 'review') as {items: Item[]}).items;
    const w = planned[0]!; let skills;
    for (const [day, kind] of [['2026-12-01', 'match'], ['2026-12-03', 'recall'], ['2026-12-07', 'match']] as const) skills = recordAttempt(skills, skillOf(w), {kind, wrong: 0, hints: 0}, day);
    expect(personalize('review', planned, skills, '2026-12-08').some(it => it.main === w.main)).toBe(false);
    expect(personalize('review', planned, skills, '2027-01-30').some(it => it.main === w.main)).toBe(true); // interval up: retention check
  });
  it('splits every story into parts of at most 8 lines covering all of it', async () => {
    const {storyParts} = await import('@/lib/stories');
    for (const s of stories) {const parts = storyParts(s.sentences.length); expect(parts.flat().at(-1)).toBe(s.sentences.length); for (const [a, b] of parts) expect(b - a).toBeLessThanOrEqual(8);}
  });
});

describe('the whole 90-day journey', () => {
  it('can be finished in order, every day strictly completing (no moved-on shortcut)', () => {
    let p = learner();
    for (const d of plan) {
      expect(dayUnlocked(d.day, p)).toBe(true);
      p = finishDay(p, d.day);
      expect(d.activities.every(a => activityDone(a, d.day, p))).toBe(true);
    }
    expect(daysDone(p)).toBe(planDays);
  });
  it('never asks for something impossible: withheld recordings, empty games, questions without choices', () => {
    for (const d of plan) for (const a of d.activities) {
      if (a.kind === 'dictation') for (const it of a.items) expect(withheld(it.main), `day ${d.day} dictates ${it.main}`).toBe(false);
      if (a.kind === 'build') {expect(a.words.length).toBeGreaterThan(0); for (const w of a.words) expect(withheld(w)).toBe(false);}
      if (a.kind === 'trace') expect(a.glyphs.length).toBeGreaterThan(0);
      if (a.kind === 'forms') expect(formQuestions(buildPool.filter(w => a.words.includes(w.glyph)).length >= 6 ? buildPool.filter(w => a.words.includes(w.glyph)) : buildPool.slice(0, 40), 4, d.day).length).toBeGreaterThan(0);
      if (a.kind === 'compose') for (const it of a.items) expect(it.main.trim().split(/\s+/).length).toBeGreaterThan(1);
      if (a.kind === 'review') for (const it of a.items) expect(choicesFor(it, a.items).length, `day ${d.day} ${it.main}`).toBe(2);
    }
  });
  it('keeps progress saved before stories had parts: the old understand task still counts as part 1', () => {
    const d = plan.find(x => x.activities.filter(a => a.kind === 'understand').length > 1)!;
    expect(understandTask(d.day, 0)).toBe(dayTask(d.day, 'understand'));
    const old = learner({tasks: [dayTask(d.day, 'understand')]});
    expect(activityDone(d.activities.find(a => a.kind === 'understand' && a.part === 0)!, d.day, old)).toBe(true);
  });
});
