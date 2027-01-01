// Interactive letter lesson (Phase 2, slices 1 and 2).
// Each letter: meet it, find it among look-alikes, pick it by sound; then match all the lesson's letters.
// Answers are checked the moment they are tapped. A right first try moves on by itself once any audio
// has finished; after a mistake or a clue the learner reads the explanation and continues when ready.
// Letters missed once come back at the end of the same lesson.
import {Link} from '@tanstack/react-router';
import {toast} from 'sonner';
import {useLessonResume} from '@/lib/lesson-resume';
import {useContext,useEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import {ArrowLeft,ArrowRight,Lightbulb,Pause,Play,Volume2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ListenButton} from '@/components/alif/listen-button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {useProgress,useSpeech} from '@/lib/progress';
import {copy,getLetter,localDate,text,personaOf,type Text} from '@/lib/learning';
import {planDayOfLesson,planCopy} from '@/lib/plan';
import {acceptsLetter,letterQuestion,seedOf} from '@/lib/quiz';
import {explainMistake,findOptions,markOf,markText} from '@/lib/letter-marks';
import {levelOf,recordAttempt,type ExerciseKind} from '@/lib/mastery';
import {withheld} from '@/lib/pronunciation'; // no listening task while a letter's recording is withheld
import {getAudioFailures,getAudioStarts,isUrduAudioPlaying,subscribeUrduAudio} from '@/lib/urdu-audio';
import {useFinish} from '@/lib/lesson-finish';
import {JourneyContext} from '@/lib/journey-context';
const homeLabel=text('Back to the Alif home page','अलिफ़ के होम पेज पर वापस','العودة إلى صفحة ألف الرئيسية','আলিফের হোম পেজে ফিরে যান','Volver a la página de inicio de Alif','الف کے ہوم پیج پر واپس');

const fill=(s:string,v:Record<string,string>)=>s.replace(/\{(\w+)\}/g,(_,k:string)=>v[k]??'');
export const lessonCopy={
 meetChild:text('Meet {name}! Tap the letter to hear it.','{name} से मिलो! सुनने के लिए अक्षर पर टैप करो।','تعرّف على {name}! اضغط الحرف لتسمعه.','{name}-এর সাথে পরিচয় করো! শুনতে অক্ষরে চাপ দাও।','¡Conoce {name}! Toca la letra para oírla.','{name} سے ملیں! سننے کے لیے حرف پر ٹیپ کریں۔'),
 meetAdult:text('New letter: {name}. Tap it to hear it.','नया अक्षर: {name}। सुनने के लिए टैप करें।','حرف جديد: {name}. اضغطه لتسمعه.','নতুন অক্ষর: {name}। শুনতে চাপ দিন।','Letra nueva: {name}. Tócala para oírla.','نیا حرف: {name}۔ سننے کے لیے ٹیپ کریں۔'),
 findIt:text('Find {name}','{name} ढूँढें','ابحث عن {name}','{name} খোঁজো','Busca {name}','{name} ڈھونڈیں'),
 findChild:text('Can you find {name}?','क्या तुम {name} ढूँढ सकते हो?','هل تجد {name}؟','তুমি কি {name} খুঁজে পাবে?','¿Encuentras {name}?','کیا آپ {name} ڈھونڈ سکتے ہیں؟'),
 findAdult:text('Tap {name}.','{name} पर टैप करें।','اضغط {name}.','{name}-এ চাপ দিন।','Toca {name}.','{name} پر ٹیپ کریں۔'),
 again:text('One more look at {name}.','{name} को एक बार और देखें।','نظرة أخرى إلى {name}.','{name}-কে আরেকবার দেখো।','Otra mirada a {name}.','{name} کو ایک بار اور دیکھیں۔'),
 listenChild:text('Listen carefully. Which letter makes this sound?','ध्यान से सुनो। यह आवाज़ कौन-सा अक्षर बनाता है?','استمع جيدًا. أيّ حرف يصدر هذا الصوت؟','মন দিয়ে শোনো। কোন অক্ষরের এই ধ্বনি?','Escucha con atención. ¿Qué letra hace este sonido?','غور سے سنیں۔ یہ آواز کون سا حرف بناتا ہے؟'),
 listenAdult:text('Which letter makes this sound?','यह आवाज़ कौन-सा अक्षर बनाता है?','أيّ حرف يصدر هذا الصوت؟','কোন অক্ষরের এই ধ্বনি?','¿Qué letra hace este sonido?','یہ آواز کون سا حرف بناتا ہے؟'),
 play:text('Play the sound','आवाज़ सुनें','شغّل الصوت','ধ্বনি শোনো','Oír el sonido','آواز سنیں'),
 matchPrompt:text('Match each letter to its name.','हर अक्षर को उसके नाम से मिलाएँ।','صِل كل حرف باسمه.','প্রতিটি অক্ষর তার নামের সাথে মেলাও।','Une cada letra con su nombre.','ہر حرف کو اس کے نام سے ملائیں۔'),
 matchHow:text('Tap a letter, then its name.','पहले अक्षर, फिर उसका नाम टैप करें।','اضغط حرفًا ثم اسمه.','একটি অক্ষর, তারপর তার নাম চাপো।','Toca una letra y luego su nombre.','پہلے حرف، پھر اس کا نام ٹیپ کریں۔'),
 matchWrong:text('{g} is {right}, not {picked}. Try again.','{g} {right} है, {picked} नहीं। फिर कोशिश करें।','{g} هو {right} وليس {picked}. حاول مرة أخرى.','{g} হলো {right}, {picked} নয়। আবার চেষ্টা করো।','{g} es {right}, no {picked}. Inténtalo otra vez.','{g} {right} ہے، {picked} نہیں۔ دوبارہ کوشش کریں۔'),
 clue:text('Clue','संकेत','تلميح','সংকেত','Pista','اشارہ'),
 clueText:text('{name} has {mark}.','{name} में {mark}।','في {name}: {mark}.','{name}-এ {mark}।','{name} tiene {mark}.','{name} میں {mark}۔'),
 isLine:text('{g} is {name}: {mark}.','{g} {name} है: {mark}।','{g} هو {name}: {mark}.','{g} হলো {name}: {mark}।','{g} es {name}: {mark}.','{g} {name} ہے: {mark}۔'),
 praise:[text('Brilliant!','शाबाश!','رائع!','দারুণ!','¡Genial!','شاباش!'),text('You found it!','तुमने ढूँढ लिया!','وجدته!','খুঁজে পেয়েছ!','¡Lo encontraste!','آپ نے ڈھونڈ لیا!'),text('Sharp eyes!','तेज़ नज़र!','عين حادّة!','চোখ তো খুব তীক্ষ্ণ!','¡Buen ojo!','تیز نظر!')],
 correctAdult:text('Correct.','सही।','صحيح.','ঠিক।','Correcto.','درست۔'),
 allMatched:text('All matched!','सब मिल गए!','طابقت الكل!','সব মিলেছে!','¡Todo unido!','سب مل گئے!'),
 progress:text('Lesson progress','पाठ की प्रगति','تقدّم الدرس','পাঠের অগ্রগতি','Progreso de la lección','سبق کی پیش رفت'),
 noAudio:text('Sound isn’t playing on this device. The sound is written “{sound}”.','इस डिवाइस पर आवाज़ नहीं चल रही। आवाज़ ऐसे लिखी जाती है: “{sound}”।','الصوت لا يعمل على هذا الجهاز. يُكتب الصوت هكذا: “{sound}”.','এই ডিভাইসে শব্দ বাজছে না। ধ্বনিটি লেখা হয় “{sound}”।','El sonido no se reproduce en este dispositivo. El sonido se escribe “{sound}”.','اس ڈیوائس پر آواز نہیں چل رہی۔ آواز یوں لکھی جاتی ہے: “{sound}”۔'),
 noCount:text('You can still practise, but this answer won’t count as a listening check.','आप अभ्यास कर सकते हैं, पर यह जवाब सुनने की जाँच में नहीं गिना जाएगा।','يمكنك التدرّب، لكن هذه الإجابة لن تُحسب اختبارَ استماع.','অনুশীলন করতে পারো, তবে এই উত্তর শোনার পরীক্ষায় গোনা হবে না।','Puedes practicar, pero esta respuesta no contará como prueba de escucha.','آپ مشق کر سکتے ہیں، لیکن یہ جواب سننے کی جانچ میں شمار نہیں ہوگا۔'),
 auto:text('Auto-continue','अपने आप आगे','متابعة تلقائية','নিজে থেকে এগোও','Avance automático','خود بخود آگے'),
 summary:text('How each letter went','हर अक्षर का हाल','كيف كان كل حرف','প্রতিটি অক্ষর কেমন হলো','Cómo fue cada letra','ہر حرف کیسا رہا'),
 firstTry:text('right first time','पहली बार में सही','صحيح من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست'),
 practised:text('practised after a mistake','गलती के बाद अभ्यास किया','تدرّبت بعد خطأ','ভুলের পরে অনুশীলন','practicada tras un error','غلطی کے بعد مشق کی'),
 levels:[text('New','नया','جديد','নতুন','Nueva','نیا'),text('Learning','सीख रहे हैं','قيد التعلّم','শিখছি','Aprendiendo','سیکھ رہے ہیں'),text('Familiar','जाना-पहचाना','مألوف','চেনা','Conocida','مانوس'),text('Mastered','पक्का','متقن','আয়ত্ত','Dominada','پختہ')],
};

type Task = {type:'meet'|'find'|'listen';letter:number;replay?:boolean}|{type:'match'};
type Outcome = {letter:number;kind:ExerciseKind;wrong:number;hints:number};
export const autoKey='alif-auto-continue';
export function readAuto(){try{const v=localStorage.getItem(autoKey);if(v)return v==='1';}catch{/* storage optional */}
 return !(typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);}
// Audio already allowed by an earlier tap on this page, so a new step may speak by itself.
const mayAutoplay=()=>typeof navigator!=='undefined'&&Boolean((navigator as Navigator&{userActivation?:{hasBeenActive:boolean}}).userActivation?.hasBeenActive);

export function LetterLesson({day,indices}:{day:number;indices:number[]}){
 const{progress,setProgress,t}=useProgress();const{finish}=useFinish(day);const journey=useContext(JourneyContext);
 const child=personaOf(progress.learner).child;
 const[queue,setQueue]=useState<Task[]>(()=>[...indices.flatMap(l=>[{type:'meet',letter:l},{type:'find',letter:l},...(withheld(getLetter(l).glyph)?[]:[{type:'listen',letter:l}])] as Task[]),...(indices.length>1?[{type:'match'} as Task]:[])]);
 const[at,setAt]=useState(0);const[done,setDone]=useState<number|null>(null);const[auto,setAuto]=useState(readAuto);
 const missed=useRef(new Set<number>());const finished=useRef(false);const stepRef=useRef<HTMLDivElement>(null);
 const validSaved=(d:unknown):d is {queue:Task[];at:number;missed:number[]}=>{const v=d as {queue?:unknown;at?:unknown;missed?:unknown};
  return !!v&&Array.isArray(v.queue)&&Array.isArray(v.missed)&&typeof v.at==='number'&&Number.isInteger(v.at)&&v.at>=0&&v.at<v.queue.length
   &&v.queue.every(k=>{const x=k as Task;return x&&(x.type==='match'||(['meet','find','listen'].includes(x.type)&&indices.includes(x.letter)));});};
 useLessonResume({lesson:day,kind:'letters',state:{queue,at,missed:[...missed.current]},started:at>0,off:Boolean(journey),valid:validSaved,say:t,
  restore:d=>{missed.current=new Set(d.missed);setQueue(d.queue);setAt(d.at);}});
 // After any move to a new step (automatic or not) put focus on its prompt, so keyboard and screen-reader users start there.
 useEffect(()=>{if(at>0)stepRef.current?.querySelector<HTMLElement>('.il-prompt')?.focus();},[at]);
 const record=(o:Outcome)=>{const g=getLetter(o.letter).glyph;journey?.log({kind:'letter',glyph:g,clean:o.wrong+o.hints===0});setProgress(p=>({...p,skills:recordAttempt(p.skills,`letter:${g}`,{kind:o.kind,wrong:o.wrong,hints:o.hints},localDate())}));
  if(o.wrong+o.hints>0&&!missed.current.has(o.letter)){missed.current.add(o.letter);setQueue(q=>[...q,{type:'find',letter:o.letter,replay:true}]);}};
 const advance=()=>{if(at+1<queue.length){setAt(at+1);return;}if(!finished.current){finished.current=true;if(journey){journey.next.go();return;}setDone(finish());}};// journey: no XP or completion, straight on
 const toggleAuto=()=>setAuto(v=>{try{localStorage.setItem(autoKey,v?'0':'1');}catch{/* storage optional */}return !v;});
 if(done!==null)return <LessonSummary day={day} indices={indices} earned={done} missed={missed.current}/>;
 const task=queue[at]!;
 return <div className={`lesson-container il ${child?'il-child':'il-adult'}`}>
  <div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(journey?.home?homeLabel:copy.back)}>{journey?.home?<Link to="/"><ArrowLeft/></Link>:<Link to="/day/$n" params={{n:String(planDayOfLesson(day))}}><ArrowLeft/></Link>}</Button>
   <div className="progress-track" role="progressbar" aria-label={t(lessonCopy.progress)} aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={at}><span className="lesson-progress" style={{width:`${Math.round(at/queue.length*100)}%`}}/></div>
   <button type="button" className="auto-toggle" aria-pressed={auto} onClick={toggleAuto} aria-label={t(lessonCopy.auto)} title={t(lessonCopy.auto)}>{auto?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}<span>{t(lessonCopy.auto)}</span></button></div>
  {day===1&&at===0&&<FirstLessonTip/>}
  <div key={at} ref={stepRef} className="il-step">
   {task.type==='meet'?<Meet letter={task.letter} child={child} onNext={advance}/>
   :task.type==='find'?<Find day={day} letter={task.letter} lesson={indices} replay={Boolean(task.replay)} child={child} auto={auto} onSolved={record} onNext={advance}/>
   :task.type==='listen'?<Listen day={day} letter={task.letter} child={child} auto={auto} onSolved={record} onNext={advance}/>
   :<Match day={day} letters={indices} child={child} auto={auto} onSolved={record} onNext={advance}/>}
  </div>
 </div>;
}

