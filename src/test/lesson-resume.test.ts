import {afterEach,expect,it,vi} from 'vitest';
import {clearResume,loadResume,resumeKey,saveResume} from '@/lib/lesson-resume';

const isStep=(d:unknown):d is {step:number}=>typeof (d as {step?:unknown})?.step==='number';
afterEach(()=>{localStorage.clear();vi.useRealTimers();});

it('restores only the same lesson and kind, and only valid data', ()=>{
  saveResume(7,'words',{step:3});
  expect(loadResume(7,'words',isStep)).toEqual({step:3});
  expect(loadResume(8,'words',isStep)).toBeNull();
  expect(loadResume(7,'letters',isStep)).toBeNull();
  saveResume(7,'words',{step:'x'});
  expect(loadResume(7,'words',isStep)).toBeNull();
  localStorage.setItem(resumeKey,'{not json');
  expect(loadResume(7,'words',isStep)).toBeNull();
});

it('forgets a position after two weeks', ()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2027-01-01'));
  saveResume(3,'words',{step:2});
  vi.setSystemTime(new Date('2027-01-16'));
  expect(loadResume(3,'words',isStep)).toBeNull();
});

it('finishing a lesson clears its position but not another lesson’s', ()=>{
  saveResume(5,'words',{step:1});
  clearResume(4);expect(localStorage.getItem(resumeKey)).not.toBeNull();
  clearResume(5);expect(localStorage.getItem(resumeKey)).toBeNull();
});
