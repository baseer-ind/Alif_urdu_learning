import {describe,expect,it} from 'vitest';
import {stories} from '@/lib/stories';
import {text} from '@/lib/learning';
import {choicesFor,chunksOf,independent,meaningFor,needsReview,orderFor,planReading,romanWords,shuffled,wordsOf,type ReadResult} from '@/lib/reading';

const story=stories.find(s=>s.id==='grapes-are-sour')!;
const res=(kind:ReadResult['kind'],line:number,o:Partial<ReadResult>={}):ReadResult=>({kind,line,wrong:0,listened:false,romanised:false,...o});

describe('translation fallback',()=>{
 it('uses the curriculum translation when the language has its own',()=>{
  for(const s of story.sentences)for(const l of ['hi','ar','bn','es'] as const)expect(meaningFor(s.meaning,l)).toEqual({text:s.meaning[l],lang:l,fallback:false});
 });
 it('marks English as a fallback when the Urdu slot only copies the English',()=>{
  const m=story.sentences[0]!.meaning;expect(m.ur).toBe(m.en);// the book stores English there
  expect(meaningFor(m,'ur')).toEqual({text:m.en,lang:'en',fallback:true});
 });
 it('uses a real Urdu translation when one exists',()=>{
  expect(meaningFor(text('Water','पानी','ماء','পানি','Agua','پانی'),'ur')).toEqual({text:'پانی',lang:'ur',fallback:false});
 });
});

describe('word-by-word transliteration',()=>{
 // Each Urdu word's first letter must match the start of its paired Roman word.
 const starts:Record<string,string>={'ا':'aāiīuūe','آ':'āa','ل':'l','ن':'n','د':'d','ک':'k','ب':'b','م':'m','گ':'g','ہ':'h','پ':'p','ت':'t','س':'s','چ':'c','ی':'y','و':'wv','ج':'j','ر':'r','ز':'z','ش':'s','ق':'q','ع':'a','ح':'h','ٹ':'ṭ','ڈ':'ḍ','ف':'f','خ':'k'};
 it('pairs every word of the five reviewed lines with a matching transliteration',()=>{
  story.sentences.forEach((s,i)=>{const r=romanWords(s,`grapes-are-sour:${i}`);expect(r,s.urdu).not.toBeNull();
   wordsOf(s.urdu).forEach((w,k)=>{const rom=r![k]!.replace(/^[“"(]/,'').toLowerCase();expect(starts[w[0]!]??'?',`${w} / ${rom}`).toContain(rom[0]!);});});
 });
 it('gives no word pairing for a line that was not reviewed, even when the counts match',()=>{
  expect(romanWords(story.sentences[0]!,'other-story:0')).toBeNull();
 });
 it('gives no word pairing when the counts differ',()=>{
  expect(romanWords({urdu:'ایک دو',roman:'ek',meaning:story.sentences[0]!.meaning},'grapes-are-sour:0')).toBeNull();
 });
 it('splits long lines only at their own punctuation and keeps the exact text',()=>{
  for(const s of story.sentences)expect(chunksOf(s.urdu).join(' ')).toBe(s.urdu.trim());
  expect(chunksOf(story.sentences[1]!.urdu).length).toBe(2);
 });
});

describe('assistance tracking',()=>{
 it('keeps listening, Roman spelling and wrong answers apart',()=>{
  expect(independent(res('read',0))).toBe(true);
  expect(independent(res('read',0,{listened:true}))).toBe(false);
  expect(needsReview(res('read',0,{listened:true}))).toBe(false);// listening alone is not a miss
  expect(needsReview(res('read',0,{romanised:true}))).toBe(true);
  expect(needsReview(res('read',0,{wrong:1}))).toBe(true);
 });
 it('spaces the review of a line that needed the Roman spelling, but not one that was only listened to',()=>{
  const out:ReadResult[]=[];const seen:string[]=[];
  for(let t=planReading(5,out);t;t=planReading(5,out)){seen.push(`${t.kind}${t.line}`);out.push(res(t.kind,t.line,t.kind==='read'&&t.line===0?{romanised:true}:t.kind==='read'&&t.line===1?{listened:true}:{}));}
  expect(seen).toEqual(['read0','read1','read2','find0','read3','read4','order-1']);
 });
 it('reviews shaky lines at the end when too few lines are left to space them',()=>{
  const out=[0,1,2].map(l=>res('read',l));out.push(res('read',3,{wrong:1}),res('read',4,{wrong:2}));
  expect(planReading(5,out)).toEqual({kind:'find',line:3});
 });
});

describe('answer choices',()=>{
 it('is the same order for the same attempt and a permutation',()=>{
  expect(shuffled([0,1,2,3,4],42)).toEqual(shuffled([0,1,2,3,4],42));
  expect([...shuffled([0,1,2,3,4],42)].sort()).toEqual([0,1,2,3,4]);
 });
 it('offers the line and two other lines, with the answer not always in the same place',()=>{
  const places=new Set<number>();
  for(let seed=1;seed<60;seed++)for(let i=0;i<5;i++){const c=choicesFor(5,i,seed);expect(new Set(c).size).toBe(3);expect(c).toContain(i);places.add(c.indexOf(i));}
  expect(places).toEqual(new Set([0,1,2]));
 });
 it('never starts the ordering task already in order',()=>{
  for(let seed=1;seed<200;seed++)expect(orderFor(5,seed)).not.toEqual([0,1,2,3,4]);
 });
});
