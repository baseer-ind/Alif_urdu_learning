import {letters,type Letter,text,award,localDate,unlocked,challengeComplete,challengeLessons,totalLessons,type Progress,type Text} from './learning';
import {curriculum,dayPlan,dayInfo,type Item} from './curriculum';
import {stories,storyTask,storyParts,type StorySentence} from './stories';
import {isDue,levelOf,type Skill} from './mastery';
import {buildPool} from './joining';
import {withheld} from './pronunciation';

// The 3-month plan. Part 1 (days 1-30) is the 30-day basics challenge, lessons
// 1-36. Part 2 (days 31-60) is reading: lessons 37-55 with practice days spread
// between them. Part 3 (days 61-90) is stories and writing: lessons 56-62 and twelve
// stories, again with practice days. Days 30, 60 and 90 end with a reading check.
// Lessons still unlock one after another; days unlock when the day before is done.

export type Part = 1|2|3;
export type Activity =
 | {kind:'lesson'; lesson:number}
 | {kind:'story'; id:string}
 | {kind:'review'; items:Item[]}
 | {kind:'dictation'; items:Item[]}
 | {kind:'check'; items:Item[]}
 | {kind:'build'; words:string[]}     // join letters into words, guided then from memory
 | {kind:'understand'; id:string; part:number}
 | {kind:'trace'; glyphs:string[]}
 | {kind:'forms'; words:string[]}     // spot a letter's joined shape inside words
 | {kind:'compose'; items:Item[]}    // put a sentence's words in order from its meaning
 | {kind:'pairs'; items:Item[]}      // connect words to their meanings
 | {kind:'cloze'; items:Item[]}      // complete a sentence
 | {kind:'mistake'; items:Item[]};   // find the word that does not belong     // write over each new letter   // read a story's lines for meaning, then put it in order
export type PlanDay = {day:number; part:Part; activities:Activity[]; paper:Text};

export const planDays = 90;
export const partDays:Record<Part,[number,number]> = {1:[1,30],2:[31,60],3:[61,90]};
export const partOf = (day:number):Part => day<=30?1:day<=60?2:3;

const itemsOf = (lesson:number):Item[] => {const d=curriculum[lesson-1];return d&&d.kind!=='letters'?d.items:[];};
const bare = (s:string) => s.replace(/[\u064B-\u065F\u0670]/g,'');
// Dictation words: one short word whose recording is not withheld (dictation needs the sound).
const isWord = (it:Item) => !/[\s،]/.test(it.main.trim()) && bare(it.main).length>=2 && it.main.length<=8 && !withheld(it.main);
const isReviewable = (it:Item) => bare(it.main).length>=2 && it.main.length<=60;
const isShortSentence = (it:Item) => /\s/.test(it.main) && it.main.length>=10 && it.main.length<=60;
// Deterministic spread: take `n` items from `pool`, stepping through it from a day-based offset.
function spread(pool:Item[],n:number,seed:number):Item[] {
 const unique=[...new Map(pool.map(it=>[it.main,it])).values()];
 if(unique.length<=n)return unique;
 const out:Item[]=[];const step=Math.max(1,Math.floor(unique.length/n));
 for(let k=0;out.length<n&&k<unique.length*2;k++){const it=unique[(seed*7+k*step)%unique.length]!;if(!out.includes(it))out.push(it);}
 return out;
}
const range = (a:number,b:number) => Array.from({length:b-a+1},(_,k)=>a+k);
// Practice material comes from the lessons learned so far, weighted to recent ones.
function practice(lastLesson:number,day:number):Activity[] {
 const recent=range(Math.max(14,lastLesson-5),lastLesson).flatMap(itemsOf).filter(isReviewable);
 const older=range(14,Math.max(14,lastLesson-6)).flatMap(itemsOf).filter(isReviewable);
 const review=[...spread(recent,5,day),...spread(older,3,day)];
 const words=range(14,lastLesson).flatMap(itemsOf).filter(isWord);
 // Word building: words from lessons learned so far, easiest first, moving through them over days 31-89.
 const known=buildPool.filter(w=>w.lesson<=lastLesson);const at=Math.round((day-31)/58*Math.max(0,known.length-4));
 // One more kind of practice, rotating: letter shapes inside words, building a sentence, connecting words to meanings,
 // completing a sentence, finding the wrong word. Sentence kinds need three sentences learned; otherwise letter shapes.
 const sentences=range(34,lastLesson).flatMap(itemsOf).filter(it=>isShortSentence(it)&&it.main.trim().split(/\s+/).length<=7);
 const kind=(['forms','compose','pairs','cloze','mistake'] as const)[day%5]!;const glossed=[...new Map(words.map(w=>[w.gloss.en,w])).values()];
 const extra:Activity=kind==='pairs'&&glossed.length>=5?{kind,items:spread(glossed,5,day)}:(kind==='compose'||kind==='cloze'||kind==='mistake')&&sentences.length>=4?{kind,items:spread(sentences,kind==='compose'?3:4,day)}:{kind:'forms',words:known.map(w=>w.glyph)};
 return [{kind:'review',items:review},{kind:'build',words:known.slice(at,at+4).map(w=>w.glyph)},extra,{kind:'dictation',items:spread(words,5,day)}];
}
// Personal revision: on a practice day, up to half the slots go to this learner's own due or weak
// words (wrong answers come back the next day, then at growing intervals); the rest stay as planned.
// Letters come back as their letter name; one record per letter, shared with the letter lessons.
const allSame = (s:string) => text(s,s,s,s,s,s);
export const letterItem = (l:Letter):Item => ({main:l.glyph,sub:l.name,gloss:allSame(`${l.name} · ${l.sound}`)});
export const isLetter = (it:Item) => letters.some(l=>l.glyph===it.main);
export const skillOf = (it:Item) => isLetter(it)?`letter:${it.main}`:lineKeys.get(it.main)??`word:${it.main}`;
export const recordable = (it:Item) => skillOf(it).length<=40; // the saved-progress limit for record names
// Wrong choices for a letter: its neighbours in the alphabet, which are mostly its look-alikes (ب پ ت ٹ ث).
export function letterChoices(it:Item,n=2):Item[] {
 const i=letters.findIndex(l=>l.glyph===it.main);
 return [...new Set([letters[i+1]??letters[i-2],letters[i-1]??letters[i+2],letters[i+2]??letters[i-3]])].filter((l):l is Letter=>Boolean(l)).slice(0,n).map(letterItem);
}
// One record per thing learned: letter:<glyph>, word:<word>, line:<story>:<n>. Any record turns back into a question.
const lineKeys=new Map(stories.flatMap(st=>st.sentences.map((x,k)=>[x.urdu,`line:${st.id}:${k}`] as const)));
const wordItems=new Map([...letters.flatMap(l=>l.word?[{main:l.word,sub:l.roman,gloss:l.meaning} as Item]:[]),...curriculum.flatMap(d=>d.kind==='letters'?[]:d.items)].map(it=>[it.main,it]));
export function itemOfSkill(id:string):Item|undefined {
 const [kind,...rest]=id.split(':');const key=rest.join(':');
 if(kind==='letter'){const l=letters.find(x=>x.glyph===key);return l&&letterItem(l);}
 if(kind==='word')return wordItems.get(key);
 if(kind==='line'){const [sid,n]=[rest.slice(0,-1).join(':'),Number(rest.at(-1))];const x=stories.find(st=>st.id===sid)?.sentences[n];return x&&{main:x.urdu,sub:x.roman,gloss:x.meaning};}
 return undefined;
}
// What to revise, most urgent first: due records (oldest first; a mastered item comes back only when its interval is up),
// then weak ones (mistakes and not yet familiar). Mastered items that are not due never come back early.
export function revisionQueue(skills:Record<string,Skill>|undefined,today:string):{id:string;item:Item;s:Skill}[] {
 return Object.entries(skills??{}).flatMap(([id,s])=>{const item=itemOfSkill(id);return item&&(isDue(s,today)||(s.wrong>0&&levelOf(s)<=1))?[{id,item,s}]:[];})
  .sort((a,b)=>Number(isDue(b.s,today))-Number(isDue(a.s,today))||a.s.due.localeCompare(b.s.due)||levelOf(a.s)-levelOf(b.s)||b.s.wrong/b.s.n-a.s.wrong/a.s.n);
}
// Skill challenge: things nearly mastered (level 2) and not yet due; answering them now proves them, so they move to mastered sooner.
export const challengeQueue = (skills:Record<string,Skill>|undefined,today:string) => Object.entries(skills??{}).flatMap(([id,s])=>{const item=itemOfSkill(id);return item&&levelOf(s)===2&&!isDue(s,today)?[{id,item,s}]:[];}).sort((a,b)=>a.s.due.localeCompare(b.s.due));
// Today's goal: the day's activities, plus a revision session when something is due.
export function dailyGoal(day:number,p:Progress,today:string){const acts=planDay(day)?.activities??[];const revise=revisionQueue(p.skills,today).length>0;
 return {done:acts.filter(a=>activityDone(a,day,p)).length+Number(revise&&p.tasks.includes(`revise:${today}`)),total:acts.length+Number(revise||p.tasks.includes(`revise:${today}`))};}
