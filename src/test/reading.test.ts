import {describe,expect,it} from 'vitest';
import {stories} from '@/lib/stories';
import {choicesFor,planReading,romanWords,type ReadResult} from '@/lib/reading';

describe('sentence reading',()=>{
 const story=stories.find(s=>s.id==='grapes-are-sour')!;
 it('the prototype story is a course-book story whose transliteration lines up word by word',()=>{
  expect(story.source).toBeTruthy();
  for(const s of story.sentences)expect(romanWords(s),s.urdu).not.toBeNull();
 });
 it('never pairs words when the counts differ',()=>{
  expect(romanWords({urdu:'ایک دو',roman:'ek',meaning:story.sentences[0]!.meaning})).toBeNull();
 });
 it('offers the line itself and two different other lines',()=>{
  for(const n of [3,5,7])for(let i=0;i<n;i++){const c=choicesFor(n,i);expect(new Set(c).size).toBe(3);expect(c).toContain(i);}
 });
 it('reads every line in order, spaces the review of a shaky line, then orders the story',()=>{
  const res:ReadResult[]=[];const seen:string[]=[];const shaky=new Set([0]);
  for(let t=planReading(5,res);t;t=planReading(5,res)){seen.push(`${t.kind}${t.line}`);res.push({kind:t.kind,line:t.line,clean:!(t.kind==='read'&&shaky.has(t.line))});}
  expect(seen).toEqual(['read0','read1','read2','find0','read3','read4','order-1']);
 });
 it('reviews shaky lines at the end when too few lines are left to space them',()=>{
  const res:ReadResult[]=[0,1,2].map(l=>({kind:'read',line:l,clean:true}));res.push({kind:'read',line:3,clean:false},{kind:'read',line:4,clean:false});
  expect(planReading(5,res)).toEqual({kind:'find',line:3});
 });
});
