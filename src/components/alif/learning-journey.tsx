// Integrated journey: the approved letter lesson, joining lesson and handwriting practice as one path.
// Each stage is the existing component; JourneyNext swaps its exit button for "Continue".
// Handwriting stays practice only: its demonstrations are unverified and nothing is graded.
import {Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {toast} from 'sonner';
import {Check,Link2,PenLine,Sparkles} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {LetterLesson,lessonCopy} from '@/components/alif/letter-lesson';
import {JoiningLesson} from '@/components/alif/joining-lesson';
import {WritingLesson} from '@/components/alif/writing-lesson';
import {JourneyNext} from '@/lib/journey-context';
import {useProgress} from '@/lib/progress';
import {getLetter,lessons,text} from '@/lib/learning';
import {levelOf} from '@/lib/mastery';
import {buildWords,wordLevelOf} from '@/lib/joining';

const T={
 path:text('Your letters journey','आपकी अक्षर यात्रा','رحلة حروفك','তোমার অক্ষর-যাত্রা','Tu recorrido de letras','آپ کا حروف کا سفر'),
 meet:text('Meet','मिलें','تعرّف','চেনো','Conoce','ملیں'),join:text('Join','जोड़ें','صِل','জোড়ো','Une','جوڑیں'),write:text('Write','लिखें','اكتب','লেখো','Escribe','لکھیں'),
 meetSub:text('Letters and sounds','अक्षर और आवाज़ें','الحروف والأصوات','অক্ষর ও ধ্বনি','Letras y sonidos','حروف اور آوازیں'),
 joinSub:text('Shapes and words','आकार और शब्द','الأشكال والكلمات','আকার ও শব্দ','Formas y palabras','شکلیں اور الفاظ'),
 writeSub:text('Practice, not graded','अभ्यास, अंक नहीं','تدريب بلا تقييم','অনুশীলন, নম্বর নয়','Práctica, sin nota','مشق، نمبر نہیں'),
 toJoin:text('Continue: join letters','आगे: अक्षर जोड़ें','تابع: صِل الحروف','এগোও: অক্ষর জোড়ো','Seguir: unir letras','آگے: حروف جوڑیں'),
 toWrite:text('Continue: write','आगे: लिखें','تابع: اكتب','এগোও: লেখো','Seguir: escribir','آگے: لکھیں'),
 finish:text('Finish the journey','यात्रा पूरी करें','أنهِ الرحلة','যাত্রা শেষ করো','Terminar el recorrido','سفر مکمل کریں'),
 doneTitle:text('Journey complete','यात्रा पूरी','اكتملت الرحلة','যাত্রা শেষ','Recorrido completado','سفر مکمل'),
 doneSub:text('You met letters, joined them into words and practised writing.','आपने अक्षर पहचाने, उन्हें शब्दों में जोड़ा और लिखने का अभ्यास किया।','تعرّفت على الحروف، ووصلتها في كلمات، وتدرّبت على الكتابة.','তুমি অক্ষর চিনেছ, শব্দে জুড়েছ আর লেখা অনুশীলন করেছ।','Conociste letras, las uniste en palabras y practicaste la escritura.','آپ نے حروف پہچانے، انہیں لفظوں میں جوڑا اور لکھنے کی مشق کی۔'),
 lettersRow:text('Letters','अक्षर','الحروف','অক্ষর','Letras','حروف'),wordsRow:text('Words from memory','याद से शब्द','كلمات من الذاكرة','মনে করে শব্দ','Palabras de memoria','یاد سے الفاظ'),
 writeRow:text('Writing practice','लिखने का अभ्यास','تدريب الكتابة','লেখার অনুশীলন','Práctica de escritura','لکھنے کی مشق'),
 writeNote:text('Not graded. The writing demonstrations are waiting for a teacher’s check.','अंक नहीं दिए गए। लिखने के प्रदर्शन शिक्षक की जाँच का इंतज़ार कर रहे हैं।','بلا تقييم. عروض الكتابة بانتظار مراجعة معلّم.','নম্বর দেওয়া হয়নি। লেখার প্রদর্শন শিক্ষকের যাচাইয়ের অপেক্ষায়।','Sin nota. Las demostraciones esperan la revisión de un docente.','نمبر نہیں دیے گئے۔ لکھنے کے نمونے استاد کی جانچ کے منتظر ہیں۔'),
 none:text('None yet','अभी कोई नहीं','لا شيء بعد','এখনো নেই','Aún ninguna','ابھی کوئی نہیں'),
 again:text('Start again','फिर से शुरू','ابدأ من جديد','আবার শুরু','Empezar de nuevo','دوبارہ شروع'),back:text('Back to practice','अभ्यास पर लौटें','العودة إلى التدريب','অনুশীলনে ফিরুন','Volver a practicar','مشق پر واپس'),
 preview:text('Preview: joining and writing are awaiting a teacher’s review.','पूर्वावलोकन: जोड़ना और लिखना शिक्षक की जाँच के इंतज़ार में हैं।','معاينة: الوصل والكتابة بانتظار مراجعة معلّم.','প্রিভিউ: জোড়া ও লেখা শিক্ষকের যাচাইয়ের অপেক্ষায়।','Vista previa: unir y escribir esperan la revisión de un docente.','پیش نظارہ: جوڑنا اور لکھنا استاد کی جانچ کے منتظر ہیں۔'),
};
const stageKey='alif-journey-stage';const lesson=1;const indices=lessons[lesson-1]!;
const stages=[{title:T.meet,sub:T.meetSub,Icon:Sparkles},{title:T.join,sub:T.joinSub,Icon:Link2},{title:T.write,sub:T.writeSub,Icon:PenLine}];

export function LearningJourney(){
 const{t}=useProgress();const[stage,setStage]=useState(0);const[reached,setReached]=useState(0);// stages finished with Continue
 // Read after hydration so a reload resumes the same stage without a server/client mismatch.
 useEffect(()=>{try{const [v,r]=(sessionStorage.getItem(stageKey)??'0,0').split(',').map(Number);if(v!>=0&&v!<=3){setStage(v!);setReached(r||0);}}catch{/* optional */}},[]);
 const go=(s:number,finished=reached)=>{setStage(s);setReached(finished);toast.dismiss();try{sessionStorage.setItem(stageKey,`${s},${finished}`);}catch{/* optional */}window.scrollTo({top:0,behavior:'smooth'});};
 const next=stage<3?{label:t([T.toJoin,T.toWrite,T.finish][stage]!),go:()=>go(stage+1,Math.max(reached,stage+1))}:null;
 return <div className="jr">
  <nav className="jr-path" aria-label={t(T.path)}><ol>{stages.map((s,i)=>{const state=i===stage?'now':i<reached?'done':'next';
   return <li key={i} className={state}><button type="button" onClick={()=>go(i)} aria-current={i===stage?'step':undefined}>
    <span className="jr-node">{state==='done'?<Check size={18} aria-hidden="true"/>:<s.Icon size={18} aria-hidden="true"/>}</span>
    <span className="jr-label"><strong>{t(s.title)}</strong><small>{t(s.sub)}</small></span></button></li>;})}</ol>
   <p className="jr-preview">{t(T.preview)}</p></nav>
  <div className="jr-stage" key={stage}>
   <JourneyNext.Provider value={next}>
    {stage===0?<LetterLesson day={lesson} indices={indices}/>:stage===1?<JoiningLesson/>:stage===2?<WritingLesson/>:<JourneyDone onAgain={()=>go(0)}/>}
   </JourneyNext.Provider>
  </div>
 </div>;
}

function JourneyDone({onAgain}:{onAgain:()=>void}){
 const{progress,t}=useProgress();const skills=progress.skills;
 const recalled=buildWords.filter(w=>wordLevelOf(skills?.[`word:${w.glyph}`])>=2);
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.jr-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 return <div className="onboarding il-done jr-done"><Mascot/><PageTitle title={t(T.doneTitle)} subtitle={t(T.doneSub)}/>
  <section className="il-summary"><ul>
   <li><span className="jr-row-icon"><Sparkles size={20} aria-hidden="true"/></span><span><strong>{t(T.lettersRow)}</strong><small>{indices.map(i=>{const l=getLetter(i);return `${l.glyph} ${t(lessonCopy.levels[levelOf(skills?.[`letter:${l.glyph}`])]!)}`;}).join(' · ')}</small></span></li>
   <li><span className="jr-row-icon"><Link2 size={20} aria-hidden="true"/></span><span><strong>{t(T.wordsRow)}</strong><small lang="ur">{recalled.length?recalled.map(w=>w.glyph).join('، '):t(T.none)}</small></span></li>
   <li><span className="jr-row-icon"><PenLine size={20} aria-hidden="true"/></span><span><strong>{t(T.writeRow)}</strong><small>{t(T.writeNote)}</small></span></li>
  </ul></section>
  <div className="hw-actions"><Button variant="outline" size="lg" onClick={onAgain}>{t(T.again)}</Button><Button asChild variant="learn" size="lg"><Link to="/practice">{t(T.back)}</Link></Button></div>
 </div>;
}