// The learner's weak spots: missed more than once in a while and still not familiar.
export const weaknesses = (skills:Record<string,Skill>|undefined) => Object.entries(skills??{}).flatMap(([id,s])=>{const item=itemOfSkill(id);return item&&s.wrong>0&&levelOf(s)<=1?[{id,item,s}]:[];}).sort((a,b)=>b.s.wrong/b.s.n-a.s.wrong/a.s.n).slice(0,5);
// Two wrong choices of the same kind: look-alike letters, other lines of the same story, or other words.
// n=3 for things the learner already knows: one more near miss, so harder questions follow demonstrated mastery, not age.
export function choicesFor(item:Item,items:Item[],n=2):Item[] {
 if(isLetter(item))return letterChoices(item,n);
 const key=lineKeys.get(item.main);
 if(key){const sid=key.split(':').slice(1,-1).join(':');const at=Number(key.split(':').at(-1));const lines=stories.find(st=>st.id===sid)!.sentences;
  return [...new Set([lines[at+1]??lines[at-2],lines[at-1]??lines[at+2],lines[at+2]??lines[at-3]])].filter((x):x is StorySentence=>Boolean(x)).slice(0,n).map(x=>({main:x.urdu,sub:x.roman,gloss:x.meaning}));}
 const words=[...items,...wordItems.values()].filter(x=>x.main!==item.main&&!isLetter(x)&&!lineKeys.has(x.main)&&x.gloss.en!==item.gloss.en);
 const k=[...item.main].reduce((h,c)=>h*31+c.charCodeAt(0),7)>>>0;
 return [...new Set([words[k%words.length],words[(k+3)%words.length],words[(k+7)%words.length]])].filter((x):x is Item=>Boolean(x)).slice(0,n);
}
export function personalize(kind:'review'|'dictation',planned:Item[],skills:Record<string,Skill>|undefined,today:string):Item[] {
 if(!skills)return planned;
 const fits=kind==='dictation'?isWord:(it:Item)=>isReviewable(it)||isLetter(it);
 const weak=revisionQueue(skills,today).filter(x=>fits(x.item)&&recordable(x.item)).map(x=>x.item).slice(0,Math.ceil(planned.length/2));
 const settled=(it:Item)=>{const s=skills[skillOf(it)];return levelOf(s)===3&&!isDue(s,today);}; // mastered and not due: skip
 const rest=planned.filter(it=>!weak.some(w=>w.main===it.main));
 const fresh=rest.filter(it=>!settled(it));const out=[...weak,...fresh];
 return [...out,...rest.filter(settled)].slice(0,Math.max(Math.min(3,planned.length),Math.min(out.length,planned.length)));
}
const check = (lessons:number[],day:number):Activity => ({kind:'check',items:spread(lessons.flatMap(itemsOf).filter(isShortSentence),3,day)});

