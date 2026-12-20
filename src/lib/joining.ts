// Letter joining for the word-building lesson (Phase 2, slice 3 prototype).
// Shapes are never drawn by hand: every form on screen is the font's own contextual shaping
// (Noto Nastaliq Urdu), asked for with a zero-width joiner. The non-joining set below was checked
// against that font with HarfBuzz: these letters keep their separate shape before a following ب.
import {letters,text,type Text} from './learning';

export const nonJoining = new Set(['ا','د','ڈ','ذ','ر','ڑ','ز','ژ','و','ے']);
export const joinsForward = (g:string):boolean => !nonJoining.has(g);
export type Position = 'alone'|'start'|'middle'|'end';
const ZWJ = '\u200d';

// The position of letter i in a word, from its neighbours' joining.
export function positionIn(word:string[],i:number):Position {
 const fromRight = i>0 && joinsForward(word[i-1]!);
 const toLeft = i<word.length-1 && joinsForward(word[i]!);
 return fromRight&&toLeft?'middle':toLeft?'start':fromRight?'end':'alone';
}
// The letter drawn in that position, by the font.
export const formOf = (g:string,p:Position):string => (p==='middle'||p==='end'?ZWJ:'')+g+(p==='middle'||p==='start'?ZWJ:'');
// Which positions a letter can take: non-joining letters have only alone and end.
export const positionsOf = (g:string):Position[] => joinsForward(g)?['alone','start','middle','end']:['alone','end'];
// Word pieces: a new piece starts after every non-joining letter.
export function piecesOf(word:string[]):string[] {
 const out:string[]=[];let cur='';
 word.forEach((g,i)=>{cur+=g;if(!joinsForward(g)||i===word.length-1){out.push(cur);cur='';}});
 return out;
}

export const positionText:Record<Position,Text> = {
 alone:text('alone','अकेला','منفصل','একা','sola','الگ'),
 start:text('start','शुरू','أول','শুরু','inicio','شروع'),
 middle:text('middle','बीच','وسط','মাঝ','medio','درمیان'),
 end:text('end','आख़िर','آخر','শেষ','final','آخر'),
};

// Curriculum words only, easiest first: fewer letters and fewer pieces come earlier.
export type BuildWord = {glyph:string;letters:string[];roman:string;meaning:Text;level:number};
const fromCurriculum = (word:string):BuildWord => {
 const l=letters.find(x=>x.word===word);if(!l)throw new Error(`Not a curriculum word: ${word}`);
 const chars=[...word];return {glyph:word,letters:chars,roman:l.roman,meaning:l.meaning,level:0};
};
export const buildWords:BuildWord[] = ['پانی','چاند','کتاب','روٹی','انار'].map(fromCurriculum).map((w,i)=>({...w,level:i}));

export type Arrangement = {kind:'ok'|'later'|'notInWord';text:Text};
// Why a tapped letter is or is not the next one. Only reading order and spelling from the word itself.
export function checkNext(word:BuildWord,placed:number,picked:string):Arrangement {
 const expected=word.letters[placed]!;
 if(picked===expected)return {kind:'ok',text:text('','','','','')};
 const later=word.letters.indexOf(picked,placed+1)>=0;
 const fill=(t:Text)=>Object.fromEntries(Object.entries(t).map(([k,v])=>[k,v.replace(/\{p\}/g,picked).replace(/\{e\}/g,expected).replace(/\{w\}/g,word.glyph)])) as Text;
 return later
  ? {kind:'later',text:fill(text('{p} is in {w}, but later. Urdu is read from the right: {e} comes next.','{p} {w} में है, पर बाद में। उर्दू दाईं ओर से पढ़ी जाती है: अगला {e} है।','{p} في {w} لكن لاحقًا. تُقرأ الأردية من اليمين: التالي {e}.','{p} {w}-এ আছে, তবে পরে। উর্দু ডান দিক থেকে পড়া হয়: পরেরটি {e}।','{p} está en {w}, pero más adelante. El urdu se lee desde la derecha: sigue {e}.','{p} لفظ {w} میں ہے، مگر بعد میں۔ اردو دائیں سے پڑھی جاتی ہے: اگلا {e} ہے۔'))}
  : {kind:'notInWord',text:fill(text('{w} has no {p}. Look for {e}.','{w} में {p} नहीं है। {e} ढूँढें।','لا يوجد {p} في {w}. ابحث عن {e}.','{w}-এ {p} নেই। {e} খোঁজো।','{w} no tiene {p}. Busca {e}.','{w} میں {p} نہیں ہے۔ {e} ڈھونڈیں۔'))};
}
