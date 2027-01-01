// Alif Plus tools. Built only from the Urdu alphabet (letter shapes and names are public-domain facts) and the
// learner's own activity and words. No lesson words, book stories or recorded audio: those are licensed for
// educational use and stay in the free course.
import {letters} from '@/lib/learning';
import {levelOf,type Level,type Skill} from '@/lib/mastery';

// Letters that share a base shape and differ by dots or small marks: the pairs learners confuse.
export const families:string[][] = [['ب','پ','ت','ٹ','ث'],['ج','چ','ح','خ'],['د','ڈ','ذ'],['ر','ڑ','ز','ژ'],['س','ش'],['ص','ض'],['ط','ظ'],['ع','غ'],['ف','ق'],['ک','گ'],['ن','ں'],['ہ','ھ'],['ی','ے'],['ا','ل','م','و']];
export const familyOf = (g:string) => families.find(f=>f.includes(g)) ?? [g];
const glyphs = letters.map(l=>l.glyph);
export const nameOf = (g:string) => letters.find(l=>l.glyph===g)?.name ?? g;

export type LetterStat = {glyph:string;level:Level;n:number;accuracy:number|null;wrong:number;due:boolean};
export function letterStats(skills:Record<string,Skill>|undefined,today:string):LetterStat[] {
 return glyphs.map(g=>{const s=skills?.[`letter:${g}`];return {glyph:g,level:levelOf(s),n:s?.n??0,accuracy:s&&s.n?s.first/s.n:null,wrong:s?.wrong??0,due:!!s&&s.n>0&&s.due<=today};});
}

// Deterministic shuffle so a session can be rebuilt after a refresh and tests are stable.
const rng = (seed:number) => () => {seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
const shuffle = <T,>(a:T[],r:()=>number) => {const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j]!,b[i]!];}return b;};

export type Question = {glyph:string;kind:'name'|'shape';options:string[]};
// Weight each letter by how much it needs work: unseen or shaky letters most, due ones more, mastered ones least.
export const weight = (s:LetterStat) => (s.level===3?1:s.level===2?3:6)+(s.due?3:0)+Math.min(s.wrong,6)+(s.accuracy!==null&&s.accuracy<.6?3:0);
function options(g:string,r:()=>number){const fam=familyOf(g).filter(x=>x!==g);const rest=shuffle(glyphs.filter(x=>x!==g&&!fam.includes(x)),r);return shuffle([g,...shuffle(fam,r).slice(0,2),...rest].slice(0,4),r);}
export function adaptiveSession(stats:LetterStat[],size:number,seed:number):Question[] {
 const r=rng(seed);const pool=stats.flatMap(s=>Array.from({length:weight(s)},()=>s.glyph));const out:Question[]=[];const used=new Set<string>();
 while(out.length<size&&used.size<glyphs.length){const g=pool[Math.floor(r()*pool.length)]!;if(used.has(g))continue;used.add(g);out.push({glyph:g,kind:r()<.5?'name':'shape',options:options(g,r)});}
 return out;
}
// The assessment covers every family, each letter at most once, no hints; results are reported per family.
export function assessment(seed:number,size=20):Question[] {
 const r=rng(seed);const picks=families.map(f=>f[Math.floor(r()*f.length)]!);const others=shuffle(glyphs.filter(g=>!picks.includes(g)),r);
 return shuffle([...picks,...others].slice(0,size),r).map((g,i)=>({glyph:g,kind:i%2?'shape':'name',options:options(g,r)}));
}
export function familyResults(qs:Question[],answers:Record<number,boolean>) {
 return families.map(f=>{const idx=qs.map((q,i)=>[q,i] as const).filter(([q])=>f.includes(q.glyph));return {family:f,asked:idx.length,right:idx.filter(([,i])=>answers[i]).length};}).filter(x=>x.asked>0);
}

// The last 7 days, from the learner's own practice log (each skill keeps its recent attempts with dates).
export function weeklyReport(skills:Record<string,Skill>|undefined,dates:string[],today:string) {
 const from=new Date(`${today}T12:00:00`);from.setDate(from.getDate()-6);const start=from.toISOString().slice(0,10);
 const entries=Object.entries(skills??{}).flatMap(([id,s])=>s.log.map(e=>({id,parts:e.split('|')}))).filter(e=>e.parts[0]!>=start&&e.parts[0]!<=today);
 const firstTry=entries.filter(e=>e.parts[2]==='1').length;
 const byLetter=new Map<string,{n:number;right:number}>();
 for(const e of entries)if(e.id.startsWith('letter:')){const g=e.id.slice(7);const v=byLetter.get(g)??{n:0,right:0};v.n++;if(e.parts[2]==='1')v.right++;byLetter.set(g,v);}
 const practised=[...byLetter.entries()].map(([glyph,v])=>({glyph,...v,accuracy:v.right/v.n}));
 return {start,end:today,activeDays:new Set([...dates.filter(d=>d>=start&&d<=today),...entries.map(e=>e.parts[0]!)]).size,answers:entries.length,accuracy:entries.length?firstTry/entries.length:null,
  strongest:practised.filter(p=>p.n>=2).sort((a,b)=>b.accuracy-a.accuracy||b.n-a.n).slice(0,5),needsWork:practised.filter(p=>p.accuracy<.8).sort((a,b)=>a.accuracy-b.accuracy||b.n-a.n).slice(0,5)};
}

// Custom worksheet lines: the learner's own words (Urdu script only, trimmed and bounded), or their weakest letters.
export const worksheetLines = (input:string) => input.split(/[\n,،]+/).map(s=>s.replace(/[^\u0600-\u06FF\u0750-\u077F\s]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,12).map(s=>s.slice(0,24));