const paper = {
 letters:text('Copy today’s letters and words 5 times in your notebook.','आज के अक्षर और शब्द अपनी कॉपी में 5 बार लिखें।','انسخ حروف اليوم وكلماته 5 مرات في دفترك.','আজকের অক্ষর ও শব্দ খাতায় ৫ বার লেখো।','Copia las letras y palabras de hoy 5 veces en tu cuaderno.','آج کے حروف اور الفاظ اپنی کاپی میں 5 بار لکھیں۔'),
 sentences:text('Copy two sentences from today’s lesson into your notebook.','आज के पाठ से दो वाक्य अपनी कॉपी में लिखें।','انسخ جملتين من درس اليوم في دفترك.','আজকের পাঠ থেকে দুটি বাক্য খাতায় লেখো।','Copia dos frases de la lección de hoy en tu cuaderno.','آج کے سبق سے دو جملے اپنی کاپی میں لکھیں۔'),
 dictation:text('Keep today’s dictation page and show it to a grown-up.','आज का इमला वाला पन्ना किसी बड़े को दिखाएँ।','احتفظ بصفحة إملاء اليوم وأرِها لشخص كبير.','আজকের শ্রুতলিপির পাতা বড় কাউকে দেখাও।','Guarda la página del dictado de hoy y enséñasela a un adulto.','آج کا املا والا صفحہ کسی بڑے کو دکھائیں۔'),
 story:text('Write three sentences about the story in your own words.','कहानी के बारे में अपने शब्दों में तीन वाक्य लिखें।','اكتب ثلاث جمل عن القصة بكلماتك.','গল্পটি নিয়ে নিজের ভাষায় তিনটি বাক্য লেখো।','Escribe tres frases sobre el cuento con tus palabras.','کہانی کے بارے میں اپنے الفاظ میں تین جملے لکھیں۔'),
 check:text('Write the three check sentences neatly in your notebook.','जाँच वाले तीनों वाक्य साफ़-साफ़ अपनी कॉपी में लिखें।','اكتب جمل الاختبار الثلاث بخط مرتّب في دفترك.','পরীক্ষার তিনটি বাক্য খাতায় সুন্দর করে লেখো।','Escribe con buena letra las tres frases de la prueba en tu cuaderno.','جانچ کے تینوں جملے صاف صاف اپنی کاپی میں لکھیں۔'),
};

// Writing practice: a letter lesson's new letters, or three of a lesson's own words (base letters only, from the build pool).
function traceFor(lessons:number[]):string[] {
 const ls=lessons.flatMap(l=>{const d=curriculum[l-1];return d?.kind==='letters'?d.letters.map(i=>letters[i]!.glyph):[];});
 return ls.length?ls:buildPool.filter(w=>lessons.includes(w.lesson)).slice(0,3).map(w=>w.glyph);
}
function build():PlanDay[] {
 const days:PlanDay[]=[];
 dayPlan.forEach((lessons,k)=>{const day=k+1;const acts:Activity[]=lessons.map(lesson=>({kind:'lesson',lesson}));
  const glyphs=traceFor(lessons);if(glyphs.length)acts.push({kind:'trace',glyphs});if(day===30)acts.push(check([34,35,36],day));
  days.push({day,part:1,activities:acts,paper:day===30?paper.check:lessons.every(l=>l<=22)?paper.letters:paper.sentences});});
 // Parts 2 and 3: content on two days of every three, practice on the third.
 const fill=(first:number,content:(number|string)[],checkLessons:number[]):void=>{
  let next=0;let last=first===31?challengeLessons:55;
  // Spread the practice days evenly between the content days.
  const practiceDays=29-content.length;
  for(let day=first;day<first+29;day++){
   const slot=day-first;const isPractice=Math.floor((slot+1)*practiceDays/29)>Math.floor(slot*practiceDays/29);
   const item=isPractice?undefined:content[next];
   if(item===undefined){days.push({day,part:partOf(day),activities:practice(last,day),paper:paper.dictation});continue;}
   next++;
   if(typeof item==='number'){last=item;const glyphs=traceFor([item]);days.push({day,part:partOf(day),activities:[{kind:'lesson',lesson:item},...(glyphs.length?[{kind:'trace' as const,glyphs}]:[])],paper:paper.sentences});}
   else days.push({day,part:partOf(day),activities:[{kind:'story',id:item},...storyParts(stories.find(s=>s.id===item)!.sentences.length).map((_,part)=>({kind:'understand' as const,id:item,part}))],paper:paper.story});
  }
  if(next!==content.length)throw new Error(`plan: ${content.length-next} items did not fit in days ${first}-${first+28}`);
  const end=first+29;days.push({day:end,part:partOf(end),activities:[practice(last,end)[0]!,check(checkLessons,end)],paper:paper.check});
 };
 fill(31,range(37,55),[39,41,44,47,51]);
 fill(61,[56,'thirsty-crow','my-house-full',57,'ant-and-grasshopper','honest-woodcutter','clever-fox-full',58,'lion-and-mouse','price-of-a-lie-full',59,'sun-and-wind','my-family','crows-plan-full',60,'tortoise-and-hare','tortoise-race-full',61,62],[59,60,61]);
 return days;
}
export const plan:PlanDay[] = build();

// Load-time guards: 90 days, every lesson exactly once and in order, real stories, non-empty practice.
{
 const lessons=plan.flatMap(d=>d.activities.flatMap(a=>a.kind==='lesson'?[a.lesson]:[]));
 if(plan.length!==planDays||plan.some((d,k)=>d.day!==k+1))throw new Error('plan must have days 1-90');
 if(lessons.join()!==range(1,totalLessons).join())throw new Error('plan must cover every lesson once, in order');
 for(const d of plan)for(const a of d.activities){
  if(a.kind==='story'&&!stories.some(s=>s.id===a.id))throw new Error(`plan day ${d.day}: unknown story ${a.id}`);
  if((a.kind==='review'||a.kind==='dictation'||a.kind==='check')&&a.items.length<3)throw new Error(`plan day ${d.day}: too few ${a.kind} items`);
 }
}

