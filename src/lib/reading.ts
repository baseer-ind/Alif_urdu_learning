// Sentence reading and comprehension (prototype). Uses only a story's own curriculum lines:
// the Urdu, its transliteration and its translations. No word meanings are shown, because the
// same spelling can mean different words (میں is "I" and "in"), and the curriculum has no word-level glosses.
import type {Language,Text} from './learning';
import type {StorySentence} from './stories';

export const wordsOf=(s:string):string[]=>s.trim().split(/\s+/);

// Lines whose word-by-word pairing with the curriculum transliteration was checked by hand
// (same count, same order, each pair the same word). Any other line shows only the full-line transliteration.
const reviewedAlignment=new Set(['grapes-are-sour:0','grapes-are-sour:1','grapes-are-sour:2','grapes-are-sour:3','grapes-are-sour:4']);
export function romanWords(s:StorySentence,key:string):string[]|null{
 if(!reviewedAlignment.has(key))return null;
 const u=wordsOf(s.urdu),r=wordsOf(s.roman);return u.length===r.length?r:null;
}

// Visual parts of a long line, split only after the line's own commas and colons; joined with a space they are the exact original.
export const chunksOf=(urdu:string):string[]=>urdu.trim().split(/(?<=[،:])\s+/);

// The meaning in the learner's language when the curriculum has its own translation; otherwise English, marked as a fallback.
// A value identical to the English is a copy, not a translation (the course-book stories store English in the Urdu slot).
export function meaningFor(meaning:Text,language:Language):{text:string;lang:Language;fallback:boolean}{
 const own=meaning[language];
 if(language==='en'||(own&&own!==meaning.en))return {text:own??meaning.en,lang:language,fallback:false};
 return {text:meaning.en,lang:'en',fallback:true};
}

// A small seeded shuffle: one attempt keeps the same order while the learner answers; a new attempt gets a new order.
export function shuffled<T>(items:readonly T[],seed:number):T[]{
 let s=seed>>>0;const rnd=()=>{s=(s+0x6d2b79f5)>>>0;let x=Math.imul(s^(s>>>15),1|s);x^=x+Math.imul(x^(x>>>7),61|x);return ((x^(x>>>14))>>>0)/2**32;};// mulberry32
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j]!,a[i]!];}return a;
}
// Three lines to choose from: line i and two other lines of the same story, shuffled for this attempt.
export function choicesFor(count:number,i:number,seed:number):number[]{
 const others=shuffled([...Array(count).keys()].filter(k=>k!==i),seed+1).slice(0,2);
 return shuffled([i,...others],seed);
}
// The story's lines shuffled for the ordering task, never already in order.
export function orderFor(count:number,seed:number):number[]{
 const a=shuffled([...Array(count).keys()],seed);return a.every((k,i)=>k===i)?[...a.slice(1),a[0]!]:a;
}

export type ReadTask={kind:'read'|'find'|'order';line:number};
// What happened in one exercise, kept apart: wrong answers, listening to Urdu, and revealing the Roman spelling.
export type ReadResult={kind:ReadTask['kind'];line:number;wrong:number;listened:boolean;romanised:boolean};
// Right on the first attempt with no audio and no Roman spelling.
export const independent=(r:ReadResult):boolean=>r.wrong===0&&!r.listened&&!r.romanised;
// A line comes back when its meaning was missed or its Roman spelling was needed; listening alone is support, not a miss.
export const needsReview=(r:ReadResult):boolean=>r.wrong>0||r.romanised;

// Every line is read in story order with a meaning check. A line that needs review comes back the
// other way round (find the line for a meaning) once two other lines have come between, or at the end.
// Then the story is put in order.
export function planReading(count:number,results:ReadResult[]):ReadTask|null{
 const did=(k:ReadTask['kind'],l:number)=>results.some(r=>r.kind===k&&r.line===l);
 const reads=results.filter(r=>r.kind==='read');
 const shaky=[...new Set(reads.filter(needsReview).map(r=>r.line))].filter(l=>!did('find',l));
 const due=shaky.find(l=>reads.length>=count||reads.findIndex(r=>r.line===l)<=reads.length-3);
 if(due!==undefined)return {kind:'find',line:due};
 const next=[...Array(count).keys()].find(l=>!did('read',l));
 if(next!==undefined)return {kind:'read',line:next};
 return count>=3&&!did('order',-1)?{kind:'order',line:-1}:null;
}
