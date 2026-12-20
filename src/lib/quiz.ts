// Quiz answer placement. Deterministic (no Math.random): the same lesson step
// always lays out the same way, and tests can check every case.
import {letters,type Letter,type Text} from './learning';
import type {Item} from './curriculum';

// A small stable hash (FNV-1a style) used to place answers and order questions.
export const seedOf = (...parts:number[]):number => parts.reduce((h,x)=>Math.imul(h^(x>>>0),16777619)>>>0,2166136261);

// Put the correct option at a seed-chosen slot among the wrong ones.
export function arrange<T>(correct:T,wrong:T[],seed:number):{options:T[];answer:number} {
 const answer=seed%(wrong.length+1);const options=[...wrong];options.splice(answer,0,correct);return {options,answer};
}

// Letters that share a sound (س ص ث, ز ذ ض ظ, ت ط, ح ہ ھ, ا ع) count as the same answer.
export const soundKey = (l:Letter):string => l.sound.replace(/ʿ/g,'').split('/')[0]!.trim();
const letterAt = (i:number):Letter => letters[((i%letters.length)+letters.length)%letters.length]!;

export type LetterQuestion = {target:number;options:number[];answer:number};
// "Which letter makes the … sound?" Distractors never share the target's sound,
// so exactly one option is right; acceptsLetter still accepts a same-sound letter.
export function letterQuestion(target:number,seed:number):LetterQuestion {
 const key=soundKey(letterAt(target));const wrong:number[]=[];
 for(let k=1;wrong.length<2&&k<letters.length;k++){
  const i=(target+2*k+seed%5)%letters.length;
  if(i!==target&&soundKey(letterAt(i))!==key&&!wrong.includes(i))wrong.push(i);
 }
 const {options,answer}=arrange(target,wrong,seed);
 return {target,options,answer};
}
export const acceptsLetter = (q:LetterQuestion,picked:number):boolean => {const option=q.options[picked];return option!==undefined&&soundKey(letterAt(option))===soundKey(letterAt(q.target));};

// Word and sentence lessons: the correct meaning plus up to two other meanings
// from the same lesson. The correct slot comes from a stable hash of lesson and step.
export function glossOptions(items:Item[],step:number,lesson:number):{gloss:Text;correct:boolean}[] {
 const current=items[step];if(!current)return [];
 const others=items.filter((o,idx)=>idx!==step&&o.gloss.en!==current.gloss.en);
 const wrong:Item[]=[];for(const o of [others[step%others.length],others[(step+1)%others.length]]){if(o&&!wrong.includes(o))wrong.push(o);}
 const {options}=arrange<{gloss:Text;correct:boolean}>({gloss:current.gloss,correct:true},wrong.slice(0,2).map(o=>({gloss:o.gloss,correct:false})),seedOf(lesson,step));
 return options;
}