// Shown once, at the start of the very first lesson.
const tipKey='alif-tip-lesson';
const tipCopy={title:text('How lessons work','पाठ कैसे चलते हैं','كيف تسير الدروس','পাঠ কীভাবে চলে','Cómo funcionan las lecciones','سبق کیسے چلتے ہیں'),
 a:text('Tap a letter to hear it','सुनने के लिए अक्षर पर टैप करें','اضغط على الحرف لتسمعه','শুনতে অক্ষরে ট্যাপ করুন','Toca una letra para oírla','سننے کے لیے حرف پر ٹیپ کریں'),
 b:text('Then find it among other letters','फिर उसे दूसरे अक्षरों में ढूँढें','ثم ابحث عنه بين الحروف الأخرى','তারপর অন্য অক্ষরের মধ্যে খুঁজুন','Luego encuéntrala entre otras letras','پھر اسے دوسرے حروف میں ڈھونڈیں'),
 c:text('Mistakes are fine: you see why and try again','गलती ठीक है: वजह दिखेगी और दोबारा कोशिश करेंगे','الأخطاء لا بأس بها: ترى السبب وتحاول مجددًا','ভুল হলে সমস্যা নেই: কারণ দেখবেন, আবার চেষ্টা করবেন','Equivocarse está bien: ves por qué y lo intentas de nuevo','غلطی ٹھیک ہے: وجہ دکھے گی اور دوبارہ کوشش کریں گے'),
 ok:text('OK','ठीक है','حسنًا','ঠিক আছে','Vale','ٹھیک ہے')};
