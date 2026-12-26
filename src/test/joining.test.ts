// Slice 3 prototype: joining positions, word pieces and arrangement feedback.
import {describe,expect,it} from 'vitest';
import {letters} from '@/lib/learning';
import {buildWords,checkNext,checkNextRecall,recallRetry,describeStep,formOf,joinsForward,nonJoining,outcomeOf,piecesOf,planNext,planPhase,positionIn,positionsOf,wordLevelOf,type BuildResult} from '@/lib/joining';
import {normalizeSkills,recordAttempt} from '@/lib/mastery';

describe('joining',()=>{
 it('has exactly the ten curriculum letters checked against the font as non-joining',()=>{
  expect([...nonJoining].sort()).toEqual(['ا','د','ڈ','ذ','ر','ڑ','ز','ژ','و','ے'].sort());
  for(const g of nonJoining)expect(letters.some(l=>l.glyph===g),g).toBe(true);
  expect(letters.filter(l=>joinsForward(l.glyph))).toHaveLength(28);
 });
 it('works out each letter position from its neighbours',()=>{
  const w=[...'پانی'];expect(w.map((_,i)=>positionIn(w,i))).toEqual(['start','end','start','end']);
  const k=[...'کتاب'];expect(k.map((_,i)=>positionIn(k,i))).toEqual(['start','middle','end','alone']);
  const r=[...'روٹی'];expect(r.map((_,i)=>positionIn(r,i))).toEqual(['alone','alone','start','end']);
 });
 it('asks the font for a form with zero-width joiners, and only offers real positions',()=>{
  expect(formOf('ت','middle')).toBe('\u200dت\u200d');expect(formOf('ت','alone')).toBe('ت');
  expect(positionsOf('ر')).toEqual(['alone','end']);expect(positionsOf('ب')).toHaveLength(4);
 });
 it('splits words into pieces after each non-joining letter',()=>{
  expect(piecesOf([...'انار'])).toEqual(['ا','نا','ر']);expect(piecesOf([...'چاند'])).toEqual(['چا','ند']);
 });
 it('uses curriculum words only, in order of difficulty',()=>{
  for(const w of buildWords)expect(letters.some(l=>l.word===w.glyph),w.glyph).toBe(true);
  expect(buildWords.map(w=>w.level)).toEqual([0,1,2,3,4]);
 });
 it('explains a letter tapped too early and a letter not in the word',()=>{
  const w=buildWords[0]!;// پانی
  expect(checkNext(w,0,'پ').kind).toBe('ok');
  expect(checkNext(w,0,'ن')).toMatchObject({kind:'later'});
  expect(checkNext(w,0,'ن').text.en).toBe('ن is in پانی, but later. Urdu is read from the right: پ comes next.');
  expect(checkNext(w,1,'ب').text.en).toBe('پانی has no ب. Look for ا.');
  for(const v of Object.values(checkNext(w,1,'ب').text))expect(v).not.toMatch(/\{/);
 });
 it('stores word building in the mastery record without breaking saved data',()=>{
  const s=recordAttempt(undefined,'word:پانی',{kind:'build',wrong:0,hints:0},'2026-12-20');
  expect(normalizeSkills(s)).toEqual(s);
 });

 it('describes what the font shows as each letter is added, including earlier letters changing shape',()=>{
  const steps=(w:string)=>[...w].map((_,i)=>describeStep([...w].slice(0,i+1)));
  expect(steps('کتاب')).toEqual([
   {kind:'first',g:'ک',pos:'alone'},
   {kind:'joined',p:'ک',g:'ت',from:'alone',to:'start',gpos:'end'},
   {kind:'joined',p:'ت',g:'ا',from:'end',to:'middle',gpos:'end'},
   {kind:'fresh',p:'ا',g:'ب',ppos:'end',gpos:'alone'},
  ]);
  expect(steps('روٹی')).toEqual([
   {kind:'first',g:'ر',pos:'alone'},
   {kind:'fresh',p:'ر',g:'و',ppos:'alone',gpos:'alone'},
   {kind:'fresh',p:'و',g:'ٹ',ppos:'alone',gpos:'alone'},
   {kind:'joined',p:'ٹ',g:'ی',from:'alone',to:'start',gpos:'end'},
  ]);
  // Every message matches the strip: the changed letter's new position is its position in the partial word.
  for(const w of buildWords)w.letters.forEach((_,i)=>{const part=w.letters.slice(0,i+1);const c=describeStep(part)!;
   if(c.kind==='joined'){expect(c.to).toBe(positionIn(part,i-1));expect(c.gpos).toBe(positionIn(part,i));}});
 });
 it('never gives the spelling away in recall feedback',()=>{
  const w=buildWords[2]!;// کتاب
  for(const picked of ['ا','ب','پ']){const r=checkNextRecall(w,0,picked);expect(r.text).toEqual(recallRetry);for(const v of Object.values(r.text))expect(v).not.toContain(w.glyph);}
  // A letter that is in the word later gets the same message as one that is not in it at all.
  expect(checkNextRecall(w,0,'ا').text).toEqual(checkNextRecall(w,0,'پ').text);
 });
});

describe('guided versus recall',()=>{
 const day=(d:number)=>`2026-12-${String(d).padStart(2,'0')}`;
 const rec=(s:ReturnType<typeof recordAttempt>|undefined,kind:'build'|'recall',d:number,wrong=0,hints=0)=>recordAttempt(s,'word:x',{kind,wrong,hints},day(d));
 it('labels each build as copied, recalled, corrected, romanised or spelled',()=>{
  expect(outcomeOf('guided',0,0)).toBe('copied');expect(outcomeOf('recall',0,0)).toBe('recalled');
  expect(outcomeOf('recall',0,1)).toBe('romanised');expect(wordLevelOf(rec(rec(undefined,'recall',1,0,1),'recall',2,0,2)['word:x'])).toBe(1);expect(outcomeOf('recall',1,2)).toBe('spelled');expect(outcomeOf('recall',2,0)).toBe('corrected');
 });
 it('never treats copying as spelling mastery, however often it is done',()=>{
  let s=rec(undefined,'build',1);for(let d=2;d<=9;d++)s=rec(s,'build',d);
  expect(wordLevelOf(s['word:x'])).toBe(1);
 });
 it('needs independent recall on two days for mastery; hints and mistakes do not count',()=>{
  let s=rec(undefined,'build',1);s=rec(s,'recall',1,0,1);expect(wordLevelOf(s['word:x'])).toBe(1);
  s=rec(s,'recall',2,1,0);expect(wordLevelOf(s['word:x'])).toBe(1);
  s=rec(s,'recall',3);expect(wordLevelOf(s['word:x'])).toBe(2);
  s=rec(s,'recall',3);expect(wordLevelOf(s['word:x'])).toBe(2);// same day again
  s=rec(s,'recall',5);expect(wordLevelOf(s['word:x'])).toBe(3);
  s=rec(s,'recall',6,0,1);expect(wordLevelOf(s['word:x'])).toBe(2);// the latest recall needed help
 });
});

describe('build planning',()=>{
 const r=(word:number,mode:'guided'|'recall',wrong=0,hints=0):BuildResult=>({word,mode,wrong,hints});
 const run=(saved:Parameters<typeof planNext>[0],outcomes:((t:NonNullable<ReturnType<typeof planNext>>)=>BuildResult)[])=>{const res:BuildResult[]=[];const tasks=[];
  for(const o of outcomes){const t=planNext(saved,res);if(!t)break;tasks.push(t);res.push(o(t));}return {tasks,next:planNext(saved,res)};};
 const clean=(t:{word:number;mode:'guided'|'recall'})=>r(t.word,t.mode);
 it('teaches a new learner two words guided, then recalls them, spaced apart',()=>{
  const {tasks,next}=run(undefined,[clean,clean,clean,clean]);
  expect(tasks.map(t=>`${t.mode}:${t.word}`)).toEqual(['guided:0','guided:1','recall:0','recall:1']);
  expect(tasks.map(t=>t.distractors)).toEqual([0,1,2,3]);expect(next).toBeNull();
 });
 it('repeats a guided word that had mistakes instead of moving on, and lowers the difficulty',()=>{
  const {tasks}=run(undefined,[t=>r(t.word,t.mode,2),clean,clean]);
  expect(tasks.map(t=>`${t.mode}:${t.word}`)).toEqual(['guided:0','guided:0','guided:1']);
  expect(tasks[1]!.distractors).toBe(0);
 });
 it('follows a recall that needed help with a guided look at the same word',()=>{
  const {tasks}=run(undefined,[clean,clean,t=>r(t.word,t.mode,0,1),clean]);
  expect(tasks.map(t=>`${t.mode}:${t.word}`)).toEqual(['guided:0','guided:1','recall:0','guided:0']);
 });
 it('never asks for recall of a word the learner has not met',()=>{
  for(const outcomes of [[clean,clean,clean,clean],[(t:{word:number;mode:'guided'|'recall'})=>r(t.word,t.mode,1),clean,clean,clean]]){
   const {tasks}=run(undefined,outcomes);const met=new Set<number>();
   for(const t of tasks){if(t.mode==='recall')expect(met.has(t.word)).toBe(true);met.add(t.word);}}
 });
 it('starts a returning learner with recall of a word met on an earlier day, then teaches a new one',()=>{
  const saved=recordAttempt(undefined,'word:پانی',{kind:'build',wrong:0,hints:0},'2026-12-19');
  const {tasks}=run(saved,[clean,clean]);
  expect(tasks.map(t=>`${t.mode}:${t.word}`)).toEqual(['recall:0','guided:1']);
 });
});

describe('planPhase (letters journey)',()=>{
 const run=(phase:'guided'|'recall',outcomes:[number,number][])=>{const res:BuildResult[]=[];const seen:string[]=[];
  for(const [wrong,hints] of outcomes){const t=planPhase(3,phase,res);if(!t)break;seen.push(`${t.word}${t.mode[0]}`);res.push({word:t.word,mode:t.mode,wrong,hints});}
  return {seen,next:planPhase(3,phase,res)};};
 it('guides every word once, repeating a shaky build once',()=>{
  expect(run('guided',[[0,0],[1,0],[1,0],[0,0]])).toEqual({seen:['0g','1g','1g','2g'],next:null});
 });
 it('recalls every word once, with a guided look after a shaky recall',()=>{
  expect(run('recall',[[0,0],[0,1],[0,0],[0,0]])).toEqual({seen:['0r','1r','1g','2r'],next:null});
 });
});

describe('spot the shape', () => {
  it('asks only for shapes that change, with one right word and two words without the letter', async () => {
    const {buildPool, formQuestions, positionIn} = await import('@/lib/joining');
    const qs = formQuestions(buildPool, 5, 3);
    expect(qs).toHaveLength(5);
    for (const q of qs) {
      expect(q.position).not.toBe('alone');
      const w = buildPool.find(x => x.glyph === q.answer)!;
      expect(w.letters.some((c, i) => c === q.glyph && positionIn(w.letters, i) === q.position)).toBe(true);
      expect(q.options.filter(o => o !== q.answer).every(o => ![...o].includes(q.glyph))).toBe(true);
      expect(new Set(q.options).size).toBe(3);
    }
  });
});
