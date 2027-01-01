import {describe,it,expect} from 'vitest';
import {steps,dictationWords,profileFor,takesDictation,applyProfile,profileStart,profileWindow,testedOut} from '@/lib/placement';
import {initialProgress,normalizeProgress,type Progress} from '@/lib/learning';
import {dayUnlocked,currentDay,dayComplete,planDayOfLesson} from '@/lib/plan';
import {seededAudioTexts} from '@/lib/urdu-tts-content';

const learner = (patch:Partial<Progress>={}):Progress => ({...initialProgress,language:'en',...patch});
const range = (a:number,b:number) => Array.from({length:b-a+1},(_,k)=>a+k);

describe('Level test',()=>{
 it('has three steps of three questions, each with one right answer among distinct options',()=>{
  expect(steps.map(s=>s.id)).toEqual(['letters','words','sentences']);
  for(const s of steps){expect(s.questions).toHaveLength(3);for(const q of s.questions){expect(q.options.filter(o=>o.correct)).toHaveLength(1);expect(new Set(q.options.map(o=>JSON.stringify(o.label))).size).toBe(q.options.length);}}
  // The right answer is not always in the same place.
  expect(new Set(steps.flatMap(s=>s.questions.map(q=>q.options.findIndex(o=>o.correct)))).size).toBe(3);
 });
 it('dictates narrated words that never appear on screen in the test',()=>{
  const shown=JSON.stringify(steps);
  for(const w of dictationWords){expect(seededAudioTexts).toContain(w);expect(shown).not.toContain(w);}
 });
 it('places by reading, and needs writing for Advanced',()=>{
  expect(profileFor({stepsPassed:0,writing:null})).toBe('beginner');
  expect(profileFor({stepsPassed:1,writing:null})).toBe('intermediate');
  expect(profileFor({stepsPassed:2,writing:3})).toBe('intermediate');
  expect(profileFor({stepsPassed:3,writing:1})).toBe('intermediate');
  expect(profileFor({stepsPassed:3,writing:null})).toBe('intermediate');
  expect(profileFor({stepsPassed:3,writing:2})).toBe('expert');
  expect(takesDictation(1)).toBe(false);expect(takesDictation(2)).toBe(true);
 });
});

describe('Learner profiles',()=>{
 it('give each profile a 30-day window in the 90-day plan',()=>{
  expect(profileStart).toEqual({beginner:1,intermediate:planDayOfLesson(14),expert:31});
  expect(profileWindow(1)).toEqual([1,30]);expect(profileWindow(31)).toEqual([31,60]);expect(profileWindow(80)).toEqual([80,90]);
 });
 it('starts a beginner at day 1 with nothing skipped',()=>{
  const p=applyProfile(learner(),'beginner');
  expect(p.planStart).toBe(1);expect(p.completed).toEqual([]);expect(currentDay(p)).toBe(1);
 });
 it('lets a Reader skip the alphabet without earning XP for it',()=>{
  const p=applyProfile(learner(),'intermediate');
  expect(p.planStart).toBe(profileStart.intermediate);expect(p.completed).toEqual(range(1,13));expect(p.xp).toBe(0);
  expect(currentDay(p)).toBe(p.planStart);expect(dayUnlocked(p.planStart!,p)).toBe(true);
  expect(testedOut(1,p)).toBe(true);expect(testedOut(p.planStart!,p)).toBe(false);
 });
 it('starts Advanced learners at day 31, past the basics and the day-30 check',()=>{
  const p=applyProfile(learner(),'expert');
  expect(p.planStart).toBe(31);expect(p.completed).toEqual(range(1,36));expect(dayComplete(30,p)).toBe(true);
  expect(currentDay(p)).toBe(31);expect(testedOut(30,p)).toBe(true);
 });
 it('never moves a learner back or removes progress on a retake',()=>{
  const ahead=applyProfile(applyProfile(learner(),'expert'),'beginner');
  expect(ahead.planStart).toBe(31);expect(ahead.completed).toEqual(range(1,36));expect(ahead.placement).toBe('beginner');
  const studied=learner({completed:range(1,20)});const p=applyProfile(studied,'intermediate');
  expect(p.planStart).toBe(currentDay(studied));expect(testedOut(1,p)).toBe(false); // days already studied aren't marked as skipped
 });
 it('keeps a valid start day through storage and drops a bad one',()=>{
  expect(normalizeProgress({...learner(),planStart:31,curriculumVersion:3}).planStart).toBe(31);
  expect(normalizeProgress({...learner(),planStart:400,curriculumVersion:3}).planStart).toBeUndefined();
  expect(normalizeProgress({...learner(),planStart:'8',curriculumVersion:3}).planStart).toBeUndefined();
 });
});

describe('testing out of one day', () => {
  it('completes that day with no XP, only after nearly all right first time', async () => {
    const {testOutItems, passedTestOut, testOutDay} = await import('@/lib/placement');
    const {dayComplete} = await import('@/lib/plan');
    const {initialProgress} = await import('@/lib/learning');
    const p = {...initialProgress, language: 'en' as const};
    const day = Array.from({length: 90}, (_, k) => k + 1).find(d => testOutItems(d).length >= 4)!;
    expect(day).toBeDefined();
    expect(passedTestOut(7, 8)).toBe(true); expect(passedTestOut(6, 8)).toBe(false); expect(passedTestOut(3, 3)).toBe(false);
    const after = testOutDay(p, day);
    const {plan, activityDone} = await import('@/lib/plan');
    for (const a of plan[day-1]!.activities) expect(activityDone(a, day, after)).toBe(a.kind !== 'trace' && a.kind !== 'dictation');
    expect(dayComplete(day, after)).toBe(!plan[day-1]!.activities.some(a => a.kind === 'trace' || a.kind === 'dictation')); expect(after.xp).toBe(p.xp);
  });
});
