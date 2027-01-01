// Letters journey (preview): one set of curriculum letters and words carried through recognition,
// joining and building, writing practice and recall. Each stage is the existing lesson component.
// It runs on a throwaway copy of progress: no XP, no lesson completion and no saved skill records.
// Joining explanations and handwriting paths are unverified and labelled provisional.
import {Link} from '@tanstack/react-router';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {toast} from 'sonner';
import {Brain,Check,Link2,PenLine,Sparkles} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {LetterLesson,lessonCopy} from '@/components/alif/letter-lesson';
import {JoiningLesson} from '@/components/alif/joining-lesson';
import {WritingLesson} from '@/components/alif/writing-lesson';
import {JourneyContext,completeStage,freshJourney,moveTo,parseJourney,type JourneyAttempt,type JourneyState} from '@/lib/journey-context';
import {ProgressContext,useProgress} from '@/lib/progress';
import {getLetter,lessons,letters,text} from '@/lib/learning';
import type {Skill} from '@/lib/mastery';
import {buildWordOf} from '@/lib/joining';

const T={
 path:text('Your letters journey','आपकी अक्षर यात्रा','رحلة حروفك','তোমার অক্ষর-যাত্রা','Tu recorrido de letras','آپ کا حروف کا سفر'),
 meet:text('Meet','मिलें','تعرّف','চেনো','Conoce','ملیں'),join:text('Join','जोड़ें','صِل','জোড়ো','Une','جوڑیں'),write:text('Write','लिखें','اكتب','লেখো','Escribe','لکھیں'),recall:text('Remember','याद करें','تذكّر','মনে করো','Recuerda','یاد کریں'),
 meetSub:text('Letters and sounds','अक्षर और आवाज़ें','الحروف والأصوات','অক্ষর ও ধ্বনি','Letras y sonidos','حروف اور آوازیں'),
 joinSub:text('Shapes and words','आकार और शब्द','الأشكال والكلمات','আকার ও শব্দ','Formas y palabras','شکلیں اور الفاظ'),
 writeSub:text('Practice, not graded','अभ्यास, अंक नहीं','تدريب بلا تقييم','অনুশীলন, নম্বর নয়','Práctica, sin nota','مشق، نمبر نہیں'),
 recallSub:text('From the meaning','अर्थ से','من المعنى','অর্থ থেকে','Desde el significado','معنی سے'),
 toRecall:text('Continue: remember the words','आगे: शब्द याद करें','تابع: تذكّر الكلمات','এগোও: শব্দ মনে করো','Seguir: recordar las palabras','آگے: الفاظ یاد کریں'),
 provisional:text('Provisional: the joining explanations are awaiting a teacher’s review.','अस्थायी: जोड़ने की व्याख्याएँ शिक्षक की जाँच के इंतज़ार में हैं।','مؤقت: شروح الوصل بانتظار مراجعة معلّم.','অস্থায়ী: জোড়ার ব্যাখ্যা শিক্ষকের যাচাইয়ের অপেক্ষায়।','Provisional: las explicaciones de unión esperan la revisión de un docente.','عارضی: جوڑنے کی وضاحتیں استاد کی جانچ کی منتظر ہیں۔'),
 doneTitle:text('Journey complete','यात्रा पूरी','اكتملت الرحلة','যাত্রা শেষ','Recorrido completado','سفر مکمل'),
 doneSub:text('Practice only: no XP, and your course progress is unchanged.','केवल अभ्यास: कोई XP नहीं, और आपकी कोर्स प्रगति वैसी ही है।','تدريب فقط: لا نقاط XP، وتقدّمك في الدورة لم يتغيّر.','শুধু অনুশীলন: কোনো XP নেই, তোমার কোর্সের অগ্রগতি একই আছে।','Solo práctica: sin XP y tu progreso del curso no cambia.','صرف مشق: کوئی XP نہیں، اور آپ کی کورس کی پیش رفت وہی ہے۔'),
 lettersRow:text('Letters recognised','पहचाने गए अक्षर','حروف تعرّفت عليها','চেনা অক্ষর','Letras reconocidas','پہچانے گئے حروف'),
 builtRow:text('Words built with the word shown','शब्द देखकर बनाए','كلمات بُنيت والكلمة ظاهرة','শব্দ দেখে বানানো','Palabras formadas viendo la palabra','لفظ دیکھ کر بنائے گئے الفاظ'),
 recallRow:text('Words recalled from the meaning','अर्थ से याद किए शब्द','كلمات تذكّرتها من المعنى','অর্থ থেকে মনে করা শব্দ','Palabras recordadas desde el significado','معنی سے یاد کیے گئے الفاظ'),
 writeRow:text('Writing practice','लिखने का अभ्यास','تدريب الكتابة','লেখার অনুশীলন','Práctica de escritura','لکھنے کی مشق'),
 lookRow:text('Shapes read','पढ़े गए आकार','أشكال قرأتها','পড়া আকার','Formas leídas','پڑھی گئی شکلیں'),
 alone:text('on your own','खुद से','بمفردك','নিজে নিজে','sin ayuda','خود سے'),helped:text('with help','मदद से','بمساعدة','সাহায্যে','con ayuda','مدد سے'),
 traced:text('traced','ट्रेस किया','تتبّعت','ট্রেস করেছ','trazado','ٹریس کیا'),wrote:text('written and self-checked','लिखा और खुद जाँचा','كتبت وراجعت بنفسك','লিখে নিজে মিলিয়েছ','escrito y autorrevisado','لکھا اور خود جانچا'),
 writeNote:text('Tracing and copying are practice: they do not show handwriting mastery. The stroke paths are provisional demonstrations awaiting a teacher’s review.','ट्रेस करना और नकल करना अभ्यास है: इससे लिखावट में महारत नहीं दिखती। लिखने की रेखाएँ अस्थायी प्रदर्शन हैं, शिक्षक की जाँच बाकी है।','التتبّع والنسخ تدريب: لا يدلّان على إتقان الخط. مسارات الكتابة عروض مؤقتة بانتظار مراجعة معلّم.','ট্রেস ও নকল করা অনুশীলন: এতে হাতের লেখায় দক্ষতা বোঝায় না। লেখার রেখাগুলো অস্থায়ী প্রদর্শনী, শিক্ষকের যাচাই বাকি।','Trazar y copiar es práctica: no demuestra dominio de la escritura. Los trazos son demostraciones provisionales pendientes de revisión docente.','ٹریس کرنا اور نقل کرنا مشق ہے: اس سے لکھائی میں مہارت ظاہر نہیں ہوتی۔ لکھنے کے راستے عارضی نمونے ہیں جو استاد کی جانچ کے منتظر ہیں۔'),
 rightFirst:text('right first time','पहली बार में सही','صحيح من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست'),
 nothing:text('Nothing tried yet. Each stage counts only what you actually do.','अभी कुछ नहीं किया। हर चरण में सिर्फ़ वही गिना जाता है जो आप सच में करते हैं।','لم تجرّب شيئًا بعد. كل مرحلة تحسب ما تفعله فعلًا فقط.','এখনো কিছু করোনি। প্রতিটি ধাপে শুধু যা সত্যিই করো তা-ই গোনা হয়।','Aún no has probado nada. Cada etapa cuenta solo lo que haces de verdad.','ابھی کچھ نہیں کیا۔ ہر مرحلے میں صرف وہی گنا جاتا ہے جو آپ واقعی کرتے ہیں۔'),
 stageDone:text('{s}: completed','{s}: पूरा','{s}: اكتملت','{s}: শেষ','{s}: completado','{s}: مکمل'),
 again:text('Start again','फिर से शुरू','ابدأ من جديد','আবার শুরু','Empezar de nuevo','دوبارہ شروع'),back:text('Back to practice','अभ्यास पर लौटें','العودة إلى التدريب','অনুশীলনে ফিরুন','Volver a practicar','مشق پر واپس'),
};

