import {describe,it,expect} from 'vitest';
import {curriculum,dayInfo,lessonAudioTexts,stages,stageOf,books,sourceLabel} from '@/lib/curriculum';
import {totalLessons,normalizeWords,v1LessonMap} from '@/lib/learning';
import {seededAudioTexts} from '@/lib/urdu-tts-content';

describe('Staged book curriculum',()=>{
 it('runs every lesson once, with the thirteen alphabet lessons first',()=>{
  expect(curriculum).toHaveLength(totalLessons);
  for(let day=1;day<=13;day++)expect(curriculum[day-1]?.kind).toBe('letters');
  for(let day=14;day<=totalLessons;day++)expect(curriculum[day-1]?.kind).not.toBe('letters');
 });
 it('splits the course into six contiguous stages that cover every lesson',()=>{
  expect(stages).toHaveLength(6);
  expect(stages[0]?.first).toBe(1);expect(stages.at(-1)?.last).toBe(totalLessons);
  stages.forEach((stage,index)=>{expect(stage.last).toBeGreaterThanOrEqual(stage.first);if(index>0)expect(stage.first).toBe((stages[index-1]?.last??0)+1);expect(stage.title.en.length).toBeGreaterThan(0);expect(stage.title.ur).toMatch(/[؀-ۿ]/);});
  for(let day=1;day<=totalLessons;day++)expect(stageOf(day)).toBeDefined();
  expect(stageOf(totalLessons+1)).toBeUndefined();
 });
 it('gives every teaching lesson enough well-formed, fully translated items',()=>{
  for(const day of curriculum){
   if(day.kind==='letters')continue;
   expect(day.items.length).toBeGreaterThanOrEqual(3); // need two distractors for the quiz
   expect(new Set(day.items.map(item=>item.gloss.en)).size).toBe(day.items.length); // quiz answers must differ
   for(const item of day.items){
    expect(item.main).toMatch(/[؀-ۿ]/);expect(item.sub.length).toBeGreaterThan(0);expect(item.main.length).toBeLessThanOrEqual(500);
    for(const lang of ['en','hi','ar','bn','es'] as const)expect(item.gloss[lang].length).toBeGreaterThan(0);
    if(day.kind==='build')expect((item.parts??[]).length).toBeGreaterThanOrEqual(2);
   }
  }
 });
 it('cites a real book and page for every quoted lesson',()=>{
  const cited=curriculum.filter(day=>day.source);
  expect(cited.length).toBeGreaterThanOrEqual(20);
  for(const day of cited){const source=day.source!;expect(books[source.book]).toBeDefined();expect(source.pages).toMatch(/^\d+(–\d+)?$/);expect(sourceLabel(source)).toContain('Nazarat Nashr-o-Isha‘at, Qadian');}
 });
 it('routes every lesson prompt through the narration allowlist',()=>{
  expect(lessonAudioTexts.length).toBeGreaterThan(0);
  for(const day of curriculum){if(day.kind==='letters')continue;for(const item of day.items){expect(seededAudioTexts).toContain(item.main);for(const part of item.parts??[])expect(seededAudioTexts).toContain(part);for(const word of normalizeWords(item.main))expect(seededAudioTexts).toContain(word);}}
 });
 it('gives each lesson a short preview glyph and a title',()=>{
  for(let day=1;day<=totalLessons;day++){const info=dayInfo(day);expect(info.glyph.length).toBeGreaterThan(0);expect(info.glyph.length).toBeLessThanOrEqual(14);expect(info.title.en.length).toBeGreaterThan(0);}
 });
 it('moves each old 30-day lesson to the lesson that keeps its content',()=>{
  const titles:Record<number,string>={14:'Joining letters',15:'Building words',16:'Vowel marks',17:'Long vowels',18:'Numbers 1–10',19:'My family',20:'Around the home',21:'Food and drink',22:'Colours, two ways',23:'Animals',24:'Greetings',25:'I, you, we',26:'This is…',27:'I have, I want',28:'Asking questions',29:'A little story',30:'Graduation review'};
  for(const [old,title] of Object.entries(titles)){const target=v1LessonMap[Number(old)];expect(target).toBeDefined();const def=curriculum[(target??0)-1];expect(def&&def.kind!=='letters'?def.title.en:undefined).toBe(title);}
  expect(v1LessonMap[30]).toBe(totalLessons);
 });
});

describe('30-day challenge plan',()=>{
 it('covers lessons 1-36 once, in order, across 30 days',async()=>{
  const {dayPlan,challengeDays,challengeDayOf,daysComplete}=await import('@/lib/curriculum');
  expect(dayPlan).toHaveLength(challengeDays);expect(challengeDays).toBe(30);
  expect(dayPlan.flat()).toEqual(Array.from({length:36},(_,k)=>k+1));
  expect(challengeDayOf(1)).toBe(1);expect(challengeDayOf(12)).toBe(6);expect(challengeDayOf(13)).toBe(7);expect(challengeDayOf(36)).toBe(30);expect(challengeDayOf(37)).toBe(0);
  expect(daysComplete([1])).toBe(0);expect(daysComplete([1,2,3,4])).toBe(2);
 });
});
