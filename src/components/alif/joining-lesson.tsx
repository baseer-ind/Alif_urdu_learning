// Joining and word building (Phase 2, slice 3 prototype).
// 1. Watch one letter change shape in real curriculum words. 2. Meet the letters that stop joining,
// then sort some. 3. Build curriculum words letter by letter; each tap reshapes the whole word in the
// font, so the learner sees the join happen. Difficulty follows the learner: a clean build skips ahead
// and adds look-alike tiles; a build with mistakes stays at the level and keeps the hints on.
import {Link} from '@tanstack/react-router';
import {useContext,useEffect,useMemo,useRef,useState} from 'react';
import {JourneyContext} from '@/lib/journey-context';
import {ArrowLeft,Pause,Play} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {ActionBar,Guide,autoKey,lessonCopy,readAuto,useAutoAdvance} from '@/components/alif/letter-lesson';
import {useProgress} from '@/lib/progress';
import {letters,localDate,text,personaOf,type Text} from '@/lib/learning';
import {explainMistake,familyOf} from '@/lib/letter-marks';
import {recordAttempt,type Skill} from '@/lib/mastery';
import {buildWords,checkNext,checkNextRecall,describeStep,formOf,joinsForward,maxBuilds,nonJoining,outcomeOf,piecesOf,planNext,planPhase,positionIn,positionText,wordLevelOf,type BuildResult,type BuildTask,type BuildMode,type BuildWord,type Outcome,type Position} from '@/lib/joining';