function FirstLessonTip(){const{t}=useProgress();const[show,setShow]=useState(false);
 useEffect(()=>{try{setShow(!localStorage.getItem(tipKey));}catch{/* storage optional */}},[]);
 if(!show)return null;
 const close=()=>{setShow(false);try{localStorage.setItem(tipKey,'1');}catch{/* storage optional */}};
 return <div className="lesson-tip" role="note"><strong>{t(tipCopy.title)}</strong><ol><li>{t(tipCopy.a)}</li><li>{t(tipCopy.b)}</li><li>{t(tipCopy.c)}</li></ol><Button variant="outline" size="sm" onClick={close}>{t(tipCopy.ok)}</Button></div>;}
export function Guide({child,children}:{child:boolean;children:React.ReactNode}){return <div className="lesson-guide">{child&&<Mascot/>}<p className="speech-bubble il-prompt" tabIndex={-1}>{children}</p></div>;}

// Moves on only after a clean answer, once audio has finished, after a pause long enough to read the praise.
export function useAutoAdvance(on:boolean,onGo:()=>void,delay:number){
 const[counting,setCounting]=useState(false);const go=useRef(onGo);go.current=onGo;
 useEffect(()=>{if(!on)return;let timer:ReturnType<typeof setTimeout>;let stopped=false;
  const wait=()=>{if(stopped)return;if(isUrduAudioPlaying()){timer=setTimeout(wait,150);return;}setCounting(true);timer=setTimeout(()=>{if(!stopped)go.current();},delay);};
  timer=setTimeout(wait,250);return()=>{stopped=true;clearTimeout(timer);setCounting(false);};},[on,delay]);
 return counting;
}
export function ActionBar({ready,counting,delay,onNext,children}:{ready:boolean;counting:boolean;delay:number;onNext:()=>void;children?:React.ReactNode}){const{t}=useProgress();
 return <div className="lesson-actions il-actions">{children}{ready&&<Button variant="learn" className={`il-continue ${counting?'counting':''}`} style={{'--auto-delay':`${delay}ms`} as React.CSSProperties} onClick={onNext} autoFocus>{t(copy.next)}<ArrowRight/></Button>}</div>;}

