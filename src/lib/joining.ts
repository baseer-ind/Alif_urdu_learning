// Letter joining for the word-building lesson (Phase 2, slice 3 prototype).
// Shapes are never drawn by hand: every form on screen is the font's own contextual shaping
// (Noto Nastaliq Urdu), asked for with a zero-width joiner. The non-joining set below was checked
// against that font with HarfBuzz: these letters keep their separate shape before a following ب.
import {letters,text,type Text} from './learning';
import type {Skill} from './mastery';
import {curriculum} from './curriculum';
import {withheld} from './pronunciation';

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
export const buildWordOf = (word:string):BuildWord => {
 const l=letters.find(x=>x.word===word);if(!l)throw new Error(`Not a curriculum word: ${word}`);
 const chars=[...word];return {glyph:word,letters:chars,roman:l.roman,meaning:l.meaning,level:0};
};
export const buildWords:BuildWord[] = ['پانی','چاند','کتاب','روٹی','انار'].map(buildWordOf).map((w,i)=>({...w,level:i}));
// Every letter's example word, easiest first (fewer letters, then fewer pieces): the pool the 90-day plan builds from.
// Plus the course's own single words made only of base letters (no vowel marks), each from the lesson that teaches it.
// Words whose recording is withheld are left out, since building ends by hearing the word.
export type PoolWord = BuildWord & {lesson:number};
const baseLetters=new Set(letters.map(l=>l.glyph));
export const buildPool:PoolWord[] = [...new Map<string,PoolWord>([
 ...letters.flatMap(l=>l.word?[[l.word,{...buildWordOf(l.word),lesson:0}] as [string,PoolWord]]:[]),
 ...curriculum.flatMap((d,i)=>d.kind==='letters'?[]:d.items.flatMap(it=>{const w=it.main.trim(),ch=[...w];
  return /\s/.test(w)||ch.length<3||ch.length>6||!ch.every(c=>baseLetters.has(c))||withheld(w)||!it.sub||!it.gloss.en?[]:[[w,{glyph:w,letters:ch,roman:it.sub,meaning:it.gloss,level:0,lesson:i+1}] as [string,PoolWord]];})),
].reverse()).values()].reverse().filter(w=>!withheld(w.glyph))
 .sort((a,b)=>a.letters.length-b.letters.length||piecesOf(a.letters).length-piecesOf(b.letters).length).map((w,i)=>({...w,level:i}));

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

// Arrangement feedback for Recall Build: it must not give the spelling away, so it names neither
// the expected letter nor the written word.
// Independent recall must not leak the answer: one neutral retry message, whatever was picked.
export const recallRetry=text('Not this one. Try again, or use a hint if you need one.','यह नहीं। फिर कोशिश करें, या ज़रूरत हो तो संकेत लें।','ليس هذا. حاول مجددًا، أو استخدم تلميحًا إن احتجت.','এটা নয়। আবার চেষ্টা করো, দরকার হলে সংকেত নাও।','Esta no. Inténtalo de nuevo o usa una pista si la necesitas.','یہ نہیں۔ دوبارہ کوشش کریں، یا ضرورت ہو تو اشارہ لیں۔');
export function checkNextRecall(word:BuildWord,placed:number,picked:string):Arrangement {
 const r=checkNext(word,placed,picked);return r.kind==='ok'?r:{kind:r.kind,text:recallRetry};
}

// What changed on screen when the last letter was added. Positions are worked out from the
// letters placed so far, exactly as the font draws the partial word.
export type StepChange =
 | {kind:'first';g:string;pos:Position}
 | {kind:'joined';p:string;g:string;from:Position;to:Position;gpos:Position}
 | {kind:'fresh';p:string;g:string;ppos:Position;gpos:Position};
export function describeStep(placed:string[]):StepChange|null {
 const n=placed.length;if(!n)return null;const g=placed[n-1]!;
 if(n===1)return {kind:'first',g,pos:positionIn(placed,0)};
 const p=placed[n-2]!,gpos=positionIn(placed,n-1);
 return joinsForward(p)?{kind:'joined',p,g,from:positionIn(placed.slice(0,-1),n-2),to:positionIn(placed,n-2),gpos}:{kind:'fresh',p,g,ppos:positionIn(placed,n-2),gpos};
}

// Guided Build shows the word: it is copying, which is practice, not evidence of spelling.
// Recall Build hides it: only a recall right first time, with no hint, counts as independent.
export type BuildMode = 'guided'|'recall';
// Recall hints come in order: 1 = pronunciation (romanisation) shown, 2 = spelling shown.
export type Outcome = 'copied'|'recalled'|'corrected'|'romanised'|'spelled';
export const outcomeOf = (mode:BuildMode,wrong:number,hints:number):Outcome =>
 mode==='guided'?'copied':hints>=2?'spelled':hints===1?'romanised':wrong>0?'corrected':'recalled';