const fill=(s:string,v:Record<string,string>)=>s.replace(/\{(\w+)\}/g,(_,k:string)=>v[k]??'');
const T={
 watchTitle:text('One letter, four shapes','एक अक्षर, चार रूप','حرف واحد، أربعة أشكال','একটি অক্ষর, চারটি রূপ','Una letra, cuatro formas','ایک حرف، چار شکلیں'),
 watchText:text('{g} changes shape when it joins the letters around it. Tap a shape to see it in a word.','{g} आसपास के अक्षरों से जुड़कर रूप बदलता है। किसी रूप पर टैप करके उसे शब्द में देखें।','يتغيّر شكل {g} عندما يتّصل بما حوله. اضغط شكلًا لتراه في كلمة.','{g} পাশের অক্ষরের সাথে জুড়লে রূপ বদলায়। একটি রূপে চাপ দিয়ে শব্দে দেখো।','{g} cambia de forma al unirse a las letras de alrededor. Toca una forma para verla en una palabra.','{g} آس پاس کے حروف سے جڑ کر شکل بدلتا ہے۔ کسی شکل پر ٹیپ کر کے اسے لفظ میں دیکھیں۔'),
 aloneNote:text('On its own: nothing to join.','अकेले: जोड़ने को कुछ नहीं।','وحده: لا شيء يتّصل به.','একা: জোড়ার কিছু নেই।','Sola: nada que unir.','اکیلا: جوڑنے کو کچھ نہیں۔'),
 toStops:text('Now the letters that stop','अब रुकने वाले अक्षर','الآن الحروف التي تتوقّف','এবার থেমে যাওয়া অক্ষর','Ahora, las letras que se detienen','اب رکنے والے حروف'),
 apartTitle:text('Ten letters never join the next one','दस अक्षर अगले से कभी नहीं जुड़ते','عشرة حروف لا تتّصل بما بعدها','দশটি অক্ষর পরেরটির সাথে কখনো জোড়ে না','Diez letras nunca se unen a la siguiente','دس حروف اگلے حرف سے کبھی نہیں جڑتے'),
 apartText:text('They join the letter before them, then stop. The next letter starts a new piece, like in {w}.','ये पिछले अक्षर से जुड़ते हैं, फिर रुक जाते हैं। अगला अक्षर नया टुकड़ा शुरू करता है, जैसे {w} में।','تتّصل بما قبلها ثم تتوقّف، فيبدأ الحرف التالي قطعة جديدة، كما في {w}.','এরা আগের অক্ষরের সাথে জোড়ে, তারপর থামে। পরের অক্ষর নতুন অংশ শুরু করে, যেমন {w}-এ।','Se unen a la letra anterior y se detienen. La siguiente empieza una pieza nueva, como en {w}.','یہ پچھلے حرف سے جڑتے ہیں، پھر رک جاتے ہیں۔ اگلا حرف نیا ٹکڑا شروع کرتا ہے، جیسے {w} میں۔'),
 sortTitle:text('Sort them: tap a letter, then a box. You can also drag.','छाँटें: अक्षर, फिर डिब्बा टैप करें। खींच भी सकते हैं।','صنّفها: اضغط حرفًا ثم صندوقًا، أو اسحبه.','সাজাও: একটি অক্ষর, তারপর একটি বাক্সে চাপো। টেনেও আনতে পারো।','Ordénalas: toca una letra y luego una caja. También puedes arrastrar.','ترتیب دیں: پہلے حرف، پھر خانہ ٹیپ کریں۔ گھسیٹ بھی سکتے ہیں۔'),
 joins:text('Joins the next letter','अगले से जुड़ता है','يتّصل بما بعده','পরেরটির সাথে জোড়ে','Se une a la siguiente','اگلے سے جڑتا ہے'),
 stops:text('Stops after itself','खुद के बाद रुकता है','يتوقّف بعده','নিজের পরে থামে','Se detiene después','اپنے بعد رک جاتا ہے'),
 wrongStops:text('{g} never joins the next letter: see {w}, where the next letter starts fresh.','{g} अगले अक्षर से नहीं जुड़ता: {w} देखें, वहाँ अगला अक्षर अलग शुरू होता है।','{g} لا يتّصل بما بعده: انظر {w}، حيث يبدأ الحرف التالي منفصلًا.','{g} পরের অক্ষরের সাথে জোড়ে না: {w} দেখো, সেখানে পরের অক্ষর আলাদা শুরু হয়।','{g} nunca se une a la siguiente: mira {w}, donde la siguiente empieza aparte.','{g} اگلے حرف سے نہیں جڑتا: {w} دیکھیں، وہاں اگلا حرف الگ شروع ہوتا ہے۔'),
 wrongJoins:text('{g} does join the next letter: see {w}.','{g} अगले अक्षर से जुड़ता है: {w} देखें।','{g} يتّصل بما بعده: انظر {w}.','{g} পরের অক্ষরের সাথে জোড়ে: {w} দেখো।','{g} sí se une a la siguiente: mira {w}.','{g} اگلے حرف سے جڑتا ہے: {w} دیکھیں۔'),
 sorted:text('All sorted. Only these ten letters stop; every other letter joins.','सब छँट गए। सिर्फ़ ये दस अक्षर रुकते हैं; बाकी सब जुड़ते हैं।','تمّ التصنيف. هذه الحروف العشرة فقط تتوقّف، وسائر الحروف تتّصل.','সব সাজানো হলো। শুধু এই দশটি থামে; বাকি সব জোড়ে।','Todo ordenado. Solo estas diez se detienen; las demás se unen.','سب ترتیب ہو گئے۔ صرف یہ دس حروف رکتے ہیں؛ باقی سب جڑتے ہیں۔'),
 buildChild:text('Build {w}! Tap the letters in order, starting on the right.','{w} बनाओ! दाईं ओर से शुरू करके अक्षर क्रम से टैप करो।','ابنِ {w}! اضغط الحروف بالترتيب من اليمين.','{w} বানাও! ডান দিক থেকে ক্রমে অক্ষরে চাপো।','¡Construye {w}! Toca las letras en orden, desde la derecha.','{w} بنائیں! دائیں سے شروع کر کے حروف ترتیب سے ٹیپ کریں۔'),
 buildAdult:text('Build {w}. Tap or drag the letters in order, right to left.','{w} बनाएँ। अक्षर क्रम से टैप करें या खींचें, दाएँ से बाएँ।','ابنِ {w}. اضغط الحروف أو اسحبها بالترتيب من اليمين إلى اليسار.','{w} বানান। অক্ষরগুলো ক্রমে চাপুন বা টানুন, ডান থেকে বাঁয়ে।','Construye {w}. Toca o arrastra las letras en orden, de derecha a izquierda.','{w} بنائیں۔ حروف ترتیب سے ٹیپ کریں یا گھسیٹیں، دائیں سے بائیں۔'),
 startsHere:text('The word starts here, on the right','शब्द यहाँ दाईं ओर से शुरू होता है','تبدأ الكلمة هنا، على اليمين','শব্দ এখানে, ডান দিক থেকে শুরু','La palabra empieza aquí, a la derecha','لفظ یہاں دائیں طرف سے شروع ہوتا ہے'),
 first:text('{g} starts the word. With nothing after it yet, it shows its "{pos}" shape.','{g} से शब्द शुरू होता है। अभी इसके बाद कुछ नहीं, इसलिए यह "{pos}" रूप में है।','تبدأ الكلمة بـ{g}. لا شيء بعده بعد، فيظهر بشكل "{pos}".','{g} দিয়ে শব্দ শুরু। এখনো পরে কিছু নেই, তাই এটি "{pos}" রূপে।','{g} empieza la palabra. Aún no hay nada después, así que se ve en su forma "{pos}".','لفظ {g} سے شروع ہوتا ہے۔ ابھی اس کے بعد کچھ نہیں، اس لیے یہ "{pos}" شکل میں ہے۔'),
 joined:text('{p} joined {g}: {p} changed from its "{from}" shape to its "{to}" shape, and {g} shows its "{gpos}" shape.','{p} {g} से जुड़ा: {p} का रूप "{from}" से "{to}" हो गया, और {g} "{gpos}" रूप में है।','اتّصل {p} بـ{g}: تغيّر {p} من شكل "{from}" إلى شكل "{to}"، ويظهر {g} بشكل "{gpos}".','{p} {g}-এর সাথে জুড়ল: {p}-এর রূপ "{from}" থেকে "{to}" হলো, আর {g} "{gpos}" রূপে।','{p} se unió a {g}: {p} pasó de su forma "{from}" a "{to}", y {g} se ve en su forma "{gpos}".','{p} {g} سے جڑا: {p} کی شکل "{from}" سے "{to}" ہو گئی، اور {g} "{gpos}" شکل میں ہے۔'),
 fresh:text('{p} never joins the next letter, so it keeps its "{ppos}" shape and {g} starts a new piece in its "{gpos}" shape.','{p} अगले अक्षर से नहीं जुड़ता, इसलिए वह "{ppos}" रूप में रहता है और {g} "{gpos}" रूप में नया टुकड़ा शुरू करता है।','{p} لا يتّصل بما بعده، فيبقى بشكل "{ppos}" ويبدأ {g} قطعة جديدة بشكل "{gpos}".','{p} পরের অক্ষরের সাথে জোড়ে না, তাই এটি "{ppos}" রূপে থাকে আর {g} "{gpos}" রূপে নতুন অংশ শুরু করে।','{p} no se une a la siguiente, así que mantiene su forma "{ppos}" y {g} empieza una pieza nueva en su forma "{gpos}".','{p} اگلے حرف سے نہیں جڑتا، اس لیے وہ "{ppos}" شکل میں رہتا ہے اور {g} "{gpos}" شکل میں نیا ٹکڑا شروع کرتا ہے۔'),
 recallChild:text('From memory! Build the word that means “{m}”.','याद से! वह शब्द बनाओ जिसका मतलब “{m}” है।','من الذاكرة! ابنِ الكلمة التي تعني «{m}».','মনে করে! যে শব্দের মানে “{m}” সেটি বানাও।','¡De memoria! Construye la palabra que significa «{m}».','یاد سے! وہ لفظ بنائیں جس کا مطلب “{m}” ہے۔'),
 recallAdult:text('From memory: build the word for “{m}”.','याद से: “{m}” का शब्द बनाएँ।','من الذاكرة: ابنِ كلمة «{m}».','মনে করে: “{m}”-এর শব্দ বানান।','De memoria: construye la palabra de «{m}».','یاد سے: “{m}” کا لفظ بنائیں۔'),
 pron:text('Show pronunciation','उच्चारण दिखाएँ','أظهر النطق','উচ্চারণ দেখাও','Mostrar la pronunciación','تلفظ دکھائیں'),
 reveal:text('Show spelling','वर्तनी दिखाएँ','أظهر الإملاء','বানান দেখাও','Mostrar la escritura','ہجے دکھائیں'),
 count:text('{n} letters','{n} अक्षर','{n} أحرف','{n}টি অক্ষর','{n} letras','{n} حروف'),
 guidedTag:text('Guided','निर्देशित','موجَّه','নির্দেশিত','Guiado','رہنمائی کے ساتھ'),
 recallTag:text('From memory','याद से','من الذاكرة','মনে করে','De memoria','یاد سے'),
 outcome_copied:text('copied, with the word shown','शब्द देखकर बनाया','نُسخت والكلمة ظاهرة','শব্দ দেখে বানানো','copiada, con la palabra a la vista','لفظ دیکھ کر بنایا'),
 outcome_recalled:text('recalled from memory, first time','पहली बार में याद से','من الذاكرة من أول مرة','প্রথমবারেই মনে করে','de memoria, a la primera','پہلی بار میں یاد سے'),
 outcome_romanised:text('recalled with the pronunciation shown','उच्चारण देखकर याद किया','بمساعدة إظهار النطق','উচ্চারণ দেখে মনে করা','con la pronunciación mostrada','تلفظ دیکھ کر یاد کیا'),
 outcome_spelled:text('recalled with the spelling shown','वर्तनी देखकर याद किया','بمساعدة إظهار الإملاء','বানান দেখে মনে করা','con la escritura mostrada','ہجے دیکھ کر یاد کیا'),
 attempts:text('Each attempt','हर प्रयास','كل محاولة','প্রতিটি চেষ্টা','Cada intento','ہر کوشش'),
 skill:text('Spelling from memory, so far','अब तक याद से वर्तनी','الإملاء من الذاكرة حتى الآن','এখন পর্যন্ত মনে করে বানান','Escritura de memoria, hasta ahora','اب تک یاد سے ہجے'),
 outcome_corrected:text('recalled after a mistake','गलती के बाद याद किया','بعد خطأ','ভুলের পরে মনে করা','tras un error','غلطی کے بعد یاد کیا'),
 cueNote:text('Recall started from the written meaning only, not from listening. Only first-try recall with no hint counts towards spelling from memory.','याद करना सिर्फ़ लिखे अर्थ से शुरू हुआ, सुनने से नहीं। सिर्फ़ पहली बार में, बिना संकेत के याद करना ही याद से वर्तनी में गिना जाता है।','بدأ الاسترجاع من المعنى المكتوب فقط، لا من الاستماع. لا يُحتسب للإملاء من الذاكرة إلا الاسترجاع من أول مرة بلا تلميح.','মনে করা শুরু হয়েছে শুধু লেখা অর্থ থেকে, শোনা থেকে নয়। শুধু প্রথমবারে, সংকেত ছাড়া মনে করাই মনে করে বানানে গোনা হয়।','El recuerdo partió solo del significado escrito, no de escuchar. Solo cuenta para escribir de memoria el recuerdo a la primera y sin pistas.','یاد کرنا صرف لکھے ہوئے مطلب سے شروع ہوا، سننے سے نہیں۔ صرف پہلی بار میں، بغیر اشارے کے یاد کرنا ہی یاد سے ہجے میں گنا جاتا ہے۔'),
 built:text('You built {w}: {m}.','आपने {w} बनाया: {m}।','بنيت {w}: {m}.','তুমি {w} বানালে: {m}।','Construiste {w}: {m}.','آپ نے {w} بنایا: {m}۔'),
 pieces:text('pieces','टुकड़े','قطع','অংশ','piezas','ٹکڑے'),
 doneTitle:text('Words built','शब्द बन गए','بُنيت الكلمات','শব্দ বানানো হলো','Palabras construidas','الفاظ بن گئے'),
 cleanBuild:text('built right first time','पहली बार में सही बना','بُنيت صحيحة من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست بنا'),
 helpedBuild:text('built after a mistake','गलती के बाद बना','بُنيت بعد خطأ','ভুলের পরে বানানো','construida tras un error','غلطی کے بعد بنا'),
 prototype:text('Prototype lesson for review: no XP is awarded.','समीक्षा के लिए प्रोटोटाइप पाठ: कोई XP नहीं मिलता।','درس تجريبي للمراجعة: لا تُمنح نقاط XP.','পর্যালোচনার জন্য নমুনা পাঠ: কোনো XP দেওয়া হয় না।','Lección prototipo para revisión: no da XP.','جائزے کے لیے نمونہ سبق: کوئی XP نہیں ملتا۔'),
 back:text('Back to Practise','अभ्यास पर वापस','العودة إلى التدريب','অনুশীলনে ফেরো','Volver a Práctica','مشق پر واپس'),
};
// Curriculum example words for ت in each position (from the letters' own example words).
type Demo={g:string;shapes:{pos:Position;word:string}[]};
const demo:Demo={g:'ت',shapes:[{pos:'alone',word:'ت'},{pos:'start',word:'تارا'},{pos:'middle',word:'کتاب'},{pos:'end',word:'وقت'}]};
// The journey shows ب, a letter it has just met, in curriculum words (بکری is one of the journey's own words).
const journeyDemo:Demo={g:'ب',shapes:[{pos:'alone',word:'ب'},{pos:'start',word:'بکری'},{pos:'middle',word:'صابن'},{pos:'end',word:'کتاب'}]};
const exampleFor=(g:string)=>letters.find(l=>l.glyph===g)?.word??g;
const reduced=()=>typeof window!=='undefined'&&Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// The word with one letter (by index) coloured; inline colour keeps the font's joins intact.
function Marked({word,at,className=''}:{word:string;at:number;className?:string}){const c=[...word];
 if(at<0||at>=c.length)return <span lang="ur" dir="rtl" className={`urdu ${className}`}>{word}</span>;
 return <span lang="ur" dir="rtl" className={`urdu ${className}`}>{c.slice(0,at).join('')}<span className="jl-mark">{c[at]}</span>{c.slice(at+1).join('')}</span>;}