// Whether sound really played during this step, or the device reported that it cannot play it.
function useAudioCheck(glyph:string){
 const{audioUnavailable}=useSpeech();
 const starts=useSyncExternalStore(subscribeUrduAudio,getAudioStarts,()=>0),failures=useSyncExternalStore(subscribeUrduAudio,getAudioFailures,()=>0);
 const[base]=useState(()=>({starts:getAudioStarts(),failures:getAudioFailures()}));
 const heard=starts>base.starts;return{heard,failed:!heard&&(failures>base.failures||audioUnavailable(glyph))};
}
function NoAudio({sound,listen}:{sound:string;listen?:boolean}){const{t}=useProgress();
 // The page notice replaces the general pop-up, which on phones can cover the Continue button.
 useEffect(()=>{toast.dismiss('urdu-audio');});
 return <p className="il-noaudio" role="status">{fill(t(lessonCopy.noAudio),{sound})}{listen&&<> {t(lessonCopy.noCount)}</>}</p>;}

function Meet({letter,child,onNext}:{letter:number;child:boolean;onNext:()=>void}){
 const{t}=useProgress();const{speak}=useSpeech();const l=getLetter(letter);const[revealed,setRevealed]=useState(false);const[heard,setHeard]=useState(false);const{failed}=useAudioCheck(l.glyph);
 useEffect(()=>{if(mayAutoplay()){speak(l.glyph);setHeard(true);}},[]);// eslint-disable-line react-hooks/exhaustive-deps
 const hear=()=>{speak(l.glyph);setHeard(true);};
 return <>
  <Guide child={child}>{fill(t(child?lessonCopy.meetChild:lessonCopy.meetAdult),{name:l.name})}</Guide>
  <div className="letter-stage il-meet">
   <button type="button" className={`il-glyph ${heard?'heard':''}`} onClick={hear} aria-label={`${l.name}, ${t(copy.listen)}`}><span lang="ur" className="letter-glyph urdu">{l.glyph}</span></button>
   <div className="letter-caption">{l.name}<span>{l.sound}</span><span className="il-mark">{t(markText[markOf[l.glyph]??'none'])}</span></div>
   <div className="word-example"><span lang="ur" className="urdu">{l.word}</span><ListenButton text={l.word} variant="ghost" title={t(copy.listen)}>{l.roman}</ListenButton>{revealed?<p>{t(l.meaning)}</p>:<Button variant="secondary" className="reveal-button" onClick={()=>setRevealed(true)}>{t(copy.reveal)}</Button>}</div>
  </div>
  {failed&&<NoAudio sound={l.sound}/>}
  <div className="lesson-actions il-actions"><ListenButton text={l.glyph} variant="outline" title={t(copy.listen)}>{t(copy.listen)}</ListenButton><Button variant="learn" onClick={onNext}>{fill(t(lessonCopy.findIt),{name:l.name})}<ArrowRight/></Button></div>
 </>;
}

