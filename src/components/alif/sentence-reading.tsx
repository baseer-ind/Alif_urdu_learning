// Sentence reading and comprehension (prototype). One course-book story, line by line:
// read with word-by-word help, show understanding by choosing the line's meaning, review the lines
// that needed help the other way round, then put the story in order.
// Only the story's own curriculum lines are used. Nothing is saved to progress and no XP is given.
import {Link} from '@tanstack/react-router';
import {useEffect,useMemo,useRef,useState} from 'react';
import {toast} from 'sonner';
import {ArrowLeft,Eye,Pause,Play} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {ListenButton} from '@/components/alif/listen-button';
import {ActionBar,Guide,autoKey,lessonCopy,readAuto,useAutoAdvance} from '@/components/alif/letter-lesson';
import {StoryArt} from '@/lib/story-art';
import {useProgress,useSpeech} from '@/lib/progress';
import {copy,text} from '@/lib/learning';
import {stories} from '@/lib/stories';
import {choicesFor,planReading,romanWords,wordsOf,type ReadResult,type ReadTask} from '@/lib/reading';

const T={
 back:text('Back to practice','अभ्यास पर लौटें','العودة إلى التدريب','অনুশীলনে ফিরুন','Volver a practicar','مشق پر واپس'),
 readPrompt:text('Read the line. Tap any word to hear it and see how it is said.','पंक्ति पढ़ें। किसी शब्द पर टैप करें, उसे सुनें और उसका उच्चारण देखें।','اقرأ السطر. اضغط أي كلمة لتسمعها وترى كيف تُنطق.','লাইনটি পড়ো। যেকোনো শব্দে চাপ দিয়ে শোনো আর উচ্চারণ দেখো।','Lee la línea. Toca una palabra para oírla y ver cómo se dice.','سطر پڑھیں۔ کسی لفظ پر ٹیپ کر کے اسے سنیں اور اس کا تلفظ دیکھیں۔'),
 meaningQ:text('What does this line mean?','इस पंक्ति का क्या अर्थ है?','ما معنى هذا السطر؟','এই লাইনের মানে কী?','¿Qué significa esta línea?','اس سطر کا کیا مطلب ہے؟'),
 sayIt:text('Show how it is said','उच्चारण दिखाएँ','أظهر النطق','উচ্চারণ দেখাও','Mostrar cómo se dice','تلفظ دکھائیں'),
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
 lines:text('Lines understood','समझी गई पंक्तियाँ','أسطر فهمتها','বোঝা লাইন','Líneas entendidas','سمجھی گئی سطریں'),
 own:text('on your own','खुद से','بمفردك','নিজে নিজে','sin ayuda','خود سے'),helped:text('with help','मदद से','بمساعدة','সাহায্যে','con ayuda','مدد سے'),
 review:text('Checked again later','बाद में फिर जाँचा','تحقّقت منه لاحقًا','পরে আবার যাচাই','Revisado más tarde','بعد میں دوبارہ جانچا'),
 rightFirst:text('right first time','पहली बार में सही','صحيح من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست'),
 orderRow:text('Story order','कहानी का क्रम','ترتيب القصة','গল্পের ক্রম','Orden del cuento','کہانی کی ترتیب'),
 readAgain:text('Read again','फिर से पढ़ें','اقرأ من جديد','আবার পড়ো','Leer otra vez','دوبارہ پڑھیں'),
};

// shortcut: one course-book story, chosen because every line's transliteration lines up word by word; widen after educator review.
const story=stories.find(s=>s.id==='grapes-are-sour')!;const lines=story.sentences;const arts=story.book!.map(p=>p.art);
const delayFor=(child:boolean)=>child?1800:1200;