export function JoiningLesson({phase,words:given,exit,complete}:{phase?:BuildMode;words?:BuildWord[];exit?:(finished:boolean)=>void;complete?:()=>void}={}){
 const{progress,t}=useProgress();const child=personaOf(progress.learner).child;const journey=useContext(JourneyContext);
 const words=journey?.words??given??buildWords;
 // Plans use the record as it was when building began (progress has loaded by then), so this lesson's own builds cannot skip its teaching.
 const[saved,setSaved]=useState<Record<string,Skill>|undefined>();
 const[step,setStep]=useState<'watch'|'apart'|'build'|'done'>(phase==='recall'?'build':'watch');const[results,setResults]=useState<BuildResult[]>([]);const[auto,setAuto]=useState(true);
 useEffect(()=>setAuto(readAuto()),[]);// read after hydration: the server cannot see the saved choice
 const stepRef=useRef<HTMLDivElement>(null);const moved=useRef(false);
 const plan=(all:BuildResult[])=>journey&&phase?planPhase(words.length,phase,all):planNext(saved,all,words);
 const task=step==='build'?plan(results):null;
 useEffect(()=>{if(moved.current)stepRef.current?.querySelector<HTMLElement>('.il-prompt, h1')?.focus();moved.current=true;},[step,results.length]);
 const toggleAuto=()=>setAuto(v=>{try{localStorage.setItem(autoKey,v?'0':'1');}catch{/* storage optional */}return !v;});
 const afterBuild=(r:BuildResult)=>{const all=[...results,r];setResults(all);if(plan(all))return;if(journey)journey.next.go();else setStep('done');};
 const builds=journey&&phase?words.length:maxBuilds,lead=phase==='recall'?0:2;
 const total=lead+builds,done=step==='watch'?0:step==='apart'?1:lead+Math.min(results.length,builds);
 if(step==='done'||(step==='build'&&!task))return <JoinSummary results={results} words={words} exit={exit} complete={complete}/>;
 return <div className={`lesson-container il jl ${child?'il-child':'il-adult'}`}>
  <div className="lesson-top">{exit?<Button variant="ghost" size="icon" aria-label={t(T.back)} onClick={()=>exit(false)}><ArrowLeft/></Button>:<Button asChild variant="ghost" size="icon" aria-label={t(T.back)}><Link to="/practice"><ArrowLeft/></Link></Button>}
   <div className="progress-track" role="progressbar" aria-label={t(lessonCopy.progress)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><span className="lesson-progress" style={{width:`${Math.round(done/total*100)}%`}}/></div>
   <button type="button" className="auto-toggle" aria-pressed={auto} onClick={toggleAuto} aria-label={t(lessonCopy.auto)} title={t(lessonCopy.auto)}>{auto?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}<span>{t(lessonCopy.auto)}</span></button></div>
  <div ref={stepRef} key={step==='build'?`b${results.length}`:step} className="il-step">
   {step==='watch'?<Watch child={child} demo={journey?journeyDemo:demo} onNext={()=>setStep('apart')}/>
   :step==='apart'?<Apart child={child} auto={auto} sort={journey||given?[...new Set(words.flatMap(w=>w.letters))]:SORT} onNext={()=>{setSaved(progress.skills);setStep('build');}}/>
   :<Build child={child} auto={auto} task={task!} word={words[task!.word]!} onDone={afterBuild}/>}
  </div>
 </div>;
}

function Watch({child,demo,onNext}:{child:boolean;demo:Demo;onNext:()=>void}){
 const{t}=useProgress();const[at,setAt]=useState(0);const[playing,setPlaying]=useState(()=>!reduced());
 // Plays through the four shapes once, then stops; any tap takes over.
 useEffect(()=>{if(!playing)return;if(at>=demo.shapes.length-1){setPlaying(false);return;}const id=setTimeout(()=>setAt(a=>a+1),1700);return()=>clearTimeout(id);},[playing,at]);
 const d=demo.shapes[at]!;const idx=[...d.word].indexOf(demo.g);
 return <>
  <Guide child={child}><strong>{t(T.watchTitle)}.</strong> {fill(t(T.watchText),{g:demo.g})}</Guide>
  <div className="jl-stage">
   <div className="jl-form" aria-hidden="true"><span key={d.pos} lang="ur" className="urdu jl-morph">{formOf(demo.g,d.pos)}</span></div>
   <p className="jl-word" key={`w${at}`}>{d.pos==='alone'?<span className="jl-note">{t(T.aloneNote)}</span>:<Marked word={d.word} at={idx} className="jl-morph"/>}</p>
   <div className="jl-positions" role="group" aria-label={t(T.watchTitle)}>{demo.shapes.map((x,i)=><button key={x.pos} type="button" aria-pressed={i===at} className={`jl-pos ${i===at?'on':''}`} onClick={()=>{setPlaying(false);setAt(i);}}>
    <span lang="ur" className="urdu" aria-hidden="true">{formOf(demo.g,x.pos)}</span><small>{t(positionText[x.pos])}</small></button>)}</div>
  </div>
  <div className="lesson-actions il-actions"><span/><Button variant="learn" onClick={onNext}>{t(T.toStops)}</Button></div>
 </>;
}

// Shared tap-or-drag: the tile picked up follows the pointer; dropping on a [data-drop] target places it.
function useDrag(onDrop:(item:string,target:string)=>void){
 type Drag={g:string;x:number;y:number;sx:number;sy:number;moved:boolean};
 const[drag,setDrag]=useState<Drag|null>(null);const live=useRef<Drag|null>(null);const drop=useRef(onDrop);drop.current=onDrop;const justDropped=useRef({g:'',t:0});
 const active=drag!==null;
 useEffect(()=>{if(!active)return;
  const move=(e:PointerEvent)=>{const d=live.current;if(!d)return;live.current={...d,x:e.clientX,y:e.clientY,moved:d.moved||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>8};setDrag(live.current);};
  const up=(e:PointerEvent)=>{const d=live.current;live.current=null;setDrag(null);if(!d?.moved)return;justDropped.current={g:d.g,t:Date.now()};
   const hit=document.elementsFromPoint(e.clientX,e.clientY).map(el=>(el as HTMLElement).closest?.('[data-drop]') as HTMLElement|null).find(Boolean);if(hit)drop.current(d.g,hit.dataset['drop']!);};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  return()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};},[active]);
 const start=(g:string)=>(e:React.PointerEvent)=>{if(e.pointerType==='mouse'&&e.button!==0)return;live.current={g,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};setDrag(live.current);};
 const wasDrag=(g:string)=>justDropped.current.g===g&&Date.now()-justDropped.current.t<400;// the click that ends a drag is not a tap
 const ghost=drag?.moved?<span className="jl-ghost urdu" lang="ur" aria-hidden="true" style={{left:drag.x,top:drag.y}}>{drag.g}</span>:null;
 return{start,wasDrag,ghost,dragging:drag?.moved?drag.g:null};
}

