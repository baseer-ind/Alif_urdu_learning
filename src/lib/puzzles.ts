import type {Item} from './curriculum';

// Sentence puzzles from the course's own sentences. A word with punctuation stuck to it (؟ ۔ ، !) is never
// blanked or swapped, so the punctuation never gives the answer away.
const plain = (w:string) => !/[؟۔،!?.,:]/.test(w) && [...w].length>=2;
const wordsOf = (it:Item) => it.main.trim().split(/\s+/);
// Words from the other sentences that do not appear in this one, picked by seed.
function others(it:Item,pool:Item[],seed:number,n:number):string[] {
 const mine=new Set(wordsOf(it));const cand=[...new Set(pool.filter(p=>p!==it).flatMap(wordsOf).filter(w=>plain(w)&&!mine.has(w)))];
 const out:string[]=[];for(let k=0;out.length<n&&k<cand.length;k++){const w=cand[(seed*13+k*7)%cand.length]!;if(!out.includes(w))out.push(w);}
 return out;
}
const slot = (ws:string[],seed:number) => {const ok=ws.map((w,i)=>plain(w)?i:-1).filter(i=>i>=0);return ok.length?ok[seed%ok.length]!:-1;};

// Complete the sentence: one word is missing; the meaning is the context; two wrong words come from other sentences.
export type Cloze = {item:Item;words:string[];blank:number;options:string[]};
export function clozeOf(it:Item,pool:Item[],seed:number):Cloze|null {
 const words=wordsOf(it),blank=slot(words,seed),wrong=others(it,pool,seed,2);if(blank<0||wrong.length<2)return null;
 const options=[...wrong];options.splice(seed%3,0,words[blank]!);return {item:it,words,blank,options};
}
// Find the mistake: one word is swapped for a word from another sentence; tap the word that does not belong.
export type Mistake = {item:Item;words:string[];wrong:number;right:string};
export function mistakeOf(it:Item,pool:Item[],seed:number):Mistake|null {
 const words=wordsOf(it),wrong=slot(words,seed+1),[swap]=others(it,pool,seed+5,1);if(wrong<0||!swap)return null;
 return {item:it,words:words.map((w,i)=>i===wrong?swap:w),wrong,right:words[wrong]!};
}
