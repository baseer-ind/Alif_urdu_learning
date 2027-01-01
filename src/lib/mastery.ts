// Per-item learning record: lightweight, deterministic and bounded, so it fits in saved progress.
// Keys look like "letter:ت". No AI, no server: every rule below is plain arithmetic on dates and counts.
export type ExerciseKind = 'find'|'listen'|'match'|'build'|'recall';
export const exerciseKinds:ExerciseKind[] = ['find','listen','match','build','recall'];
export type Skill = {
 n:number;          // exercises answered
 first:number;      // answered right on the first try, without a hint
 wrong:number;      // wrong taps, all time
 hints:number;      // hints used, all time
 kinds:ExerciseKind[]; // exercise types completed
 box:number;        // spaced-revision box, 1-5 (Leitner)
 due:string;        // next revision date, YYYY-MM-DD
 log:string[];      // recent history, newest last: "date|kind|firstTry(1/0)|wrong|hints"
};
export type Level = 0|1|2|3; // new, learning, familiar, mastered
export const logLimit = 12, skillLimit = 600;
const intervals = [0,1,2,4,8,16]; // days until the next revision, by box

const addDays = (date:string,days:number):string => {const d=new Date(`${date}T12:00:00`);d.setDate(d.getDate()+days);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const isDate = (v:unknown):v is string => typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v);
const count = (v:unknown):number => typeof v==='number'&&Number.isInteger(v)&&v>=0?Math.min(v,1e6):0;

export function recordAttempt(skills:Record<string,Skill>|undefined,id:string,a:{kind:ExerciseKind;wrong:number;hints:number},date:string):Record<string,Skill> {
 const s=skills?.[id]??{n:0,first:0,wrong:0,hints:0,kinds:[],box:1,due:date,log:[]};
 const firstTry=a.wrong===0&&a.hints===0;
 const box=firstTry?Math.min(s.box+1,5):1;
 const next:Skill={n:s.n+1,first:s.first+(firstTry?1:0),wrong:s.wrong+a.wrong,hints:s.hints+a.hints,kinds:s.kinds.includes(a.kind)?s.kinds:[...s.kinds,a.kind],box,due:addDays(date,intervals[box]!),log:[...s.log,`${date}|${a.kind}|${firstTry?1:0}|${a.wrong}|${a.hints}`].slice(-logLimit)};
 return {...skills,[id]:next};
}

// Mastery comes from demonstrated ability, not age: first-try answers, on different days,
// in at least two kinds of exercise, and still right the last time. Only first-try successes count:
// merely attempting an exercise type (s.kinds) is not evidence of mastery.
// The learning stage a record is at; help is withdrawn stage by stage. Application (using words in sentences)
// happens in the sentence exercises on practice days.
export type Stage='recognise'|'guided'|'recall'|'retain';
export const stageOf=(s:Skill|undefined):Stage=>(['recognise','guided','recall','retain'] as const)[levelOf(s)];
export function levelOf(s:Skill|undefined):Level {
 if(!s||s.n===0)return 0;
 const entries=s.log.map(e=>e.split('|'));const firstTries=entries.filter(e=>e[2]==='1');
 const firstTryDays=new Set(firstTries.map(e=>e[0])),firstTryKinds=new Set(firstTries.map(e=>e[1]));
 const recent=entries.slice(-5);const recentAccuracy=recent.filter(e=>e[2]==='1').length/recent.length;
 if(firstTryDays.size>=3&&firstTryKinds.size>=2&&entries.at(-1)?.[2]==='1'&&recentAccuracy>=.8)return 3;
 if(s.first>=2&&s.kinds.length>=2)return 2;
 return 1;
}
export const isDue = (s:Skill|undefined,today:string):boolean => Boolean(s&&s.n>0&&s.due<=today);
export function masterySummary(skills:Record<string,Skill>|undefined,today:string) {
 const all=Object.entries(skills??{});
 // Only words come back on practice days, so only words count as due.
 return {seen:all.length,mastered:all.filter(([,s])=>levelOf(s)===3).length,due:all.filter(([id,s])=>id.startsWith('word:')&&isDue(s,today)&&levelOf(s)<3).length};
}

// Keep only well-formed records; drop anything else so a damaged save never breaks a lesson.
export function normalizeSkills(value:unknown):Record<string,Skill>|undefined {
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined;
 const out:Record<string,Skill>={};
 for(const [id,raw] of Object.entries(value as Record<string,unknown>).slice(0,skillLimit)){
  if(typeof id!=='string'||id.length>40||!raw||typeof raw!=='object')continue;
  const r=raw as Partial<Record<keyof Skill,unknown>>;
  if(!isDate(r.due))continue;
  const kinds=Array.isArray(r.kinds)?exerciseKinds.filter(k=>(r.kinds as unknown[]).includes(k)):[];
  const log=Array.isArray(r.log)?r.log.filter((e):e is string=>typeof e==='string'&&/^\d{4}-\d{2}-\d{2}\|(find|listen|match|build|recall)\|[01]\|\d{1,4}\|\d{1,4}$/.test(e)).slice(-logLimit):[];
  const n=count(r.n),first=Math.min(count(r.first),n),box=Math.min(Math.max(count(r.box),1),5);
  out[id]={n,first,wrong:count(r.wrong),hints:count(r.hints),kinds,box,due:r.due,log};
 }
 return Object.keys(out).length?out:undefined;
}