// Lesson 1 of the curriculum, and each letter's own curriculum word: ا انار, ب بکری, پ پانی.
const indices=lessons[0]!;const journeyLetters=indices.map(i=>getLetter(i).glyph);
const words=indices.map(i=>buildWordOf(letters[i]!.word));
const stages=[{title:T.meet,sub:T.meetSub,Icon:Sparkles},{title:T.join,sub:T.joinSub,Icon:Link2},{title:T.write,sub:T.writeSub,Icon:PenLine},{title:T.recall,sub:T.recallSub,Icon:Brain}];
const DONE=stages.length;const stageKey='alif-journey-v3';const WRITE=2;

export function LearningJourney(){
 const{t}=useProgress();const[s,setS]=useState<JourneyState>(freshJourney);const moved=useRef(false);const[said,setSaid]=useState('');
 // Read after hydration so a reload resumes the same stage without a server/client mismatch.
 useEffect(()=>{let v=null;try{v=parseJourney(sessionStorage.getItem(stageKey),DONE);}catch{/* optional */}if(v)setS(v);},[]);
 const save=(f:(x:JourneyState)=>JourneyState)=>setS(x=>{const n=f(x);try{sessionStorage.setItem(stageKey,JSON.stringify(n));}catch{/* optional */}return n;});
 const show=(f:(x:JourneyState)=>JourneyState)=>{save(f);toast.dismiss();window.scrollTo({top:0,behavior:'smooth'});};
 const go=(stage:number)=>show(x=>moveTo(x,stage));
 // A stage's own completion event; writing is open-ended, so its Continue counts only after something was tried.
 const counts=(x:JourneyState)=>x.stage!==WRITE||x.log.some(a=>a.kind==='trace'||a.kind==='write'||a.kind==='look');
 // Focus moves to the next stage's prompt, so the completion itself is announced politely.
 const complete=()=>{if(counts(s)&&stages[s.stage])setSaid(t(T.stageDone).replace('{s}',t(stages[s.stage]!.title)));show(x=>completeStage(x,x.stage,counts(x)));};
 // A new stage starts at its first prompt, for keyboard and screen-reader users.
 useEffect(()=>{if(!moved.current){moved.current=true;return;}document.querySelector<HTMLElement>('.jr-stage .il-prompt, .jr-stage h1')?.focus();},[s.stage]);
 const journey={letters:journeyLetters,words,next:{label:t(T.toRecall),go:complete},log:(a:JourneyAttempt)=>save(x=>({...x,log:[...x.log,a]}))};
 return <div className="jr">
  <nav className="jr-path" aria-label={t(T.path)}><ol>{stages.map((st,i)=>{const state=i===s.stage?'now':s.done.includes(i)?'done':'next';
   return <li key={i} className={state}><button type="button" onClick={()=>go(i)} aria-current={i===s.stage?'step':undefined}>
    <span className="jr-node">{state==='done'?<Check size={18} aria-hidden="true"/>:<st.Icon size={18} aria-hidden="true"/>}</span>
    <span className="jr-label"><strong>{t(st.title)}</strong><small>{t(st.sub)}</small>{state==='done'&&<span className="sr-only">{t(T.stageDone).replace('{s}','')}</span>}</span></button></li>;})}</ol>
   {(s.stage===1||s.stage===3)&&<p className="jr-preview" role="note">{t(T.provisional)}</p>}</nav>
  <p className="sr-only" role="status" aria-live="polite">{said}</p>
  <div className="jr-stage" key={s.stage}>
   <Sandbox><JourneyContext.Provider value={journey}>
    {s.stage===0?<LetterLesson day={1} indices={indices}/>:s.stage===1?<JoiningLesson phase="guided"/>:s.stage===2?<WritingLesson/>:s.stage===3?<JoiningLesson phase="recall"/>
    :<JourneyDone log={s.log} onAgain={()=>{save(()=>freshJourney);toast.dismiss();}}/>}
   </JourneyContext.Provider></Sandbox>
  </div>
 </div>;
}