const SORT=['ب','ر','ج','و','ک','ا'];
function Apart({child,auto,sort:SORT,onNext}:{child:boolean;auto:boolean;sort:string[];onNext:()=>void}){
 const{t}=useProgress();const[sorted,setSorted]=useState<Record<string,'joins'|'stops'>>({});const[sel,setSel]=useState<string|null>(null);const[bad,setBad]=useState<{g:string;bin:'joins'|'stops'}|null>(null);const mistakes=useRef(0);
 const done=SORT.every(g=>sorted[g]);const counting=useAutoAdvance(auto&&done&&mistakes.current===0,onNext,child?1800:1200);
 const put=(g:string,bin:string)=>{if(sorted[g]||(bin!=='joins'&&bin!=='stops'))return;const right=joinsForward(g)?'joins':'stops';
  if(bin===right){setSorted(s=>({...s,[g]:right}));setBad(null);setSel(null);}else{mistakes.current++;setBad({g,bin});setSel(null);}};
 const{start,wasDrag,ghost,dragging}=useDrag(put);
 const pieces=piecesOf([...'انار']);
 return <>
  <Guide child={child}><strong>{t(T.apartTitle)}.</strong> {fill(t(T.apartText),{w:'انار'})}</Guide>
  <div className="jl-stage jl-apart">
   <p className="jl-pieces" dir="rtl" aria-label={`انار: ${pieces.length} ${t(T.pieces)}`}>{pieces.map((p,i)=><span key={i} lang="ur" className="urdu jl-piece" style={{animationDelay:`${i*.35}s`}}>{p}</span>)}</p>
   <p dir="rtl" className="jl-stoppers">{[...nonJoining].map(g=><span key={g} lang="ur" className="urdu">{g}</span>)}</p>
  </div>
  <p className="jl-sub">{t(T.sortTitle)}</p>
  <div className="jl-bins">{(['joins','stops'] as const).map(bin=><button key={bin} type="button" data-drop={bin} className={`jl-bin ${bin} ${sel||dragging?'ready':''} ${bad?.bin===bin?'il-shake':''}`} onClick={()=>sel&&put(sel,bin)}>
   <strong>{t(bin==='joins'?T.joins:T.stops)}</strong><span lang="ur" dir="rtl" className="urdu">{SORT.filter(g=>sorted[g]===bin).join(' ')}</span></button>)}</div>
  <div className="jl-bank sort" dir="rtl">{SORT.filter(g=>!sorted[g]).map(g=><button key={g} type="button" lang="ur" className={`il-tile urdu small jl-tile ${sel===g?'picked':''} ${dragging===g?'lifted':''}`} aria-pressed={sel===g} onPointerDown={start(g)} onClick={()=>{if(!wasDrag(g))setSel(sel===g?null:g);}}>{g}</button>)}</div>
  {done?<FeedbackPanel good>{t(T.sorted)}</FeedbackPanel>
  :bad?<FeedbackPanel good={false}>{fill(t(joinsForward(bad.g)?T.wrongJoins:T.wrongStops),{g:bad.g,w:exampleFor(bad.g)})}</FeedbackPanel>:null}
  <ActionBar ready={done} counting={counting} delay={child?1800:1200} onNext={onNext}/>
  {ghost}
 </>;
}