export const dayTask = (day:number,kind:'review'|'dictation'|'check'|'paper'|'story'|'build'|'understand'|'trace'|'forms'|'compose'|'pairs'|'cloze'|'mistake') => `day-${day}:${kind}`;
// Day tasks count toward the streak like lessons do.
export function awardDayTask(p:Progress,task:string,xp:number,date=localDate()):Progress {const next=award(p,task,xp);return next.dates.includes(date)?next:{...next,dates:[...next.dates,date]};}
// Part 1 keeps the original task name, so progress saved before stories had parts still counts.
export const understandTask = (day:number,part:number) => `${dayTask(day,'understand')}${part?`-${part+1}`:''}`;
export const planDay = (day:number):PlanDay|undefined => plan[day-1];
export function activityDone(a:Activity,day:number,p:Progress):boolean {
 switch(a.kind){
  case 'lesson': return p.completed.includes(a.lesson);
  case 'story': return p.tasks.includes(storyTask(a.id))||p.tasks.includes(dayTask(day,'story'));
  case 'understand': return p.tasks.includes(understandTask(day,a.part));
  default: return p.tasks.includes(dayTask(day,a.kind));
 }
}
// The notebook task is encouraged but never blocks the next day.
// Word building and story understanding joined the plan later: a day finished before then (its other
// activities done and the learner already working on a later day) stays finished, so no later day relocks.
const added = (a:Activity) => ['build','understand','trace','forms','compose','pairs','cloze','mistake'].includes(a.kind);
// Stories can be read early from the Stories tab, so only lessons and practice show the learner had moved on.
const movedOn = (day:number,p:Progress) => plan.some(e=>e.day>day&&e.activities.some(a=>!added(a)&&a.kind!=='story'&&activityDone(a,e.day,p)));
export const dayComplete = (day:number,p:Progress) => {const d=planDay(day);if(!d)return false;
 return d.activities.every(a=>activityDone(a,day,p))||(d.activities.some(added)&&d.activities.every(a=>added(a)||activityDone(a,day,p))&&movedOn(day,p));};
export const dayUnlocked = (day:number,p:Progress) => Number.isInteger(day)&&day>=1&&day<=planDays&&(day===1||dayComplete(day-1,p)||dayComplete(day,p));
export const currentDay = (p:Progress) => plan.find(d=>!dayComplete(d.day,p))?.day??planDays;
export const daysDone = (p:Progress) => plan.filter(d=>dayComplete(d.day,p)).length;
export const planDayOfLesson = (lesson:number) => plan.find(d=>d.activities.some(a=>a.kind==='lesson'&&a.lesson===lesson))?.day??1;
export function partComplete(part:Part,p:Progress):boolean {
 if(part===1)return challengeComplete(p);
 const [a,b]=partDays[part];return range(a,b).every(day=>dayComplete(day,p));
}

// Roman Urdu fades out: shown in part 1, behind a tap in part 2, gone in part 3.
export type RomanMode = 'show'|'tap'|'hide';
export const romanMode = (lesson:number):RomanMode => lesson<=challengeLessons?'show':lesson<=55?'tap':'hide';

export const partInfo:Record<Part,{title:Text; summary:Text}> = {
 1:{title:text('Part 1 · Basics','भाग 1 · बुनियाद','الجزء ١ · الأساسيات','পর্ব ১ · ভিত্তি','Parte 1 · Lo básico','حصہ 1 · بنیاد'),summary:text('Letters, sounds, first words and first sentences.','अक्षर, ध्वनियाँ, पहले शब्द और पहले वाक्य।','الحروف والأصوات وأولى الكلمات والجمل.','অক্ষর, ধ্বনি, প্রথম শব্দ ও প্রথম বাক্য।','Letras, sonidos, primeras palabras y frases.','حروف، آوازیں، پہلے الفاظ اور پہلے جملے۔')},
 2:{title:text('Part 2 · Reading','भाग 2 · पढ़ना','الجزء ٢ · القراءة','পর্ব ২ · পড়া','Parte 2 · Lectura','حصہ 2 · پڑھنا'),summary:text('Grammar and book stories, with review and dictation.','व्याकरण और पुस्तक की कहानियाँ, दोहराई और इमला के साथ।','القواعد وقصص الكتب، مع المراجعة والإملاء.','ব্যাকরণ ও বইয়ের গল্প, পুনরালোচনা ও শ্রুতলিপি সহ।','Gramática y cuentos del libro, con repaso y dictado.','قواعد اور کتاب کی کہانیاں، دہرائی اور املا کے ساتھ۔')},
 3:{title:text('Part 3 · Stories and writing','भाग 3 · कहानियाँ और लिखना','الجزء ٣ · القصص والكتابة','পর্ব ৩ · গল্প ও লেখা','Parte 3 · Cuentos y escritura','حصہ 3 · کہانیاں اور لکھنا'),summary:text('Full stories, idioms and proverbs, and writing in your own words.','पूरी कहानियाँ, मुहावरे-कहावतें, और अपने शब्दों में लिखना।','قصص كاملة وتعابير وأمثال، والكتابة بكلماتك.','পূর্ণ গল্প, বাগধারা-প্রবাদ, আর নিজের ভাষায় লেখা।','Cuentos completos, modismos y refranes, y escribir con tus palabras.','مکمل کہانیاں، محاورے اور کہاوتیں، اور اپنے الفاظ میں لکھنا۔')},
};