// The lessons write skill records through setProgress; here those writes stay in memory and never reach saved progress.
export function Sandbox({children}:{children:ReactNode}){
 const outer=useProgress();const[skills,setSkills]=useState<Record<string,Skill>>({});
 const progress={...outer.progress,skills};
 return <ProgressContext.Provider value={{...outer,progress,reward:()=>{/* no XP in the preview */},
  setProgress:a=>setSkills(prev=>(typeof a==='function'?a({...outer.progress,skills:prev}):a).skills??{})}}>{children}</ProgressContext.Provider>;
}

function JourneyDone({log,onAgain}:{log:JourneyAttempt[];onAgain:()=>void}){
 const{t}=useProgress();
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.jr-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 const of=(k:JourneyAttempt['kind'])=>log.filter(a=>a.kind===k);
 // Per item: on your own only if every try at it was clean.
 const items=(k:JourneyAttempt['kind'])=>{const m=new Map<string,boolean>();for(const a of of(k))m.set(a.glyph,(m.get(a.glyph)??true)&&a.clean);return [...m];};
 const row=(icon:ReactNode,title:string,body:ReactNode,key:string)=><li key={key}><span className="jr-row-icon">{icon}</span><span><strong>{title}</strong><small>{body}</small></span></li>;
 const list=(k:JourneyAttempt['kind'],good:string)=>items(k).map(([g,c])=><span key={g}><bdi lang="ur" className="urdu">{g}</bdi> {c?good:t(T.helped)}</span>).reduce<ReactNode[]>((acc,x,i)=>i?[...acc,' · ',x]:[x],[]);
 const traces=of('trace').length,writes=of('write').length,looks=of('look');
 const rows=[
  of('letter').length&&row(<Sparkles size={20} aria-hidden="true"/>,t(T.lettersRow),list('letter',t(lessonCopy.firstTry)),'l'),
  of('guided').length&&row(<Link2 size={20} aria-hidden="true"/>,t(T.builtRow),list('guided',t(T.rightFirst)),'g'),
  of('recall').length&&row(<Brain size={20} aria-hidden="true"/>,t(T.recallRow),list('recall',t(T.alone)),'r'),
  looks.length&&row(<Sparkles size={20} aria-hidden="true"/>,t(T.lookRow),`${looks.filter(a=>a.clean).length}/${looks.length} ${t(T.rightFirst)}`,'k'),
  traces+writes&&row(<PenLine size={20} aria-hidden="true"/>,t(T.writeRow),<>{[traces&&`${t(T.traced)} ×${traces}`,writes&&`${t(T.wrote)} ×${writes}`].filter(Boolean).join(' · ')}<br/>{t(T.writeNote)}</>,'w'),
 ].filter(Boolean);
 return <div className="onboarding il-done jr-done"><Mascot/><PageTitle title={t(T.doneTitle)} subtitle={t(T.doneSub)}/>
  <section className="il-summary">{rows.length?<ul>{rows}</ul>:<p className="jl-sub">{t(T.nothing)}</p>}</section>
  <div className="hw-actions"><Button variant="outline" size="lg" onClick={onAgain}>{t(T.again)}</Button><Button asChild variant="learn" size="lg"><Link to="/practice">{t(T.back)}</Link></Button></div>
 </div>;
}