// Tiles: the word's letters plus look-alikes from the same shape family, in a fixed shuffled order.
function bankFor(word:BuildWord,index:number,distractors:number):string[]{
 const extra:string[]=[];for(const g of word.letters)for(const f of familyOf(g))if(extra.length<distractors&&!word.letters.includes(f)&&!extra.includes(f))extra.push(f);
 const all=[...word.letters,...extra];return all.map((g,i)=>({g,k:(i*7+index*3+5)%all.length+i/100})).sort((a,b)=>a.k-b.k).map(x=>x.g);
}

function Build({child,auto,task,word,onDone}:{child:boolean;auto:boolean;task:BuildTask;word:BuildWord;onDone:(r:BuildResult)=>void}){
 const{t,setProgress}=useProgress();const journey=useContext(JourneyContext);const recall=task.mode==='recall';
 const bank=useMemo(()=>bankFor(word,task.word,task.distractors),[word,task.word,task.distractors]);
 const[used,setUsed]=useState<number[]>([]);const[miss,setMiss]=useState<{g:string;msg:Text}|null>(null);const[shake,setShake]=useState<number|null>(null);const[hint,setHint]=useState<0|1|2>(0);const wrong=useRef(0);
 const placed=used.map(i=>bank[i]!);const complete=placed.length===word.letters.length;
 const hints=recall?hint:0;const shown=hint===2;const outcome:Outcome=outcomeOf(task.mode,wrong.current,hints);
 const result=():BuildResult=>({word:task.word,mode:task.mode,wrong:wrong.current,hints});
 const clean=complete&&wrong.current===0&&hints===0;
 const delay=child?2200:1500;const counting=useAutoAdvance(auto&&clean,()=>onDone(result()),delay);
 const place=(i:number)=>{if(complete||used.includes(i))return;const g=bank[i]!;const r=(recall&&!shown?checkNextRecall:checkNext)(word,placed.length,g);
  if(r.kind==='ok'){const next=[...used,i];setUsed(next);setMiss(null);
   // Guided builds are saved as 'build' (copying), recall builds as 'recall', with the spelling reveal as a hint.
   if(next.length===word.letters.length){journey?.log({kind:task.mode,glyph:word.glyph,clean:wrong.current===0&&hints===0});setProgress(p=>({...p,skills:recordAttempt(p.skills,`word:${word.glyph}`,{kind:recall?'recall':'build',wrong:wrong.current,hints},localDate())}));}return;}
  wrong.current++;setShake(i);setTimeout(()=>setShake(s=>s===i?null:s),400);
  const expected=word.letters[placed.length]!;
  // A look-alike gets the dots explanation, but only when the word is visible: in recall it would give the answer away.
  const look=(!recall||shown)&&r.kind==='notInWord'&&familyOf(expected).includes(g);
  const ei=letters.findIndex(l=>l.glyph===expected),gi=letters.findIndex(l=>l.glyph===g);
  setMiss({g,msg:look&&ei>=0&&gi>=0?explainMistake(ei,gi,'look').text:r.text});};
 const{start,wasDrag,ghost}=useDrag((g,target)=>{if(target!=='word')return;const i=bank.findIndex((b,j)=>b===g&&!used.includes(j));if(i>=0)place(i);});
 const last=placed.length-1;const change=describeStep(placed);const pt=(p:Position)=>t(positionText[p]);
 const status=!change?null:change.kind==='first'?fill(t(T.first),{g:change.g,pos:pt(change.pos)})
  :change.kind==='joined'?fill(t(T.joined),{p:change.p,g:change.g,from:pt(change.from),to:pt(change.to),gpos:pt(change.gpos)})
  :fill(t(T.fresh),{p:change.p,g:change.g,ppos:pt(change.ppos),gpos:pt(change.gpos)});
 // Guided: after a mistake the next tile glows, so the learner is never stuck. Recall: the learner can show the spelling instead.
 const hintAt=miss&&(!recall||shown)?bank.findIndex((b,j)=>b===word.letters[placed.length]&&!used.includes(j)):-1;
 const wordShown=!recall||shown||complete;
 // Where the meaning is the word itself (Urdu پانی, Arabic كتاب), recall falls back to the English meaning.
 const same=(x:string)=>x.replace(/ك/g,'ک').replace(/ي/g,'ی').replace(/[\u064B-\u0652]/g,'');const m=t(word.meaning),cue=same(m)===word.glyph?word.meaning.en:m;
 return <>
  <Guide child={child}><span className={`jl-mode ${task.mode}`}>{t(recall?T.recallTag:T.guidedTag)}</span> {recall
   ?<>{fill(t(child?T.recallChild:T.recallAdult),{m:cue})} <span className="il-sound">{fill(t(T.count),{n:String(word.letters.length)})}</span>{hint>0&&<> <span className="il-sound" lang="ur-Latn">{word.roman}</span></>}</>
   :<>{t(child?T.buildChild:T.buildAdult).split('{w}').map((part,i)=><span key={i}>{i>0&&<span lang="ur" className="urdu jl-target">{word.glyph}</span>}{part}</span>)} <span className="il-sound">{t(word.meaning)}</span></>}
   {recall&&shown&&!complete&&<> <span lang="ur" className="urdu jl-target">{word.glyph}</span></>}</Guide>
  <div className={`jl-stage jl-build ${complete?'complete':''}`} data-drop="word">
   {placed.length?<p className="jl-built" key={placed.length}><Marked word={placed.join('')} at={complete?-1:last} className="jl-fuse"/></p>
   :<p className="jl-empty">{t(T.startsHere)}</p>}
   <ol className="jl-strip" dir="rtl" aria-label={t(T.watchTitle)}>{placed.map((g,i)=>{const pos=positionIn(placed,i);
    return <li key={i} className={i===last?'new':''}><span lang="ur" className="urdu">{formOf(g,pos)}</span><small>{pt(pos)}</small>{i<last&&<i className={joinsForward(g)?'link':'gap'} aria-hidden="true"/>}</li>;})}</ol>
  </div>
  {complete?<FeedbackPanel good>{fill(t(T.built),{w:word.glyph,m:`${word.roman} · ${t(word.meaning)}`})} <span className="jl-outcome">({t(T[`outcome_${outcome}`])})</span></FeedbackPanel>
  :miss?<FeedbackPanel good={false}>{t(miss.msg)}</FeedbackPanel>
  :status?<FeedbackPanel good>{status}</FeedbackPanel>:null}
  <div className="jl-bank" dir="rtl">{bank.map((g,i)=><button key={i} type="button" lang="ur" className={`il-tile urdu small jl-tile ${used.includes(i)?'used':''} ${i===hintAt?'hint':''} ${shake===i?'il-shake':''}`} aria-disabled={used.includes(i)||complete||undefined} onPointerDown={used.includes(i)||complete?undefined:start(g)} onClick={()=>{if(!wasDrag(g))place(i);}}>{g}</button>)}</div>
  <ActionBar ready={complete} counting={counting} delay={delay} onNext={()=>onDone(result())}>{recall&&!wordShown&&<Button variant="outline" className={miss?'jl-nudge':''} onClick={()=>setHint(h=>h===0?1:2)}>{t(hint===0?T.pron:T.reveal)}</Button>}</ActionBar>
  {ghost}
 </>;
}