type TaskProps={day:number;letter:number;child:boolean;auto:boolean;onSolved:(o:Outcome)=>void;onNext:()=>void};
const delayFor=(child:boolean)=>child?1600:1000;
const Praise=({child,seed}:{child:boolean;seed:number})=>{const{t}=useProgress();return <strong>{t(child?lessonCopy.praise[seed%lessonCopy.praise.length]!:lessonCopy.correctAdult)} </strong>;};

function Find({day,letter,lesson,replay,child,auto,onSolved,onNext}:TaskProps&{lesson:number[];replay:boolean}){
 const{t}=useProgress();const{speak}=useSpeech();const l=getLetter(letter);
 const options=useMemo(()=>findOptions(letter,lesson,seedOf(day,letter,replay?7:1)),[day,letter,lesson,replay]);
 const[wrong,setWrong]=useState<number[]>([]);const[solved,setSolved]=useState(false);const[hint,setHint]=useState(false);const[last,setLast]=useState<number|null>(null);
 const clean=solved&&!wrong.length&&!hint;const delay=delayFor(child);const counting=useAutoAdvance(auto&&clean,onNext,delay);
 const pick=(o:number)=>{if(solved||wrong.includes(o))return;setLast(o);
  if(o===letter){setSolved(true);speak(l.glyph);onSolved({letter,kind:'find',wrong:wrong.length,hints:hint?1:0});}else setWrong(w=>[...w,o]);};
 const mark=t(markText[markOf[l.glyph]??'none']);
 return <>
  <Guide child={child}>{replay&&<>{fill(t(lessonCopy.again),{name:l.name})} </>}{fill(t(child?lessonCopy.findChild:lessonCopy.findAdult),{name:l.name})} <span className="il-sound">{l.sound}</span></Guide>
  <div className="il-tiles" dir="rtl">{options.map(o=>{const g=getLetter(o).glyph;const state=solved&&o===letter?'right':wrong.includes(o)?'wrong':'';
   return <button key={o} type="button" lang="ur" className={`il-tile urdu ${state}`} aria-disabled={state==='wrong'||solved||undefined} onClick={()=>pick(o)}>{g}</button>;})}</div>
  {solved?<FeedbackPanel good><Praise child={child} seed={letter}/>{fill(t(lessonCopy.isLine),{g:l.glyph,name:l.name,mark})}</FeedbackPanel>
  :last!==null&&last!==letter?<FeedbackPanel good={false}>{t(explainMistake(letter,last,'look').text)}</FeedbackPanel>
  :hint?<FeedbackPanel good={false} className="il-clue">{fill(t(lessonCopy.clueText),{name:l.name,mark})}</FeedbackPanel>:null}
  <ActionBar ready={solved} counting={counting} delay={delay} onNext={onNext}>{!solved&&<Button variant="outline" onClick={()=>{setHint(true);speak(l.glyph);}} disabled={hint}><Lightbulb/>{t(lessonCopy.clue)}</Button>}</ActionBar>
 </>;
}

