import {describe,expect,it} from 'vitest';
import {normalizeProgress} from '@/lib/learning';
import {mergeProgress,forAccount} from '@/lib/progress-merge';

const p=(x:object)=>normalizeProgress({language:'en',placement:'beginner',...x});
describe('merging device and account progress',()=>{
 it('loses nothing from either side',()=>{
  const phone=p({xp:120,completed:[1,2],tasks:['a'],dates:['2026-12-30'],planStart:1});
  const laptop=p({xp:80,completed:[3],tasks:['b'],dates:['2026-12-31'],learner:'adult',goal:'read',minutes:10});
  const m=mergeProgress(phone,laptop);
  expect(m.completed.sort()).toEqual([1,2,3]);expect(m.tasks.sort()).toEqual(['a','b']);expect(m.dates.sort()).toEqual(['2026-12-30','2026-12-31']);
  expect(m.xp).toBe(120);expect(m.learner).toBe('adult');expect(m.goal).toBe('read');expect(m.minutes).toBe(10);expect(m.planStart).toBe(1);
 });
 it('is the same whichever side goes first, and merging again changes nothing',()=>{
  const a=p({xp:10,completed:[1]}),b=p({xp:30,completed:[2],language:'hi'});
  expect(mergeProgress(a,b)).toEqual(mergeProgress(b,a));
  const m=mergeProgress(a,b);expect(mergeProgress(m,b)).toEqual(m);expect(m.language).toBe('hi');
 });
 it('keeps the more practised copy of each item',()=>{
  const s=(n:number)=>({n,first:n,wrong:0,hints:0,kinds:[],box:1,due:'2027-01-02',log:[]});
  const m=mergeProgress(p({xp:5,skills:{'l:alif':s(2)}}),p({xp:1,skills:{'l:alif':s(6),'l:be':s(1)}}));
  expect(m.skills?.['l:alif']?.n).toBe(6);expect(m.skills?.['l:be']?.n).toBe(1);
 });
 it('never sends the learner name to the account',()=>{expect(forAccount(p({name:'Sara'})).name).toBeUndefined();});
});
