import {describe,it,expect} from 'vitest';
import {initialProgress,placementLevel,award,streak,levelFor,unlocked,compareWords,lessons,challengeComplete,totalLessons,normalizeProgress,nextLesson,certificateTask,curriculumVersion,challengeLessons,v2LessonMap} from '@/lib/learning';
describe('Alif learning rules',()=>{
 it('placement uses six questions and buckets beginners, intermediate and expert',()=>{expect(placementLevel(2)).toBe('beginner');expect(placementLevel(3)).toBe('intermediate');expect(placementLevel(4)).toBe('intermediate');expect(placementLevel(5)).toBe('expert');});
 it('covers the alphabet across thirteen lesson days',()=>expect(lessons).toHaveLength(13));
 it('locks lessons past the end and each lesson until the previous is done',()=>{const all=Array.from({length:totalLessons},(_,i)=>i+1);expect(totalLessons).toBe(62);for(let day=totalLessons+1;day<=totalLessons+5;day++)expect(unlocked(day,{...initialProgress,completed:all})).toBe(false);expect(unlocked(totalLessons,{...initialProgress,completed:all.slice(0,totalLessons-1)})).toBe(true);expect(unlocked(0,initialProgress)).toBe(false);expect(unlocked(1.5,initialProgress)).toBe(false);expect(unlocked(14,{...initialProgress,completed:all.slice(0,13)})).toBe(true);expect(unlocked(14,{...initialProgress,completed:[1,2,3]})).toBe(false);expect(unlocked(7,{...initialProgress,completed:[1,2,3,4,5,6]})).toBe(true);});
 it('unlocks the next day only after the previous lesson',()=>{expect(unlocked(2,initialProgress)).toBe(false);expect(unlocked(2,award(initialProgress,'lesson-1',50,1))).toBe(true);});
 it('awards 50 XP only once for a lesson and records daily activity',()=>{const p=award(initialProgress,'lesson-1',50,1,'2026-10-09');const again=award(p,'lesson-1',50,1,'2026-10-09');expect(again.xp).toBe(50);expect(again.completed).toEqual([1]);expect(again.dates).toEqual(['2026-10-09']);});
 it('read tasks do not increase the lesson streak',()=>{expect(award(initialProgress,'read-1',20,undefined,'2026-10-09').dates).toEqual([]);});
 it('a missed day resets the streak',()=>expect(streak(['2026-10-06','2026-10-07'],new Date('2026-10-09T12:00:00'))).toBe(0));
 it('streak increments only for consecutive days',()=>expect(streak(['2026-10-07','2026-10-08','2026-10-09'],new Date('2026-10-09T12:00:00'))).toBe(3));
 it('level increases with accumulated XP',()=>{expect(levelFor(0)).toBe(1);expect(levelFor(100)).toBe(2);});
 it('keeps an already completed lesson open for review',()=>expect(unlocked(20,{...initialProgress,completed:[1,2,20]})).toBe(true));
 it('marks the 30-day challenge complete only when lessons 1-36 are finished',()=>{const basics=Array.from({length:challengeLessons},(_,i)=>i+1);expect(challengeLessons).toBe(36);expect(challengeComplete({...initialProgress,completed:basics})).toBe(true);expect(challengeComplete({...initialProgress,completed:basics.slice(0,-1)})).toBe(false);expect(challengeComplete({...initialProgress,completed:Array.from({length:totalLessons-1},(_,i)=>i+2)})).toBe(false);});
 it('compares by alignment so extra words do not shift correct words',()=>{const r=compareWords('یہ میرا گھر ہے۔','یہ بڑا میرا گھر ہے');expect(r.score).toBe(4);expect(r.extras).toEqual(['بڑا']);});
 it('marks missed and wrong words incorrect',()=>{const r=compareWords('یہ میرا گھر ہے','یہ تمہارا ہے');expect(r.correct).toEqual([true,false,false,true]);expect(r.extras).toEqual(['تمہارا']);});
});

describe('Moving staged-course progress onto the story track (v2 to v3)',()=>{
 it('renumbers lessons 37-55 and their tasks, leaves the rest',()=>{
  const p=normalizeProgress({language:'en',placement:'beginner',xp:10,completed:[1,36,37,49,55,56,62],tasks:['lesson-37','lesson-49','lesson-62'],dates:[],curriculumVersion:2});
  expect(p.completed).toEqual([1,36,38,37,55,56,62]);expect(p.tasks).toEqual(['lesson-38','lesson-37','lesson-62']);expect(p.curriculumVersion).toBe(3);
  expect(normalizeProgress(p).completed).toEqual(p.completed);
 });
 it('maps every v2 lesson to a distinct v3 lesson with the same title',async()=>{
  const {curriculum}=await import('@/lib/curriculum');
  const targets=Object.values(v2LessonMap);expect(new Set(targets).size).toBe(targets.length);
  const title=(n:number)=>{const d=curriculum[n-1];return d&&d.kind!=='letters'?d.title.en:'';};
  expect(title(37)).toBe('A little story');expect(title(39)).toBe('The grapes are sour');expect(title(38)).toBe('Noun, verb, particle');expect(title(55)).toBe('The tortoise and the hare');expect(title(56)).toBe('Idioms');
 });
});

describe('Moving 30-day challenge progress onto the staged course',()=>{
 const v1=(completed:number[],tasks:string[]=[])=>({language:'en',placement:'beginner',xp:900,completed,tasks,dates:['2026-10-01']});
 it('keeps the alphabet lessons and moves later days with their XP tasks',()=>{
  const p=normalizeProgress(v1([1,2,13,14,22,30],['lesson-1','lesson-14','lesson-22','read-1','week-goal']));
  expect(p.completed).toEqual([1,2,13,16,28,62]);
  expect(p.tasks).toEqual(['lesson-1','lesson-16','lesson-28','read-1','week-goal']);
  expect(p.xp).toBe(900);expect(p.curriculumVersion).toBe(curriculumVersion);
 });
 it('swaps task numbers that collide without losing any',()=>{
  const p=normalizeProgress(v1([14,16],['lesson-14','lesson-16']));
  expect(p.completed).toEqual([16,21]);expect(p.tasks).toEqual(['lesson-16','lesson-21']);
 });
 it('drops out-of-range old days and runs only once',()=>{
  const once=normalizeProgress(v1([1,31,40]));expect(once.completed).toEqual([1]);
  const twice=normalizeProgress(normalizeProgress(v1([14])));expect(twice.completed).toEqual([16]);
 });
 it('lets a learner who finished the old challenge keep the certificate and continue',()=>{
  const p=normalizeProgress({...v1(Array.from({length:30},(_,i)=>i+1)),challengeDate:'2026-10-10'});
  expect(challengeComplete(p)).toBe(true);expect(p.tasks).toContain(certificateTask);expect(p.challengeDate).toBe('2026-10-10');
  expect(nextLesson(p)).toBe(14);expect(unlocked(14,p)).toBe(true);
 });
 it('leaves new-course progress untouched',()=>{
  const p=normalizeProgress({...initialProgress,completed:[14,15,16],tasks:['lesson-14']});
  expect(p.completed).toEqual([14,15,16]);expect(p.tasks).toEqual(['lesson-14']);
 });
});
