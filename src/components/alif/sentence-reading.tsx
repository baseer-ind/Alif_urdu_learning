// Sentence reading and comprehension (prototype). One course-book story, line by line:
// read with word-by-word help, show understanding by choosing the line's meaning, review the lines
// that needed help the other way round, then put the story in order.
// Only the story's own curriculum lines are used. Nothing is saved to progress and no XP is given.
import {spokenWords} from '@/lib/urdu-tts-content';
import {inContext} from '@/lib/pronunciation';
import {Link} from '@tanstack/react-router';
import {createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {toast} from 'sonner';
import {ArrowLeft,Eye,Pause,Play} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {ListenButton} from '@/components/alif/listen-button';
import {ActionBar,Guide,autoKey,lessonCopy,readAuto,useAutoAdvance} from '@/components/alif/letter-lesson';
import {StoryArt} from '@/lib/story-art';
import {useProgress,useSpeech} from '@/lib/progress';
import {copy,text,localDate,personaOf,type Text} from '@/lib/learning';
import {stories,storyParts} from '@/lib/stories';
import {recordAttempt} from '@/lib/mastery';
import {choicesFor,chunksOf,independent,meaningFor,needsReview,orderFor,planReading,romanWords,wordsOf,type ReadResult,type ReadTask} from '@/lib/reading';

const T={
 back:text('Back to practice','अभ्यास पर लौटें','العودة إلى التدريب','অনুশীলনে ফিরুন','Volver a practicar','مشق پر واپس'),
 readPrompt:text('Read the line. Tap any word to hear it.','पंक्ति पढ़ें। किसी शब्द को सुनने के लिए उस पर टैप करें।','اقرأ السطر. اضغط أي كلمة لتسمعها.','লাইনটি পড়ো। যেকোনো শব্দ শুনতে তাতে চাপ দাও।','Lee la línea. Toca una palabra para oírla.','سطر پڑھیں۔ کسی لفظ کو سننے کے لیے اس پر ٹیپ کریں۔'),
 meaningQ:text('What does this line mean?','इस पंक्ति का क्या अर्थ है?','ما معنى هذا السطر؟','এই লাইনের মানে কী?','¿Qué significa esta línea?','اس سطر کا کیا مطلب ہے؟'),
 rightMeaning:text('Yes, that is what the line means.','हाँ, पंक्ति का यही अर्थ है।','نعم، هذا معنى السطر.','হ্যাঁ, লাইনটির মানে এটাই।','Sí, eso significa la línea.','جی ہاں، سطر کا یہی مطلب ہے۔'),
 wrongMeaning:text('Not this one. That meaning belongs to another line of the story:','यह नहीं। वह अर्थ कहानी की दूसरी पंक्ति का है:','ليس هذا. هذا المعنى لسطر آخر من القصة:','এটা নয়। ওই মানেটা গল্পের অন্য লাইনের:','Esta no. Ese significado es de otra línea del cuento:','یہ نہیں۔ یہ مطلب کہانی کی ایک اور سطر کا ہے:'),
 findQ:text('Which line says this?','कौन-सी पंक्ति यह कहती है?','أيّ سطر يقول هذا؟','কোন লাইনে এটা বলা হয়েছে?','¿Qué línea dice esto?','کون سی سطر یہ کہتی ہے؟'),
 again:text('Once more, the other way round.','एक बार फिर, उल्टी तरफ़ से।','مرة أخرى، بالعكس.','আরেকবার, উল্টো দিক থেকে।','Otra vez, al revés.','ایک بار پھر، الٹی طرف سے۔'),
 rightLine:text('Yes, that is the line.','हाँ, यही पंक्ति है।','نعم، هذا هو السطر.','হ্যাঁ, এই লাইনটাই।','Sí, es esa línea.','جی ہاں، یہی سطر ہے۔'),
 wrongLine:text('Not this one. That line means:','यह नहीं। उस पंक्ति का अर्थ है:','ليس هذا. معنى ذلك السطر:','এটা নয়। ওই লাইনের মানে:','Esta no. Esa línea significa:','یہ نہیں۔ اس سطر کا مطلب ہے:'),
 orderQ:text('Put the story in order: tap the line that comes first, then the next.','कहानी को क्रम में लगाएँ: पहले आने वाली पंक्ति पर टैप करें, फिर अगली पर।','رتّب القصة: اضغط السطر الأول ثم الذي يليه.','গল্পটা সাজাও: প্রথম লাইনে চাপ দাও, তারপর পরেরটায়।','Ordena el cuento: toca la primera línea y luego la siguiente.','کہانی ترتیب سے لگائیں: پہلے آنے والی سطر پر ٹیپ کریں، پھر اگلی پر۔'),
 notNext:text('Not next yet. Look at the last line you placed: what happens after it?','अभी अगली नहीं। आख़िरी रखी पंक्ति देखें: उसके बाद क्या होता है?','ليس التالي بعد. انظر إلى آخر سطر وضعته: ماذا يحدث بعده؟','এখনো পরেরটা নয়। শেষ রাখা লাইনটা দেখো: তারপর কী ঘটে?','Todavía no. Mira la última línea que pusiste: ¿qué pasa después?','ابھی اگلی نہیں۔ آخری رکھی سطر دیکھیں: اس کے بعد کیا ہوتا ہے؟'),
 ordered:text('The story is in order.','कहानी क्रम में है।','القصة مرتّبة.','গল্পটা সাজানো হয়েছে।','El cuento está en orden.','کہانی ترتیب میں ہے۔'),
 preview:text('Preview for review: no XP, and your course progress is unchanged.','समीक्षा के लिए पूर्वावलोकन: कोई XP नहीं, और आपकी कोर्स प्रगति वैसी ही है।','معاينة للمراجعة: لا نقاط XP، وتقدّمك في الدورة لم يتغيّر.','পর্যালোচনার প্রিভিউ: কোনো XP নেই, কোর্সের অগ্রগতি একই আছে।','Vista previa para revisión: sin XP y tu progreso del curso no cambia.','جائزے کے لیے پیش نظارہ: کوئی XP نہیں، اور آپ کی کورس کی پیش رفت وہی ہے۔'),
 doneTitle:text('Story read','कहानी पढ़ ली','قُرئت القصة','গল্প পড়া হলো','Cuento leído','کہانی پڑھ لی'),
 lines:text('Lines','पंक्तियाँ','الأسطر','লাইন','Líneas','سطریں'),
 meaningFirst:text('meaning right first time','अर्थ पहली बार में सही','المعنى صحيح من أول مرة','মানে প্রথমবারেই ঠিক','significado bien a la primera','مطلب پہلی بار میں درست'),
 meaningAfter:text('meaning right after {n} wrong','{n} गलत के बाद अर्थ सही','المعنى صحيح بعد {n} خطأ','{n}টি ভুলের পরে মানে ঠিক','significado bien tras {n} error(es)','{n} غلط کے بعد مطلب درست'),
 listened:text('listened to the Urdu','उर्दू सुनी','استمعت إلى الأردية','উর্দু শুনেছ','escuchó el urdu','اردو سنی'),
 romanised:text('Roman spelling shown','रोमन वर्तनी देखी','ظهرت الكتابة اللاتينية','রোমান বানান দেখেছ','se mostró la escritura latina','رومن ہجے دیکھے'),
 ownTag:text('No help','बिना मदद','دون مساعدة','সাহায্য ছাড়া','Sin ayuda','بغیر مدد'),
 review:text('Checked again later','बाद में फिर जाँचा','تحقّقت منه لاحقًا','পরে আবার যাচাই','Revisado más tarde','بعد میں دوبارہ جانچا'),
 rightFirst:text('right first time','पहली बार में सही','صحيح من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست'),
 rightAfter:text('right after {n} wrong','{n} गलत के बाद सही','صحيح بعد {n} خطأ','{n}টি ভুলের পরে ঠিক','bien tras {n} error(es)','{n} غلط کے بعد درست'),
 orderRow:text('Story order','कहानी का क्रम','ترتيب القصة','গল্পের ক্রম','Orden del cuento','کہانی کی ترتیب'),
 choiceNote:text('These are choice questions: they show you recognised each meaning, not that you can read the line on your own.','ये विकल्प वाले प्रश्न हैं: इनसे पता चलता है कि आपने अर्थ पहचाना, यह नहीं कि आप पंक्ति खुद पढ़ सकते हैं।','هذه أسئلة اختيار: تُظهر أنك تعرّفت على المعنى، لا أنك تستطيع قراءة السطر بنفسك.','এগুলো বেছে নেওয়ার প্রশ্ন: এতে বোঝা যায় তুমি মানে চিনেছ, নিজে লাইন পড়তে পারো কি না তা নয়।','Son preguntas de elección: muestran que reconociste el significado, no que puedas leer la línea solo.','یہ انتخاب والے سوال ہیں: ان سے پتا چلتا ہے کہ آپ نے مطلب پہچانا، یہ نہیں کہ آپ سطر خود پڑھ سکتے ہیں۔'),
 fallback:text('Meanings are shown in English: the course has no translation in your language for this story yet.','अर्थ अंग्रेज़ी में दिखाए गए हैं: इस कहानी का आपकी भाषा में अनुवाद कोर्स में अभी नहीं है।','المعاني معروضة بالإنجليزية: لا توجد في الدورة ترجمة بلغتك لهذه القصة بعد.','মানেগুলো ইংরেজিতে দেখানো হচ্ছে: এই গল্পের জন্য কোর্সে তোমার ভাষায় অনুবাদ এখনো নেই।','Los significados se muestran en inglés: el curso aún no tiene traducción en tu idioma para este cuento.','معانی انگریزی میں دکھائے گئے ہیں: کورس میں اس کہانی کا اردو ترجمہ ابھی نہیں ہے۔'),
 showRoman:text('Show Roman spelling','रोमन वर्तनी दिखाएँ','أظهر الكتابة اللاتينية','রোমান বানান দেখাও','Mostrar escritura latina','رومن ہجے دکھائیں'),
 readAgain:text('Read again','फिर से पढ़ें','اقرأ من جديد','আবার পড়ো','Leer otra vez','دوبارہ پڑھیں'),
};

// Any story of the course. Word-by-word transliteration shows only on lines checked by hand (romanWords); others show the whole line's.
// A long story is read in parts of up to 8 lines (storyParts), so reading and ordering stay one sitting and the whole story is covered.
type Reading={story:(typeof stories)[number];lines:(typeof stories)[number]['sentences'];arts:(string|undefined)[];from:number};
const readingOf=(id:string,part=0):Reading=>{const story=stories.find(s=>s.id===id)??stories.find(s=>s.id==='grapes-are-sour')!;const [a,b]=storyParts(story.sentences.length)[part]??[0,story.sentences.length];return {story,from:a,lines:story.sentences.slice(a,b),arts:story.sentences.slice(a,b).map((_,k)=>story.book?.[a+k]?.art)};};
const ReadingCtx=createContext<Reading>(readingOf('grapes-are-sour'));const useReading=()=>useContext(ReadingCtx);
const delayFor=(child:boolean)=>child?1800:1200;

export function SentenceReading({storyId='grapes-are-sour',part=0,exit,complete}:{storyId?:string;part?:number;exit?:((finished:boolean)=>void)|undefined;complete?:()=>void}={}){
 const reading=useMemo(()=>readingOf(storyId,part),[storyId,part]);
 return <ReadingCtx.Provider value={reading}><ReadingSteps exit={exit} complete={complete}/></ReadingCtx.Provider>;
}
function ReadingSteps({exit,complete}:{exit?:((finished:boolean)=>void)|undefined;complete?:(()=>void)|undefined}){
 const{story,lines,from}=useReading();const{setProgress}=useProgress();
 const{progress,t}=useProgress();const child=personaOf(progress.learner).child;
 const[results,setResults]=useState<ReadResult[]>([]);const[auto,setAuto]=useState(true);const stepRef=useRef<HTMLDivElement>(null);
 // A fresh seed per visit, set after hydration so server and browser render the same; each exercise attempt derives its own order from it.
 const[seed,setSeed]=useState<number|null>(null);const newSeed=()=>setSeed(crypto.getRandomValues(new Uint32Array(1))[0]!);
 useEffect(()=>{setAuto(readAuto());newSeed();},[]);
 const task=planReading(lines.length,results);
 useEffect(()=>{if(results.length)stepRef.current?.querySelector<HTMLElement>('.il-prompt')?.focus();toast.dismiss();},[results.length]);
 const toggleAuto=()=>setAuto(v=>{try{localStorage.setItem(autoKey,v?'0':'1');}catch{/* storage optional */}return !v;});
 const total=lines.length+new Set(results.filter(r=>r.kind==='read'&&needsReview(r)).map(r=>r.line)).size+1;
 if(!task)return <ReadingDone results={results} exit={exit} complete={complete} onAgain={()=>{setResults([]);newSeed();}}/>;
 // Each line's meaning check is evidence about that line: it joins the learner's records and comes back in revision.
 const done=(r:Omit<ReadResult,'kind'|'line'>)=>{setResults(x=>[...x,{kind:task.kind,line:task.line,...r}]);
  if(task.kind!=='order')setProgress(p=>({...p,skills:recordAttempt(p.skills,`line:${story.id}:${from+task.line}`,{kind:task.kind==='read'?'match':'find',wrong:r.wrong,hints:r.romanised?1:0},localDate())}));};
 const attempt=seed===null?null:(seed+results.length*7919)>>>0;
 return <div className={`lesson-container il sr ${child?'il-child':'il-adult'}`}>
  <div className="lesson-top">{exit?<Button variant="ghost" size="icon" aria-label={t(T.back)} onClick={()=>exit(false)}><ArrowLeft/></Button>:<Button asChild variant="ghost" size="icon" aria-label={t(T.back)}><Link to="/practice"><ArrowLeft/></Link></Button>}
   <div className="progress-track" role="progressbar" aria-label={t(lessonCopy.progress)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={results.length}><span className="lesson-progress" style={{width:`${Math.round(results.length/total*100)}%`}}/></div>
   <button type="button" className="auto-toggle" aria-pressed={auto} onClick={toggleAuto} aria-label={t(lessonCopy.auto)} title={t(lessonCopy.auto)}>{auto?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}<span>{t(lessonCopy.auto)}</span></button></div>
  <p className="sr-story"><span lang="ur" className="urdu">{story.titleUrdu}</span> · {t(story.title)}</p>
  {attempt!==null&&<div ref={stepRef} key={`${task.kind}${task.line}`} className="il-step">
   {task.kind==='read'?<Read child={child} auto={auto} line={task.line} seed={attempt} onDone={done}/>
   :task.kind==='find'?<Find child={child} auto={auto} line={task.line} seed={attempt} onDone={done}/>
   :<Order child={child} auto={auto} seed={attempt} onDone={done}/>}
  </div>}
 </div>;
}

// The meaning in the learner's language, or English marked as such (never English presented as another language).
function useMeaning(){const{language}=useProgress();return (m:Text)=>meaningFor(m,language);}
function Fallback({show}:{show:boolean}){const{t}=useProgress();return show?<p className="sr-fallback" role="note">{t(T.fallback)}</p>:null;}

// A line, chunked at its own commas and colons, word by word: tapping a word plays it. Each word's Roman
// spelling shows under it only once the learner chose to reveal Roman spelling, and only on reviewed lines.
function Line({line,showRoman,showMeaning,onListen}:{line:number;showRoman:boolean;showMeaning:boolean;onListen:()=>void}){
 const{story,lines,arts}=useReading();
 const{speak}=useSpeech();const meaning=useMeaning();const s=lines[line]!;const roman=romanWords(s,`${story.id}:${line}`);const[active,setActive]=useState<number|null>(null);
 let at=0;const parts=chunksOf(s.urdu).map(c=>{const ws=wordsOf(c).map(w=>({w,i:at++}));return ws;});const long=at>14;const m=meaning(s.meaning);
 return <div className="sr-card">
  {arts[line]&&<StoryArt art={arts[line]} className="sr-art"/>}
  <div className={`sr-line ${long?'long':''}`} dir="rtl" lang="ur">{parts.map((ws,k)=><p key={k} className="sr-chunk">{ws.map(({w,i})=><button key={i} type="button" lang="ur" className={`sr-word urdu ${active===i?'on':''}`} aria-pressed={active===i} onClick={()=>{setActive(i);speak(inContext(spokenWords(w)[0]??w,s.urdu));onListen();}}>
   <span>{w}</span>{showRoman&&roman&&<small dir="ltr" lang="ur-Latn">{roman[i]}</small>}</button>)}</p>)}</div>
  {showRoman&&!roman&&<p className="sentence-roman" dir="ltr" lang="ur-Latn">{s.roman}</p>}
  {showMeaning&&<p className="sentence-meaning" lang={m.lang}>{m.text}</p>}
 </div>;
}

// Answer buttons keep focus after a wrong pick (aria-disabled, not disabled), so keyboard users stay in place.
function Choice({off,state,onPick,children,...rest}:{off:boolean;state:string;onPick:()=>void;children:React.ReactNode}&React.ButtonHTMLAttributes<HTMLButtonElement>){
 return <button type="button" {...rest} aria-disabled={off||undefined} className={`sr-option ${rest.className??''} ${state}`} onClick={()=>{if(!off)onPick();}}>{children}</button>;
}

function Read({child,auto,line,seed,onDone}:{child:boolean;auto:boolean;line:number;seed:number;onDone:(r:Omit<ReadResult,'kind'|'line'>)=>void}){
 const{story,lines,arts}=useReading();
 const{t}=useProgress();const meaning=useMeaning();const[listened,setListened]=useState(false);const[romanised,setRomanised]=useState(false);const[wrong,setWrong]=useState<number[]>([]);const[right,setRight]=useState(false);
 const[choices]=useState(()=>choicesFor(lines.length,line,seed));const r={wrong:wrong.length,listened,romanised};const clean=right&&independent({kind:'read',line,...r});
 const counting=useAutoAdvance(auto&&clean,()=>onDone(r),delayFor(child));const last=wrong.at(-1);const fallback=meaning(lines[line]!.meaning).fallback;
 return <>
  <Guide child={child}>{t(T.readPrompt)}</Guide>
  <Line line={line} showRoman={romanised} showMeaning={right} onListen={()=>setListened(true)}/>
  <div className="sr-help">{!romanised&&<Button variant="ghost" onClick={()=>setRomanised(true)}><Eye/>{t(T.showRoman)}</Button>}
   <span onClickCapture={()=>setListened(true)}><ListenButton text={lines[line]!.urdu} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton></span></div>
  <p className="sr-q">{t(T.meaningQ)}</p><Fallback show={fallback}/>
  <div className="sr-options">{choices.map(k=>{const m=meaning(lines[k]!.meaning);return <Choice key={k} lang={m.lang} off={right||wrong.includes(k)} state={right&&k===line?'right':wrong.includes(k)?'wrong':''} onPick={()=>k===line?setRight(true):setWrong(w=>[...w,k])}>{m.text}</Choice>;})}</div>
  {right?<FeedbackPanel good>{t(T.rightMeaning)}</FeedbackPanel>
  :last!==undefined?<FeedbackPanel good={false}>{t(T.wrongMeaning)} <bdi lang="ur" className="urdu sr-quote">{lines[last]!.urdu}</bdi></FeedbackPanel>:null}
  <ActionBar ready={right} counting={counting} delay={delayFor(child)} onNext={()=>onDone(r)}/>
 </>;
}

// Review the other way round: the meaning is given, the learner finds the Urdu line.
function Find({child,auto,line,seed,onDone}:{child:boolean;auto:boolean;line:number;seed:number;onDone:(r:Omit<ReadResult,'kind'|'line'>)=>void}){
 const{story,lines,arts}=useReading();
 const{t}=useProgress();const meaning=useMeaning();const[wrong,setWrong]=useState<number[]>([]);const[right,setRight]=useState(false);
 const[choices]=useState(()=>choicesFor(lines.length,line,seed));const r={wrong:wrong.length,listened:false,romanised:false};const clean=right&&!wrong.length;
 const counting=useAutoAdvance(auto&&clean,()=>onDone(r),delayFor(child));const last=wrong.at(-1);const given=meaning(lines[line]!.meaning);
 return <>
  <Guide child={child}><strong>{t(T.again)}</strong> {t(T.findQ)}</Guide>
  <Fallback show={given.fallback}/><p className="sr-given" lang={given.lang}>“{given.text}”</p>
  <div className="sr-options">{choices.map(k=><Choice key={k} lang="ur" dir="rtl" className="urdu" off={right||wrong.includes(k)} state={right&&k===line?'right':wrong.includes(k)?'wrong':''} onPick={()=>k===line?setRight(true):setWrong(w=>[...w,k])}>{lines[k]!.urdu}</Choice>)}</div>
  {right?<FeedbackPanel good>{t(T.rightLine)}</FeedbackPanel>:last!==undefined?<FeedbackPanel good={false}>{t(T.wrongLine)} <span lang={meaning(lines[last]!.meaning).lang}>“{meaning(lines[last]!.meaning).text}”</span></FeedbackPanel>:null}
  <ActionBar ready={right} counting={counting} delay={delayFor(child)} onNext={()=>onDone(r)}/>
 </>;
}

// The whole story, shuffled for this attempt: tap the lines in story order.
function Order({child,auto,seed,onDone}:{child:boolean;auto:boolean;seed:number;onDone:(r:Omit<ReadResult,'kind'|'line'>)=>void}){
 const{story,lines,arts}=useReading();
 const{t}=useProgress();const[placed,setPlaced]=useState<number[]>([]);const[miss,setMiss]=useState<number|null>(null);const[wrong,setWrong]=useState(0);
 const[shuffledLines]=useState(()=>orderFor(lines.length,seed));
 const complete=placed.length===lines.length;const r={wrong,listened:false,romanised:false};
 const counting=useAutoAdvance(auto&&complete&&wrong===0,()=>onDone(r),delayFor(child));
 const pick=(k:number)=>{if(k===placed.length){setPlaced(p=>[...p,k]);setMiss(null);}else{setWrong(w=>w+1);setMiss(k);}};
 return <>
  <Guide child={child}>{t(T.orderQ)}</Guide>
  <ol className="sr-ordered">{placed.map(k=><li key={k}>{arts[k]&&<StoryArt art={arts[k]} className="sr-thumb"/>}<span lang="ur" dir="rtl" className="urdu">{lines[k]!.urdu}</span></li>)}</ol>
  {!complete&&<div className="sr-options">{shuffledLines.filter(k=>!placed.includes(k)).map(k=><Choice key={k} lang="ur" dir="rtl" className={`urdu ${miss===k?'il-shake':''}`} off={false} state="" onPick={()=>pick(k)}>{lines[k]!.urdu}</Choice>)}</div>}
  {complete?<FeedbackPanel good>{t(T.ordered)}</FeedbackPanel>:miss!==null?<FeedbackPanel good={false}>{t(T.notNext)}</FeedbackPanel>:null}
  <ActionBar ready={complete} counting={counting} delay={delayFor(child)} onNext={()=>onDone(r)}/>
 </>;
}

function ReadingDone({results,onAgain,exit,complete}:{results:ReadResult[];onAgain:()=>void;exit?:((finished:boolean)=>void)|undefined;complete?:(()=>void)|undefined}){
 useEffect(()=>{complete?.();},[]);// eslint-disable-line react-hooks/exhaustive-deps
 const{story,lines,arts}=useReading();
 const{t}=useProgress();
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.il-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 const of=(k:ReadTask['kind'])=>results.filter(r=>r.kind===k);const order=of('order')[0];
 const n=(s:Text,w:number)=>t(s).replace('{n}',String(w));
 return <div className="onboarding il-done"><Mascot/><PageTitle title={t(T.doneTitle)} subtitle={t(T.preview)}/>
  <section className="il-summary"><h2>{t(T.lines)}</h2><ul>{of('read').map(r=>{const review=of('find').find(f=>f.line===r.line);
   const parts=[r.wrong?n(T.meaningAfter,r.wrong):t(T.meaningFirst),r.listened&&t(T.listened),r.romanised&&t(T.romanised),review&&`${t(T.review)}: ${review.wrong?n(T.rightAfter,review.wrong):t(T.rightFirst)}`].filter(Boolean);
   return <li key={r.line}>{(a=>a&&<StoryArt art={a} className="sr-thumb"/>)(arts[r.line])}<span><strong lang="ur" dir="rtl" className="urdu sr-sum-line">{lines[r.line]!.urdu}</strong><small>{independent(r)&&<span className="sr-tag">{t(T.ownTag)}</span>}{parts.join(' · ')}</small></span></li>;})}</ul>
   {order&&<><h2>{t(T.orderRow)}</h2><p className="jl-sub">{order.wrong?n(T.rightAfter,order.wrong):t(T.rightFirst)}</p></>}
   <p className="jl-sub">{t(T.choiceNote)}</p></section>
  <div className="hw-actions"><Button variant="outline" size="lg" onClick={onAgain}>{t(T.readAgain)}</Button>{exit?<Button variant="learn" size="lg" onClick={()=>exit(true)}>{t(T.back)}</Button>:<Button asChild variant="learn" size="lg"><Link to="/practice">{t(T.back)}</Link></Button>}</div>
 </div>;
}