function Listen({day,letter,child,auto,onSolved,onNext}:TaskProps){
 const{t}=useProgress();const{speak}=useSpeech();const l=getLetter(letter);
 // Options never share the target's sound (letterQuestion), so the sound alone decides the answer.
 const q=useMemo(()=>letterQuestion(letter,seedOf(day,letter,3)),[day,letter]);
 const[wrong,setWrong]=useState<number[]>([]);const[solved,setSolved]=useState(false);const[last,setLast]=useState<number|null>(null);
 const{heard,failed}=useAudioCheck(l.glyph);
 useEffect(()=>{if(mayAutoplay())speak(l.glyph);},[]);// eslint-disable-line react-hooks/exhaustive-deps
 // Without sound this is practice only: nothing is recorded and the learner moves on when ready.
 const clean=solved&&!wrong.length&&heard;const delay=delayFor(child);const counting=useAutoAdvance(auto&&clean,onNext,delay);
 const pick=(slot:number)=>{const o=q.options[slot]!;if(solved||wrong.includes(o))return;setLast(o);
  if(acceptsLetter(q,slot)){setSolved(true);speak(getLetter(o).glyph);if(heard)onSolved({letter,kind:'listen',wrong:wrong.length,hints:0});}else setWrong(w=>[...w,o]);};
 return <>
  <Guide child={child}>{t(child?lessonCopy.listenChild:lessonCopy.listenAdult)}</Guide>
  <div className="il-listen"><button type="button" className="il-play" onClick={()=>speak(l.glyph)} aria-label={t(lessonCopy.play)}><Volume2 size={34} aria-hidden="true"/></button><span>{t(lessonCopy.play)}</span></div>
  {failed&&<NoAudio sound={l.sound} listen/>}
  <div className="il-tiles three" dir="rtl">{q.options.map((o,slot)=>{const state=solved&&acceptsLetter(q,slot)?'right':wrong.includes(o)?'wrong':'';
   return <button key={o} type="button" lang="ur" className={`il-tile urdu ${state}`} aria-disabled={state==='wrong'||solved||undefined} onClick={()=>pick(slot)}>{getLetter(o).glyph}</button>;})}</div>
  {solved?<FeedbackPanel good><Praise child={child} seed={letter+1}/>{fill(t(lessonCopy.isLine),{g:l.glyph,name:l.name,mark:l.sound})}</FeedbackPanel>
  :last!==null?<FeedbackPanel good={false}>{t(explainMistake(letter,last,'listen').text)}</FeedbackPanel>:null}
  <ActionBar ready={solved} counting={counting} delay={delay} onNext={onNext}/>
 </>;
}

