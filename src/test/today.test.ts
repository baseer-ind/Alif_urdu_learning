import {describe,expect,it} from 'vitest';
import {normalizeProgress} from '@/lib/learning';
import {todayPlan,planProgress} from '@/lib/today';

const base=normalizeProgress({language:'en',placement:'beginner',planStart:1});
describe('today plan',()=>{
 it('keeps the whole day when no daily goal is set',()=>{
  const p=todayPlan(base,'2027-01-01');expect(p.budget).toBeUndefined();expect(p.items.length).toBeGreaterThan(1);
 });
 it('fits the day to 5, 10 or 15 minutes and never plans nothing',()=>{
  const n=(m:5|10|15)=>todayPlan({...base,minutes:m},'2027-01-01').items.length;
  expect(n(5)).toBeGreaterThanOrEqual(1);expect(n(5)).toBeLessThanOrEqual(n(10));expect(n(10)).toBeLessThanOrEqual(n(15));
  for(const m of [5,10,15] as const){const it=todayPlan({...base,minutes:m},'2027-01-01').items;const total=it.reduce((s,i)=>s+i.minutes,0);expect(it.length===1||total<=m).toBe(true);}
 });
 it('counts progress against the planned items only',()=>{
  expect(planProgress([{kind:'lesson',index:0,done:true,minutes:6},{kind:'trace',index:1,done:false,minutes:3}])).toEqual({done:1,total:2,minutes:3});
 });
});
