// Sentence reading and comprehension (prototype). Uses only a story's own curriculum lines:
// the Urdu, its transliteration and its translation. No word meanings are shown, because the
// same spelling can mean different words (میں is "I" and "in"), and the curriculum has no word-level glosses.
import type {StorySentence} from './stories';

export const wordsOf=(s:string):string[]=>s.trim().split(/\s+/);
// The curriculum transliteration split the same way; null when the counts differ, so a word is never paired with the wrong reading.
export function romanWords(s:StorySentence):string[]|null{const u=wordsOf(s.urdu),r=wordsOf(s.roman);return u.length===r.length?r:null;}

// Three lines to choose from: line i and two other lines of the same story, in a fixed shuffle.
export function choicesFor(count:number,i:number):number[]{
 const others=[...Array(count).keys()].filter(k=>k!==i);const m=others.length;
 const picked=[i,others[i%m]!,others[(i+1)%m]!];
 return picked.map(k=>({k,key:(k*7+i*3)%(count+2)+k/100})).sort((a,b)=>a.key-b.key).map(x=>x.k);
}

export type ReadTask={kind:'read'|'find'|'order';line:number};
export type ReadResult={kind:ReadTask['kind'];line:number;clean:boolean};
// Every line is read in story order with a meaning check. A line that needed help or had a wrong
// answer comes back the other way round (find the line for a meaning) once two other lines have
// come between, or at the end. Then the story is put in order.
export function planReading(count:number,results:ReadResult[]):ReadTask|null{
 const did=(k:ReadTask['kind'],l:number)=>results.some(r=>r.kind===k&&r.line===l);
 const reads=results.filter(r=>r.kind==='read');
 const shaky=[...new Set(reads.filter(r=>!r.clean).map(r=>r.line))].filter(l=>!did('find',l));
 const due=shaky.find(l=>reads.length>=count||reads.findIndex(r=>r.line===l)<=reads.length-3);
 if(due!==undefined)return {kind:'find',line:due};
 const next=[...Array(count).keys()].find(l=>!did('read',l));
 if(next!==undefined)return {kind:'read',line:next};
 return count>=3&&!did('order',-1)?{kind:'order',line:-1}:null;
}