export const planCopy = {
 lessonWaits:text('Finish the practice day before this lesson to open it.','इस पाठ को खोलने के लिए पहले का अभ्यास दिन पूरा करें।','أكمل يوم التدريب الذي قبل هذا الدرس لفتحه.','এই পাঠ খুলতে আগের অনুশীলনের দিনটি শেষ করো।','Termina el día de práctica anterior para abrir esta lección.','یہ سبق کھولنے کے لیے پہلے والا مشق کا دن مکمل کریں۔'),
 storyCheck:text('Story check','कहानी की जाँच','اختبار القصة','গল্পের পরীক্ষা','Prueba del cuento','کہانی کی جانچ'),
 storyCheckSub:text('Read it, then read two sentences aloud.','पढ़ें, फिर दो वाक्य ज़ोर से पढ़ें।','اقرأها ثم اقرأ جملتين بصوت عالٍ.','পড়ো, তারপর দুটি বাক্য জোরে পড়ো।','Léelo y luego lee dos frases en voz alta.','پڑھیں، پھر دو جملے بلند آواز سے پڑھیں۔'),
 read:text('Read','पढ़ें','اقرأ','পড়ো','Leer','پڑھیں'),
 copiedNotebook:text('I copied it in my notebook','मैंने कॉपी में लिख लिया','نسختُه في دفتري','আমি খাতায় লিখেছি','Lo copié en mi cuaderno','میں نے کاپی میں لکھ لیا'),
 sawNotebook:text('A grown-up saw the notebook','किसी बड़े ने कॉपी देखी','رأى شخص كبير الدفتر','বড় কেউ খাতা দেখেছেন','Un adulto vio el cuaderno','کسی بڑے نے کاپی دیکھی'),
 checkedPage:text('A grown-up checked the page','किसी बड़े ने पन्ना जाँचा','راجع شخص كبير الصفحة','বড় কেউ পাতাটি দেখেছেন','Un adulto revisó la página','کسی بڑے نے صفحہ جانچا'),
 grownUpsOnly:text('Grown-ups only:','सिर्फ़ बड़ों के लिए:','للكبار فقط:','শুধু বড়দের জন্য:','Solo adultos:','صرف بڑوں کے لیے:'),
 confirm:text('Confirm','पुष्टि करें','تأكيد','নিশ্চিত করুন','Confirmar','تصدیق کریں'),
 tryAgain:text('That’s not right. Ask a grown-up.','यह सही नहीं है। किसी बड़े से पूछें।','هذا غير صحيح. اسأل شخصًا كبيرًا.','এটা ঠিক নয়। বড় কাউকে জিজ্ঞেস করো।','No es correcto. Pregunta a un adulto.','یہ صحیح نہیں۔ کسی بڑے سے پوچھیں۔'),
 comesBack:text('Not quite. The right answer is shown; this one comes back later.','ठीक नहीं। सही उत्तर दिखाया गया है; यह बाद में फिर आएगा।','ليس تمامًا. الجواب الصحيح ظاهر، وسيعود هذا لاحقًا.','পুরোপুরি নয়। সঠিক উত্তর দেখানো হলো; এটি পরে আবার আসবে।','No del todo. Ves la respuesta correcta; volverá más tarde.','ٹھیک نہیں۔ صحیح جواب دکھایا گیا ہے؛ یہ بعد میں دوبارہ آئے گا۔'),
 notebookCheck:text('Show your notebook page to a grown-up. Words in red were missed at first.','अपनी कॉपी का पन्ना किसी बड़े को दिखाएँ। लाल शब्द पहली बार में छूट गए थे।','أرِ صفحة دفترك لشخص كبير. الكلمات الحمراء أخطأت فيها أول مرة.','খাতার পাতাটি বড় কাউকে দেখাও। লাল শব্দগুলো প্রথমবার ভুল হয়েছিল।','Enseña la página a un adulto. Las palabras en rojo fallaron la primera vez.','اپنی کاپی کا صفحہ کسی بڑے کو دکھائیں۔ سرخ الفاظ پہلی بار میں غلط ہوئے تھے۔'),
 writeIt:text('Write it in your notebook first.','पहले इसे कॉपी में लिखें।','اكتبها في دفترك أولًا.','আগে খাতায় লেখো।','Escríbela primero en tu cuaderno.','پہلے اسے کاپی میں لکھیں۔'),
 iWroteIt:text('I wrote it','मैंने लिख लिया','كتبتها','আমি লিখেছি','Ya la escribí','میں نے لکھ لیا'),
 whichSpelling:text('Which one did you write?','आपने कौन-सा लिखा?','أيّها كتبت؟','তুমি কোনটি লিখেছ?','¿Cuál escribiste?','آپ نے کون سا لکھا؟'),
 course:text('3-month Urdu course','3 महीने का उर्दू कोर्स','دورة الأردية في 3 أشهر','৩ মাসের উর্দু কোর্স','Curso de urdu de 3 meses','3 ماہ کا اردو کورس'),
 journeySub:text('A short lesson a day. The first 30 days are the basics challenge; by day 90 you read whole stories and write your own sentences.','रोज़ एक छोटा पाठ। पहले 30 दिन बुनियाद की चुनौती हैं; दिन 90 तक आप पूरी कहानियाँ पढ़ेंगे और अपने वाक्य लिखेंगे।','درس قصير كل يوم. أول 30 يومًا هي تحدّي الأساسيات؛ وبحلول اليوم 90 تقرأ قصصًا كاملة وتكتب جملك.','রোজ একটি ছোট পাঠ। প্রথম ৩০ দিন ভিত্তির চ্যালেঞ্জ; ৯০ দিনের মধ্যে তুমি পুরো গল্প পড়বে আর নিজের বাক্য লিখবে।','Una lección corta al día. Los primeros 30 días son el reto básico; el día 90 lees cuentos enteros y escribes tus frases.','روز ایک چھوٹا سبق۔ پہلے 30 دن بنیاد کا چیلنج ہیں؛ دن 90 تک آپ پوری کہانیاں پڑھیں گے اور اپنے جملے لکھیں گے۔'),
 dayRange:(a:number,b:number)=>text(`days ${a}–${b}`,`दिन ${a}–${b}`,`الأيام ${a}–${b}`,`দিন ${a}–${b}`,`días ${a}–${b}`,`دن ${a}–${b}`),
 dayOf:(n:number)=>text(`Day ${n} of ${planDays}`,`${planDays} में से दिन ${n}`,`اليوم ${n} من ${planDays}`,`${planDays} দিনের ${n} নম্বর দিন`,`Día ${n} de ${planDays}`,`${planDays} میں سے دن ${n}`),
 today:text('Today','आज','اليوم','আজ','Hoy','آج'),
 days:text('days','दिन','أيام','দিন','días','دن'),
 practiceDay:text('Practice: review and dictation','अभ्यास: दोहराई और इमला','تدريب: مراجعة وإملاء','অনুশীলন: পুনরালোচনা ও শ্রুতলিপি','Práctica: repaso y dictado','مشق: دہرائی اور املا'),
 checkDay:text('Reading check','पढ़ने की जाँच','اختبار القراءة','পড়ার পরীক্ষা','Prueba de lectura','پڑھائی کی جانچ'),
 review:text('Review','दोहराई','مراجعة','পুনরালোচনা','Repaso','دہرائی'),
 firstTry:text('right first time','पहली बार में सही','صحيحة من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست'),
 build:text('Build words','शब्द बनाएँ','ركّب الكلمات','শব্দ গড়ো','Forma palabras','الفاظ بنائیں'),
 buildSub:text('Join letters into words: first with help, then from memory.','अक्षर जोड़कर शब्द बनाएँ: पहले मदद से, फिर याद से।','صِل الحروف لتكوّن كلمات: أولًا بمساعدة، ثم من الذاكرة.','অক্ষর জুড়ে শব্দ বানাও: আগে সাহায্য নিয়ে, পরে মনে রেখে।','Une letras para formar palabras: primero con ayuda, luego de memoria.','حروف جوڑ کر الفاظ بنائیں: پہلے مدد سے، پھر یاد سے۔'),
 forms:text('Spot the shape','आकार पहचानें','اكتشف الشكل','আকার চেনো','Encuentra la forma','شکل پہچانیں'),
 compose:text('Build the sentence','वाक्य बनाएँ','ركّب الجملة','বাক্য গড়ো','Forma la frase','جملہ بنائیں'),
 testOutCta:text('Already know this? Test out','पहले से आता है? परीक्षा देकर आगे बढ़ें','تعرف هذا؟ اختبر نفسك وتجاوز','আগে থেকেই জানো? পরীক্ষা দিয়ে এগোও','¿Ya lo sabes? Haz la prueba','پہلے سے آتا ہے؟ امتحان دے کر آگے بڑھیں'),
 testOut:text('Test out','परीक्षा','اختبار التجاوز','পরীক্ষা','Prueba','امتحان'),
 testOutSub:text('From memory, no hints. Nearly all right first time and the rest of the day is done; writing stays.','लगभग सब पहली बार सही करें, तो यह दिन पूरा माना जाएगा।','أجب عن معظمها صحيحًا من أول مرة فيُحسب هذا اليوم معروفًا.','প্রায় সবগুলো প্রথমবারেই ঠিক করলে দিনটি জানা ধরা হবে।','Acierta casi todo a la primera y este día contará como sabido.','تقریباً سب پہلی بار درست کریں تو یہ دن مکمل مانا جائے گا۔'),
 testOutPassed:text('You know this day. It is marked as known.','यह दिन आपको आता है। इसे पूरा माना गया।','أنت تعرف هذا اليوم. تم احتسابه.','এই দিনটি তুমি জানো। জানা হিসেবে ধরা হলো।','Ya dominas este día. Queda marcado como sabido.','یہ دن آپ کو آتا ہے۔ اسے مکمل مانا گیا۔'),
 testOutNot:text('Not yet. Work through the day; the missed ones will come back.','अभी नहीं। दिन के अभ्यास करें; छूटे हुए फिर आएँगे।','ليس بعد. أكمل أنشطة اليوم؛ ستعود الأخطاء لاحقًا.','এখনও না। দিনের কাজগুলো করো; ভুলগুলো আবার আসবে।','Todavía no. Haz las actividades del día; las falladas volverán.','ابھی نہیں۔ دن کی مشقیں کریں؛ غلط والے دوبارہ آئیں گے۔'),
 pairs:text('Match the pairs','जोड़े मिलाएँ','طابق الأزواج','জোড়া মেলাও','Une las parejas','جوڑے ملائیں'),
 cloze:text('Complete the sentence','वाक्य पूरा करें','أكمل الجملة','বাক্য পূর্ণ করো','Completa la frase','جملہ مکمل کریں'),
 mistake:text('Find the mistake','गलती खोजें','اكتشف الخطأ','ভুল খোঁজো','Encuentra el error','غلطی ڈھونڈیں'),
 trace:text('Writing practice','लिखने का अभ्यास','تمرين الكتابة','লেখার অনুশীলন','Práctica de escritura','لکھنے کی مشق'),
 traceSub:text('Write over each new letter or word with your finger.','हर नए अक्षर या शब्द के ऊपर उंगली से लिखें।','اكتب فوق كل حرف أو كلمة جديدة بإصبعك.','প্রতিটি নতুন অক্ষর বা শব্দের ওপর আঙুল দিয়ে লেখো।','Escribe con el dedo sobre cada letra o palabra nueva.','ہر نئے حرف یا لفظ کے اوپر انگلی سے لکھیں۔'),
 understand:text('Read and understand','पढ़ें और समझें','اقرأ وافهم','পড়ো ও বোঝো','Lee y comprende','پڑھیں اور سمجھیں'),
 understandSub:text('Read each line for its meaning, then put the story in order.','हर पंक्ति का अर्थ समझें, फिर कहानी को क्रम में लगाएँ।','اقرأ كل سطر لتفهم معناه، ثم رتّب القصة.','প্রতিটি লাইনের অর্থ বোঝো, তারপর গল্প সাজাও।','Lee cada línea por su significado y luego ordena el cuento.','ہر سطر کا مطلب سمجھیں، پھر کہانی ترتیب میں لگائیں۔'),
 reviewSub:text('Read the word, then choose what it means.','शब्द पढ़ें, फिर उसका अर्थ चुनें।','اقرأ الكلمة ثم اختر معناها.','শব্দটি পড়ো, তারপর তার অর্থ বেছে নাও।','Lee la palabra y elige qué significa.','لفظ پڑھیں، پھر اس کا معنی چنیں۔'),
 dictation:text('Dictation','इमला','إملاء','শ্রুতলিপি','Dictado','املا'),
 dictationSub:text('Listen, write the word in your notebook, then pick the spelling you wrote.','सुनें, शब्द कॉपी में लिखें, फिर वह वर्तनी चुनें जो आपने लिखी।','استمع واكتب الكلمة في دفترك، ثم اختر الإملاء الذي كتبته.','শোনো, খাতায় শব্দটি লেখো, তারপর তোমার লেখা বানানটি বেছে নাও।','Escucha, escribe la palabra en tu cuaderno y elige la forma que escribiste.','سنیں، لفظ کاپی میں لکھیں، پھر وہ املا چنیں جو آپ نے لکھا۔'),
 check:text('Reading check','पढ़ने की जाँच','اختبار القراءة','পড়ার পরীক্ষা','Prueba de lectura','پڑھائی کی جانچ'),
 checkSub:text('Read each sentence aloud. A grown-up can confirm instead of the mic.','हर वाक्य ज़ोर से पढ़ें। माइक की जगह कोई बड़ा भी पुष्टि कर सकता है।','اقرأ كل جملة بصوت عالٍ. يمكن لشخص كبير أن يؤكّد بدل الميكروفون.','প্রতিটি বাক্য জোরে পড়ো। মাইকের বদলে বড় কেউ নিশ্চিত করতে পারেন।','Lee cada frase en voz alta. Un adulto puede confirmarlo en lugar del micrófono.','ہر جملہ بلند آواز سے پڑھیں۔ مائیک کی جگہ کوئی بڑا بھی تصدیق کر سکتا ہے۔'),
 story:text('Story','कहानी','قصة','গল্প','Cuento','کہانی'),
 lesson:text('Lesson','पाठ','الدرس','পাঠ','Lección','سبق'),
 open:text('Open','खोलें','افتح','খোলো','Abrir','کھولیں'),
 start:text('Start','शुरू करें','ابدأ','শুরু করো','Empezar','شروع کریں'),
 done:text('Done','पूरा','تمّ','শেষ','Hecho','مکمل'),
 locked:text('Finish the day before to open this day.','यह दिन खोलने के लिए पिछला दिन पूरा करें।','أكمل اليوم السابق لفتح هذا اليوم.','এই দিনটি খুলতে আগের দিনটি শেষ করো।','Termina el día anterior para abrir este.','یہ دن کھولنے کے لیے پچھلا دن مکمل کریں۔'),
 notebook:text('In your notebook','अपनी कॉपी में','في دفترك','তোমার খাতায়','En tu cuaderno','اپنی کاپی میں'),
 parents:text('For parents','अभिभावकों के लिए','لأولياء الأمور','অভিভাবকদের জন্য','Para padres','والدین کے لیے'),
 listenFirst:text('Listen','सुनें','استمع','শোনো','Escuchar','سنیں'),
 grownUp:text('A grown-up heard it read correctly','किसी बड़े ने इसे सही पढ़ते सुना','سمعها شخص كبير تُقرأ صحيحة','বড় কেউ ঠিকভাবে পড়তে শুনেছেন','Un adulto la oyó leer bien','کسی بڑے نے اسے صحیح پڑھتے سنا'),
 score:(a:number,b:number)=>text(`${a} of ${b} right`,`${b} में से ${a} सही`,`${a} من ${b} صحيحة`,`${b}টির মধ্যে ${a}টি ঠিক`,`${a} de ${b} bien`,`${b} میں سے ${a} صحیح`),
 backToDay:text('Back to today','आज पर लौटें','العودة إلى اليوم','আজকের দিনে ফিরে যাও','Volver a hoy','آج پر واپس'),
 showRoman:text('Show Roman letters','रोमन अक्षर दिखाएँ','أظهر الحروف اللاتينية','রোমান অক্ষর দেখাও','Ver en letras latinas','رومن حروف دکھائیں'),
 dayDone:text('Day complete!','दिन पूरा!','اكتمل اليوم!','দিন শেষ!','¡Día completado!','دن مکمل!'),
 nextDay:text('Go to the next day','अगले दिन पर जाएँ','انتقل إلى اليوم التالي','পরের দিনে যাও','Ir al día siguiente','اگلے دن پر جائیں'),
 partCertificate:(n:Part)=>text(`Part ${n} certificate`,`भाग ${n} का प्रमाणपत्र`,`شهادة الجزء ${n}`,`পর্ব ${n}-এর সনদ`,`Certificado de la parte ${n}`,`حصہ ${n} کی سند`),
};