function Match({day,letters,child,auto,onSolved,onNext}:Omit<TaskProps,'letter'>&{letters:number[]}){
 const{t}=useProgress();const{speak}=useSpeech();
 const names=useMemo(()=>{const s=seedOf(day,99);const r=[...letters];return r.map((_,i)=>r[(i+s)%r.length]!);},[day,letters]);
 const[sel,setSel]=useState<{side:'g'|'n';l:number}|null>(null);const[paired,setPaired]=useState<number[]>([]);const[bad,setBad]=useState<{g:number;n:number}|null>(null);
 const wrongs=useRef(new Map<number,number>());const solved=paired.length===letters.length;
 const clean=solved&&[...wrongs.current.values()].every(v=>v===0);const delay=delayFor(child);const counting=useAutoAdvance(auto&&clean,onNext,delay);
 const tap=(side:'g'|'n',l:number)=>{if(paired.includes(l))return;setBad(null);
  if(side==='g')speak(getLetter(l).glyph);
  if(!sel||sel.side===side){setSel({side,l});return;}
  const g=side==='g'?l:sel.l,n=side==='n'?l:sel.l;setSel(null);
  if(g===n){const next=[...paired,g];setPaired(next);if(next.length===letters.length)letters.forEach(x=>onSolved({letter:x,kind:'match',wrong:wrongs.current.get(x)??0,hints:0}));}
  else{wrongs.current.set(g,(wrongs.current.get(g)??0)+1);setBad({g,n});}};
 return <>
  <Guide child={child}>{t(lessonCopy.matchPrompt)} <span className="il-hint-text">{t(lessonCopy.matchHow)}</span></Guide>
  <div className="il-match">
   <div className="il-col" dir="rtl">{letters.map(l=><button key={l} type="button" lang="ur" aria-pressed={sel?.side==='g'&&sel.l===l} className={`il-tile urdu small ${paired.includes(l)?'right':bad?.g===l?'wrong-once':''}`} aria-disabled={paired.includes(l)||undefined} onClick={()=>tap('g',l)}>{getLetter(l).glyph}</button>)}</div>
   <div className="il-col">{names.map(l=><button key={l} type="button" aria-pressed={sel?.side==='n'&&sel.l===l} className={`il-name ${paired.includes(l)?'right':bad?.n===l?'wrong-once':''}`} aria-disabled={paired.includes(l)||undefined} onClick={()=>tap('n',l)}><strong>{getLetter(l).name}</strong><small>{getLetter(l).sound}</small></button>)}</div>
  </div>
  {solved?<FeedbackPanel good>{t(lessonCopy.allMatched)}</FeedbackPanel>
  :bad?<FeedbackPanel good={false}>{fill(t(lessonCopy.matchWrong),{g:getLetter(bad.g).glyph,right:getLetter(bad.g).name,picked:getLetter(bad.n).name})}</FeedbackPanel>:null}
  <ActionBar ready={solved} counting={counting} delay={delay} onNext={onNext}/>
 </>;
}

function LessonSummary({day,indices,earned,missed}:{day:number;indices:number[];earned:number;missed:Set<number>}){
 const{progress,t}=useProgress();
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.il-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 return <div className="onboarding il-done"><Mascot/><PageTitle title={t(copy.lessonDone)} subtitle={t(copy.goal)}/><div className="result-xp">{t(copy.earned)} <bdi dir="ltr">+{earned} XP</bdi></div>
  <section className="il-summary" aria-labelledby="il-summary-title"><h2 id="il-summary-title">{t(lessonCopy.summary)}</h2><ul>{indices.map(i=>{const l=getLetter(i);const level=levelOf(progress.skills?.[`letter:${l.glyph}`]);
   return <li key={i}><span lang="ur" className="urdu">{l.glyph}</span><span><strong>{l.name}</strong><small>{t(missed.has(i)?lessonCopy.practised:lessonCopy.firstTry)}</small></span><span className={`il-level l${level}`}>{t(lessonCopy.levels[level]!)}</span></li>;})}</ul></section>
  <Button asChild variant="learn" size="lg"><Link to="/day/$n" params={{n:String(planDayOfLesson(day))}}>{t(planCopy.backToDay)}<ArrowRight/></Link></Button></div>;
}