// Word level from the saved history: 0 new, 1 practised (copied or helped), 2 recalled independently once,
// 3 recalled independently on at least two different days, the latest recall included.
export function wordLevelOf(s:Skill|undefined):0|1|2|3 {
 if(!s||s.n===0)return 0;
 const recalls=s.log.map(e=>e.split('|')).filter(e=>e[1]==='recall');const clean=recalls.filter(e=>e[2]==='1');
 if(new Set(clean.map(e=>e[0])).size>=2&&recalls.at(-1)?.[2]==='1')return 3;
 return clean.length?2:1;
}

// The next build, decided only from saved records (before this lesson) and this lesson's results.
// New words are always taught guided first; recall comes only after the word has been met, and a
// shaky build is repeated with support rather than skipped. At most four builds per lesson.
export type BuildTask = {word:number;mode:BuildMode;distractors:number};
const defaultWords=buildWords;
export type BuildResult = {word:number;mode:BuildMode;wrong:number;hints:number};
export const maxBuilds = 4;
export function planNext(saved:Record<string,Skill>|undefined,results:BuildResult[],buildWords:BuildWord[]=defaultWords):BuildTask|null {
 if(results.length>=maxBuilds)return null;
 const key=(i:number)=>`word:${buildWords[i]!.glyph}`;const level=(i:number)=>wordLevelOf(saved?.[key(i)]);
 const done=(i:number,mode:BuildMode)=>results.some(r=>r.word===i&&r.mode===mode);
 const clean=(r:BuildResult)=>r.wrong===0&&r.hints===0;
 // Look-alike tiles: from words already recalled before, then up one per clean build and down one per shaky build.
 const base=Math.min(2,buildWords.filter((_,i)=>level(i)>=2).length);
 const distractors=Math.max(0,Math.min(3,results.reduce((d,r)=>d+(clean(r)?1:-1),base)));
 const task=(word:number,mode:BuildMode):BuildTask=>({word,mode,distractors});
 const last=results.at(-1);
 // 1. A guided build with mistakes is repeated once, guided, before anything else.
 if(last&&last.mode==='guided'&&!clean(last)&&results.filter(r=>r.word===last.word&&r.mode==='guided').length<2)return task(last.word,'guided');
 // 2. A recall that needed help or had mistakes is followed by a guided look at the same word.
 if(last&&last.mode==='recall'&&!clean(last))return task(last.word,'guided');
 const ids=[...buildWords.keys()];
 // 3. A returning learner starts by recalling a word met on an earlier day and not yet mastered.
 if(!results.length){const due=ids.find(i=>level(i)>=1&&level(i)<3);if(due!==undefined)return task(due,'recall');}
 // 4. Recall a word met in this lesson once something else has come between (spacing), or when no new word is left.
 const met=ids.filter(i=>done(i,'guided')&&!done(i,'recall'));
 const newWord=ids.find(i=>level(i)===0&&!results.some(r=>r.word===i));
 const spaced=met.find(i=>last&&last.word!==i);
 if(spaced!==undefined)return task(spaced,'recall');
 // 5. Otherwise teach the next new word, guided.
 if(newWord!==undefined)return task(newWord,'guided');
 if(met.length)return task(met[0]!,'recall');
 const due=ids.find(i=>level(i)<3&&!done(i,'recall'));
 return due!==undefined?task(due,'recall'):null;
}

// Letters journey: one phase over a fixed word list. Guided: every word once, a shaky build repeated
// once with support. Recall: every word once from its meaning, a shaky recall followed by a guided look.
export function planPhase(count:number,phase:BuildMode,results:BuildResult[]):BuildTask|null {
 const clean=(r:BuildResult)=>r.wrong===0&&r.hints===0;const last=results.at(-1);
 const distractors=Math.max(0,Math.min(3,results.reduce((d,r)=>d+(clean(r)?1:-1),0)));
 if(last&&!clean(last)&&(last.mode==='recall'||results.filter(r=>r.word===last.word&&r.mode==='guided').length<2))return {word:last.word,mode:'guided',distractors};
 const word=[...Array(count).keys()].find(i=>!results.some(r=>r.word===i&&r.mode===phase));
 return word===undefined?null:{word,mode:phase,distractors};
}

// Spot the shape: a letter drawn in one joined position; the answer is the word where it sits in that position,
// the other choices are words without that letter. Only joining letters in start/middle/end (their shape changes).
export type FormQuestion = {glyph:string;position:Position;form:string;answer:string;options:string[]};
export function formQuestions(words:BuildWord[],n:number,seed:number):FormQuestion[] {
 const out:FormQuestion[]=[];
 for(let k=0;out.length<n&&k<words.length*3;k++){
  const w=words[(seed*7+k*5)%words.length]!;const i=(seed+k)%w.letters.length;const g=w.letters[i]!;const position=positionIn(w.letters,i);
  if(position==='alone'||out.some(q=>q.glyph===g))continue;
  const others=words.filter(x=>!x.letters.includes(g));if(others.length<2)continue;
  const a=others[(seed+k)%others.length]!.glyph,b=others[(seed+k+3)%others.length]!.glyph;if(a===b)continue;
  const options=[a,b];options.splice((seed+k)%3,0,w.glyph);
  out.push({glyph:g,position,form:formOf(g,position),answer:w.glyph,options});
 }
 return out;
}