// What a grown-up should listen for or check today.
export function parentNote(d:PlanDay):Text {
 if(d.activities.some(a=>a.kind==='check'))return text('Sit with your child for the reading check. Let them read without help; if the mic struggles with a child’s voice, confirm it yourself.','पढ़ने की जाँच में बच्चे के साथ बैठें। उन्हें बिना मदद पढ़ने दें; अगर माइक बच्चे की आवाज़ न पकड़े, तो आप ख़ुद पुष्टि करें।','اجلس مع طفلك في اختبار القراءة. دعه يقرأ دون مساعدة، وإذا لم يلتقط الميكروفون صوت الطفل فأكّد بنفسك.','পড়ার পরীক্ষায় সন্তানের পাশে বসুন। তাকে নিজে পড়তে দিন; মাইক শিশুর গলা না ধরলে আপনি নিজে নিশ্চিত করুন।','Siéntese con su hijo en la prueba de lectura. Déjele leer sin ayuda; si el micrófono no entiende la voz infantil, confírmelo usted.','پڑھائی کی جانچ میں بچے کے ساتھ بیٹھیں۔ انہیں بغیر مدد پڑھنے دیں؛ اگر مائیک بچے کی آواز نہ پکڑے تو خود تصدیق کریں۔');
 if(d.activities.some(a=>a.kind==='dictation'))return text('Check the dictation page: are the letters joined correctly and the dots in the right place? Praise what is right first.','इमला वाला पन्ना देखें: क्या अक्षर सही जुड़े हैं और नुक़्ते सही जगह हैं? पहले सही बातों की तारीफ़ करें।','راجع صفحة الإملاء: هل الحروف موصولة صحيحًا والنقاط في مكانها؟ امدح الصواب أولًا.','শ্রুতলিপির পাতা দেখুন: অক্ষরগুলো ঠিকভাবে যুক্ত কি, বিন্দু ঠিক জায়গায় কি? আগে যা ঠিক তার প্রশংসা করুন।','Revise la página del dictado: ¿las letras están bien unidas y los puntos en su sitio? Elogie primero lo que está bien.','املا والا صفحہ دیکھیں: کیا حروف صحیح جڑے ہیں اور نقطے صحیح جگہ ہیں؟ پہلے صحیح باتوں کی تعریف کریں۔');
 if(d.activities.some(a=>a.kind==='story'))return text('Listen to the story check. Then ask your child to tell you what happened in their own words.','बच्चे से कहानी का एक पन्ना पढ़कर सुनाने को कहें, फिर अपने शब्दों में बताने को कहें कि क्या हुआ।','اطلب من طفلك أن يقرأ لك صفحة من القصة، ثم يحكي ما حدث بكلماته.','সন্তানকে গল্পের এক পাতা পড়ে শোনাতে বলুন, তারপর নিজের ভাষায় বলতে বলুন কী ঘটল।','Pida a su hijo que le lea una página del cuento y luego le cuente con sus palabras qué pasó.','بچے سے کہانی کا ایک صفحہ پڑھ کر سنانے کو کہیں، پھر اپنے الفاظ میں بتانے کو کہیں کہ کیا ہوا۔');
 if(d.part===1)return text('Ask your child to point to each new letter and say its sound. Check the notebook: right shape, right dots.','बच्चे से हर नए अक्षर पर उँगली रखकर उसकी आवाज़ बोलने को कहें। कॉपी देखें: सही आकार, सही नुक़्ते।','اطلب من طفلك أن يشير إلى كل حرف جديد وينطق صوته. راجع الدفتر: الشكل الصحيح والنقاط الصحيحة.','সন্তানকে প্রতিটি নতুন অক্ষর দেখিয়ে তার ধ্বনি বলতে বলুন। খাতা দেখুন: ঠিক আকার, ঠিক বিন্দু।','Pida a su hijo que señale cada letra nueva y diga su sonido. Revise el cuaderno: forma y puntos correctos.','بچے سے ہر نئے حرف پر انگلی رکھ کر اس کی آواز بولنے کو کہیں۔ کاپی دیکھیں: صحیح شکل، صحیح نقطے۔');
 return text('Ask your child to read today’s sentences to you without looking at the Roman letters.','बच्चे से आज के वाक्य रोमन अक्षर देखे बिना पढ़कर सुनाने को कहें।','اطلب من طفلك أن يقرأ لك جمل اليوم دون النظر إلى الحروف اللاتينية.','সন্তানকে রোমান অক্ষর না দেখে আজকের বাক্যগুলো পড়ে শোনাতে বলুন।','Pida a su hijo que le lea las frases de hoy sin mirar las letras latinas.','بچے سے رومن حروف دیکھے بغیر آج کے جملے پڑھ کر سنانے کو کہیں۔');
}