export function SentenceReading(){
 const{progress,t}=useProgress();const child=progress.learner!=='adult';
 const[results,setResults]=useState<ReadResult[]>([]);const[auto,setAuto]=useState(true);const stepRef=useRef<HTMLDivElement>(null);
 useEffect(()=>setAuto(readAuto()),[]);// read after hydration
 const task=planReading(lines.length,results);
 useEffect(()=>{if(results.length)stepRef.current?.querySelector<HTMLElement>('.il-prompt')?.focus();toast.dismiss();},[results.length]);
 const toggleAuto=()=>setAuto(v=>{try{localStorage.setItem(autoKey,v?'0':'1');}catch{/* storage optional */}return !v;});
 const total=lines.length+new Set(results.filter(r=>r.kind==='read'&&!r.clean).map(r=>r.line)).size+1;
 if(!task)return <ReadingDone results={results} onAgain={()=>setResults([])}/>;
 const done=(clean:boolean)=>setResults(r=>[...r,{kind:task.kind,line:task.line,clean}]);
 return <div className={`lesson-container il sr ${child?'il-child':'il-adult'}`}>
  <div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(T.back)}><Link to="/practice"><ArrowLeft/></Link></Button>
   <div className="progress-track" role="progressbar" aria-label={t(lessonCopy.progress)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={results.length}><span className="lesson-progress" style={{width:`${Math.round(results.length/total*100)}%`}}/></div>
   <button type="button" className="auto-toggle" aria-pressed={auto} onClick={toggleAuto} aria-label={t(lessonCopy.auto)} title={t(lessonCopy.auto)}>{auto?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}<span>{t(lessonCopy.auto)}</span></button></div>
  <p className="sr-story"><span lang="ur" className="urdu">{story.titleUrdu}</span> · {t(story.title)}</p>
  <div ref={stepRef} key={`${task.kind}${task.line}`} className="il-step">
   {task.kind==='read'?<Read child={child} auto={auto} line={task.line} onDone={done}/>
   :task.kind==='find'?<Find child={child} auto={auto} line={task.line} onDone={done}/>
   :<Order child={child} auto={auto} onDone={done}/>}
  </div>
 </div>;
}

// A line, word by word: tapping a word says it and shows its own transliteration.
function Line({line,showRoman,showMeaning,onHelp}:{line:number;showRoman:boolean;showMeaning:boolean;onHelp:()=>void}){
 const{t}=useProgress();const{speak}=useSpeech();const s=lines[line]!;const words=wordsOf(s.urdu);const roman=romanWords(s);const[active,setActive]=useState<number|null>(null);
 return <div className="sr-card">
  <StoryArt art={arts[line]!} className="sr-art"/>
  <p className="sr-line" dir="rtl" lang="ur">{words.map((w,i)=><button key={i} type="button" lang="ur" className={`sr-word urdu ${active===i?'on':''}`} aria-pressed={active===i} onClick={()=>{setActive(i);speak(w);onHelp();}}>{w}</button>)}</p>
  <p className="sr-word-roman" dir="ltr" aria-live="polite">{active!==null&&roman?<><bdi lang="ur" className="urdu">{words[active]}</bdi> · {roman[active]}</>:'\u00a0'}</p>
  {showRoman&&<p className="sentence-roman" dir="ltr">{s.roman}</p>}
  {showMeaning&&<p className="sentence-meaning">{t(s.meaning)}</p>}
 </div>;
}

function Read({child,auto,line,onDone}:{child:boolean;auto:boolean;line:number;onDone:(clean:boolean)=>void}){
 const{t}=useProgress();const[help,setHelp]=useState(false);const[roman,setRoman]=useState(false);const[wrong,setWrong]=useState<number[]>([]);const[right,setRight]=useState(false);
 const choices=useMemo(()=>choicesFor(lines.length,line),[line]);const clean=right&&!help&&!wrong.length;
 const counting=useAutoAdvance(auto&&clean,()=>onDone(true),delayFor(child));const last=wrong.at(-1);
 return <>
  <Guide child={child}>{t(T.readPrompt)}</Guide>
  <Line line={line} showRoman={roman||right} showMeaning={right} onHelp={()=>setHelp(true)}/>
  <div className="sr-help" onClickCapture={()=>setHelp(true)}>{!roman&&!right&&<Button variant="ghost" onClick={()=>setRoman(true)}><Eye/>{t(T.sayIt)}</Button>}<ListenButton text={lines[line]!.urdu} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton></div>
  <p className="sr-q">{t(T.meaningQ)}</p>
  <div className="sr-options">{choices.map(k=><button key={k} type="button" disabled={right||wrong.includes(k)} className={`sr-option ${right&&k===line?'right':wrong.includes(k)?'wrong':''}`} onClick={()=>k===line?setRight(true):setWrong(w=>[...w,k])}>{t(lines[k]!.meaning)}</button>)}</div>
  {right?<FeedbackPanel good>{t(T.rightMeaning)}</FeedbackPanel>
  :last!==undefined?<FeedbackPanel good={false}>{t(T.wrongMeaning)} <bdi lang="ur" className="urdu sr-quote">{lines[last]!.urdu}</bdi></FeedbackPanel>:null}
  <ActionBar ready={right} counting={counting} delay={delayFor(child)} onNext={()=>onDone(clean)}/>
 </>;
}