function JoinSummary({results,words,exit,complete}:{results:BuildResult[];words:BuildWord[];exit?:((finished:boolean)=>void)|undefined;complete?:(()=>void)|undefined}){
 useEffect(()=>{complete?.();},[]);// eslint-disable-line react-hooks/exhaustive-deps
 const{progress,t}=useProgress();
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.il-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 return <div className="onboarding il-done"><Mascot/><PageTitle title={t(T.doneTitle)} {...(exit?{}:{subtitle:t(T.prototype)})}/>
  <section className="il-summary"><h2>{t(T.attempts)}</h2><ul>{results.map((r,i)=>{const w=words[r.word]!;
   return <li key={i}><span lang="ur" className="urdu">{w.glyph}</span><span><strong>{w.roman} · {t(w.meaning)}</strong><small>{t(r.mode==='recall'?T.recallTag:T.guidedTag)}: {t(T[`outcome_${outcomeOf(r.mode,r.wrong,r.hints)}`])}</small></span></li>;})}</ul>
  <h2>{t(T.skill)}</h2><ul>{[...new Set(results.map(r=>r.word))].map(wi=>{const w=words[wi]!;const level=wordLevelOf(progress.skills?.[`word:${w.glyph}`]);
   return <li key={wi}><span lang="ur" className="urdu">{w.glyph}</span><span><strong>{w.roman} · {t(w.meaning)}</strong></span><span className={`il-level l${level}`}>{t(lessonCopy.levels[level]!)}</span></li>;})}</ul>
  {results.some(r=>r.mode==='recall')&&<p className="jl-sub">{t(T.cueNote)}</p>}</section>
  {exit?<Button variant="learn" size="lg" onClick={()=>exit(true)}>{t(T.back)}</Button>:<Button asChild variant="learn" size="lg"><Link to="/practice">{t(T.back)}</Link></Button>}</div>;
}