// One-line summary of a day for the path.
// The activity a learner should do next on a day, named for the Continue button.
export function nextActivity(day:number,p:Progress):Text|undefined {
 const a=planDay(day)?.activities.find(x=>!activityDone(x,day,p));if(!a)return undefined;
 if(a.kind==='lesson')return dayInfo(a.lesson).title;
 if(a.kind==='story')return stories.find(x=>x.id===a.id)?.title;
 return {review:planCopy.review,dictation:planCopy.dictation,check:planCopy.check,build:planCopy.build,understand:planCopy.understand,trace:planCopy.trace,forms:planCopy.forms,compose:planCopy.compose,pairs:planCopy.pairs,cloze:planCopy.cloze,mistake:planCopy.mistake}[a.kind];
}
export function dayTitle(d:PlanDay):Text {
 const first=d.activities[0];
 if(first?.kind==='lesson')return dayInfo(first.lesson).title;
 if(first?.kind==='story'){const s=stories.find(x=>x.id===first.id);return s?.title??planCopy.story;}
 return d.activities.some(a=>a.kind==='check')?planCopy.checkDay:planCopy.practiceDay;
}
export function dayGlyph(d:PlanDay):string {
 const first=d.activities[0];
 if(first?.kind==='lesson')return dayInfo(first.lesson).glyph;
 if(first?.kind==='story')return stories.find(x=>x.id===first.id)?.titleUrdu.split(' ')[0]??'';
 return first&&'items' in first?first.items[0]?.main.split(' ')[0]??'':'';
}