// Review the other way round: the meaning is given, the learner finds the Urdu line.
function Find({child,auto,line,onDone}:{child:boolean;auto:boolean;line:number;onDone:(clean:boolean)=>void}){
 const{t}=useProgress();const[wrong,setWrong]=useState<number[]>([]);const[right,setRight]=useState(false);
 const choices=useMemo(()=>choicesFor(lines.length,line),[line]);const clean=right&&!wrong.length;
 const counting=useAutoAdvance(auto&&clean,()=>onDone(true),delayFor(child));const last=wrong.at(-1);
 return <>
  <Guide child={child}><strong>{t(T.again)}</strong> {t(T.findQ)}</Guide>
  <p className="sr-given">“{t(lines[line]!.meaning)}”</p>
  <div className="sr-options">{choices.map(k=><button key={k} type="button" lang="ur" dir="rtl" disabled={right||wrong.includes(k)} className={`sr-option urdu ${right&&k===line?'right':wrong.includes(k)?'wrong':''}`} onClick={()=>k===line?setRight(true):setWrong(w=>[...w,k])}>{lines[k]!.urdu}</button>)}</div>
  {right?<FeedbackPanel good>{t(T.rightLine)}</FeedbackPanel>:last!==undefined?<FeedbackPanel good={false}>{t(T.wrongLine)} “{t(lines[last]!.meaning)}”</FeedbackPanel>:null}
  <ActionBar ready={right} counting={counting} delay={delayFor(child)} onNext={()=>onDone(clean)}/>
 </>;
}

// The whole story, shuffled: tap the lines in story order.
function Order({child,auto,onDone}:{child:boolean;auto:boolean;onDone:(clean:boolean)=>void}){
 const{t}=useProgress();const[placed,setPlaced]=useState<number[]>([]);const[miss,setMiss]=useState<number|null>(null);const mistakes=useRef(0);
 const shuffled=useMemo(()=>[...lines.keys()].sort((a,b)=>((a*2+3)%lines.length)-((b*2+3)%lines.length)),[]);
 const complete=placed.length===lines.length;const clean=complete&&mistakes.current===0;
 const counting=useAutoAdvance(auto&&clean,()=>onDone(true),delayFor(child));
 const pick=(k:number)=>{if(k===placed.length){setPlaced(p=>[...p,k]);setMiss(null);}else{mistakes.current++;setMiss(k);}};
 return <>
  <Guide child={child}>{t(T.orderQ)}</Guide>
  <ol className="sr-ordered">{placed.map(k=><li key={k}><StoryArt art={arts[k]!} className="sr-thumb"/><span lang="ur" dir="rtl" className="urdu">{lines[k]!.urdu}</span></li>)}</ol>
  {!complete&&<div className="sr-options">{shuffled.filter(k=>!placed.includes(k)).map(k=><button key={k} type="button" lang="ur" dir="rtl" className={`sr-option urdu ${miss===k?'il-shake':''}`} onClick={()=>pick(k)}>{lines[k]!.urdu}</button>)}</div>}
  {complete?<FeedbackPanel good>{t(T.ordered)}</FeedbackPanel>:miss!==null?<FeedbackPanel good={false}>{t(T.notNext)}</FeedbackPanel>:null}
  <ActionBar ready={complete} counting={counting} delay={delayFor(child)} onNext={()=>onDone(clean)}/>
 </>;
}

function ReadingDone({results,onAgain}:{results:ReadResult[];onAgain:()=>void}){
 const{t}=useProgress();
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.il-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 const of=(k:ReadTask['kind'])=>results.filter(r=>r.kind===k);const order=of('order')[0];
 return <div className="onboarding il-done"><Mascot/><PageTitle title={t(T.doneTitle)} subtitle={t(T.preview)}/>
  <section className="il-summary"><h2>{t(T.lines)}</h2><ul>{of('read').map(r=>{const review=of('find').find(f=>f.line===r.line);
   return <li key={r.line}><StoryArt art={arts[r.line]!} className="sr-thumb"/><span><strong lang="ur" dir="rtl" className="urdu sr-sum-line">{lines[r.line]!.urdu}</strong><small>{t(r.clean?T.own:T.helped)}{review?` · ${t(T.review)}: ${t(review.clean?T.rightFirst:T.helped)}`:''}</small></span></li>;})}</ul>
   {order&&<><h2>{t(T.orderRow)}</h2><p className="jl-sub">{t(order.clean?T.rightFirst:T.helped)}</p></>}</section>
  <div className="hw-actions"><Button variant="outline" size="lg" onClick={onAgain}>{t(T.readAgain)}</Button><Button asChild variant="learn" size="lg"><Link to="/practice">{t(T.back)}</Link></Button></div>
 </div>;
}