export const partCertificateFor:Record<2|3,Text> = {
 2:text('for completing Part 2, Reading, of the Alif 3-month Urdu course','Alif के 3 महीने के उर्दू कोर्स का भाग 2, पढ़ना, पूरा करने के लिए','لإتمام الجزء الثاني (القراءة) من دورة ألف للأردية في 3 أشهر','Alif-এর ৩ মাসের উর্দু কোর্সের পর্ব ২, পড়া, শেষ করার জন্য','por completar la Parte 2, Lectura, del curso de urdu de 3 meses de Alif','Alif کے 3 ماہ کے اردو کورس کا حصہ 2، پڑھنا، مکمل کرنے پر'),
 3:text('for completing the Alif 3-month Urdu course','Alif का 3 महीने का उर्दू कोर्स पूरा करने के लिए','لإتمام دورة ألف للأردية في 3 أشهر','Alif-এর ৩ মাসের উর্দু কোর্স শেষ করার জন্য','por completar el curso de urdu de 3 meses de Alif','Alif کا 3 ماہ کا اردو کورس مکمل کرنے پر'),
};

// Lessons after the basics also wait for their plan day, so practice days can't be skipped.
export const lessonOpen = (lesson:number,p:Progress) => unlocked(lesson,p)&&(lesson<=challengeLessons||dayUnlocked(planDayOfLesson(lesson),p));

// Dictation answer choices: the word plus two learned look-alike words, in a day-based order.
const dictationPool=[...new Set(range(14,totalLessons).flatMap(itemsOf).filter(isWord).map(it=>it.main))];
export function dictationChoices(word:string,day:number):string[] {
 // Closest first: most letters in common, then the same first letter, then the nearest length.
 const letters=new Set(bare(word));const score=(w:string)=>[...new Set(bare(w))].filter(c=>letters.has(c)).length*3+(bare(w)[0]===bare(word)[0]?2:0)-Math.abs(bare(w).length-bare(word).length);
 const others=dictationPool.filter(w=>w!==word&&bare(w)!==bare(word)).sort((a,b)=>score(b)-score(a)||(a<b?-1:1));
 const near=others.slice(0,6);const picks=[near[day%near.length]!,near[(day+3)%near.length]!].filter((w,k,arr)=>arr.indexOf(w)===k);
 const all=[...picks];all.splice((day+word.length)%(picks.length+1),0,word);return all;
}

// A story day ends with reading two of the story's sentences aloud.
export function storyCheckSentences(id:string):StorySentence[] {
 const s=stories.find(x=>x.id===id);if(!s)return [];
 const short=s.sentences.filter(x=>x.urdu.length<=70);const pool=short.length>=2?short:s.sentences;
 return [pool[0]!,pool[pool.length-1]!].filter((x,k,arr)=>x&&arr.indexOf(x)===k);
}

// Learners who finished lessons before the plan existed keep their place: earlier practice,
// story and check days count as done. Runs once per device, marked by planCreditTask.
export const planCreditTask='plan:credited';
export function creditEarlierDays(p:Progress):Progress {
 if(p.tasks.includes(planCreditTask))return p;
 const last=Math.max(0,...p.completed);const upTo=last?planDayOfLesson(last):0;
 const extra=plan.filter(d=>d.day<upTo).flatMap(d=>d.activities.flatMap(a=>a.kind==='lesson'?[]:[dayTask(d.day,a.kind==='story'?'story':a.kind)]));
 return {...p,tasks:[...new Set([...p.tasks,...extra,planCreditTask])]};
}
