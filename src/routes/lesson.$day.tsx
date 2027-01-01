import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {useLessonResume} from '@/lib/lesson-resume';
import {ArrowLeft,ArrowRight,Eye,CheckCircle2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ListenButton} from '@/components/alif/listen-button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {prewarmUrduAudio} from '@/lib/urdu-tts-client';
import {copy,text,getLetter,totalLessons,unlocked,type Text} from '@/lib/learning';
import {dayDef,sourceLabel,type Day,type Item,type Source} from '@/lib/curriculum';
import {planDayOfLesson,romanMode,planCopy,lessonOpen} from '@/lib/plan';
import {glossOptions} from '@/lib/quiz';
import {useFinish} from '@/lib/lesson-finish';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {LetterLesson} from '@/components/alif/letter-lesson';
export const Route=createFileRoute('/lesson/$day')({head:({params})=>({meta:[{title:`Lesson ${params.day} — Learn Urdu with Alif`},{name:'description',content:`Lesson ${params.day} of the Alif Urdu course: letters, words, grammar and stories with sound.`},{property:'og:title',content:`Lesson ${params.day} — Learn Urdu with Alif`},{property:'og:description',content:'Listen, learn and check what you know, one small step at a time.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Lesson});
function Lesson(){const{day:dayParam}=Route.useParams();return <LessonSwitch key={dayParam} day={Number(dayParam)}/>;}
function LessonSwitch({day}:{day:number}){
 const{progress,t}=useProgress();const def=dayDef(day);const open=Boolean(progress.language&&def&&lessonOpen(day,progress));
 // Fetch this lesson's narration only, once the lesson is actually open.
 useEffect(()=>{if(open&&def)void Promise.resolve().then(()=>prewarmUrduAudio(lessonAudio(def))).catch(()=>{});},[open,def]);
 if(!progress.language||!def||!lessonOpen(day,progress))return <div className="onboarding"><Mascot/><PageTitle title={t(!progress.language?copy.languageTitle:day>totalLessons?copy.soon:unlocked(day,progress)?planCopy.lessonWaits:copy.dayLimit)}/><Button asChild variant="learn"><Link to={!progress.language?'/welcome':'/learn'}>{t(copy.back)}<ArrowLeft/></Link></Button></div>;
 return def.kind==='letters'?<LetterLesson day={day} indices={def.letters}/>:<GenericLesson day={day} def={def}/>;
}
function DoneScreen({day,earned}:{day:number;earned:number}){const{t}=useProgress();return <div className="onboarding"><Mascot/><PageTitle title={t(copy.lessonDone)} subtitle={t(copy.goal)}/><div className="result-xp">{t(copy.earned)} <bdi dir="ltr">+{earned} XP</bdi></div><div className="result-level"><CheckCircle2 className="inline"/> {t(copy.day)} {day} · {t(copy.complete)}</div><Button asChild variant="learn" size="lg"><Link to="/day/$n" params={{n:String(planDayOfLesson(day))}}>{t(planCopy.backToDay)}<ArrowRight/></Link></Button></div>;}

// Lessons 1-13 (meet the alphabet) use the interactive lesson in components/alif/letter-lesson.tsx.
// Credit for text quoted from the course books.
function SourceNote({source}:{source:Source}){const{t}=useProgress();return <p className="lesson-source">{t(copy.source)}: {sourceLabel(source)}. {t(copy.permission)}</p>;}
// The Urdu a lesson plays from its Listen buttons.
function lessonAudio(def:Day):string[]{return def.kind==='letters'?def.letters.flatMap(index=>{const item=getLetterSafe(index);return item?[item.glyph,item.word]:[];}):def.items.flatMap(item=>[item.main,...(item.parts??[])]);}
function getLetterSafe(index:number){try{return getLetter(index);}catch{return undefined;}}

// Lessons 14 onward: joining, vowel marks, words, grammar and stories — one reusable flow.
function GenericLesson({day,def}:{day:number;def:Extract<Day,{kind:'build'|'marks'|'words'|'sentence'}>}){
 const{t}=useProgress();const items=def.items;const[step,setStep]=useState(0);const[revealed,setRevealed]=useState(false);const[quiz,setQuiz]=useState(false);const[selected,setSelected]=useState<number|null>(null);const[checked,setChecked]=useState(false);const[done,setDone]=useState(false);const[earned,setEarned]=useState(0);
 const{finish}=useFinish(day);
 useLessonResume({lesson:day,kind:def.kind,state:{step},started:step>0,say:t,valid:(d:unknown):d is {step:number}=>{const s=(d as {step?:unknown})?.step;return typeof s==='number'&&Number.isInteger(s)&&s>=0&&s<items.length;},restore:d=>setStep(d.step)});
 if(!items.length)return <DoneScreen day={day} earned={earned}/>;
 const item=items[step] as Item;const options=glossOptions(items,step,day);const correct=options[selected??-1]?.correct===true;
 const next=()=>{if(step===items.length-1){setEarned(finish());setDone(true);}else{setStep(v=>v+1);setQuiz(false);setSelected(null);setChecked(false);setRevealed(false);}};
 if(done)return <DoneScreen day={day} earned={earned}/>;
 const prompt:Text=def.kind==='marks'?text('What sound is this?','यह कौन-सी आवाज़ है?','ما هذا الصوت؟','এটি কোন ধ্বনি?','¿Qué sonido es este?'):def.kind==='build'?text('What word is this?','यह कौन-सा शब्द है?','ما هذه الكلمة؟','এটি কোন শব্দ?','¿Qué palabra es esta?'):text('What does this mean?','इसका क्या अर्थ है?','ماذا يعني هذا؟','এর অর্থ কী?','¿Qué significa esto?');
 const isSentence=def.kind==='sentence';
 return <div className="lesson-container"><div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(copy.back)}><Link to="/day/$n" params={{n:String(planDayOfLesson(day))}}><ArrowLeft/></Link></Button><div className="progress-track"><span className="lesson-progress" style={{width:`${Math.round((step+1)/items.length*100)}%`}}/></div><strong>{step+1} / {items.length}</strong></div><PageTitle title={`${t(copy.day)} ${day} · ${t(def.title)}`}/><div className="lesson-guide"><Mascot/><div className="speech-bubble">{quiz?t(prompt):t(def.intro)}</div></div>{quiz?<div className="question-card"><div lang="ur" className={`item-quiz-main urdu ${isSentence?'sentence':''}`}>{item.main}</div><div className="answers answers-stack">{options.map((opt,qi)=><Button variant="outline" key={qi} className={`answer-button answer-text ${selected===qi?'selected':''} ${checked&&selected===qi?(opt.correct?'answer-correct':'answer-wrong'):''}`} onClick={()=>{setSelected(qi);setChecked(false);}}>{t(opt.gloss)}</Button>)}</div>{checked&&<FeedbackPanel good={correct}>{t(correct?copy.correct:copy.wrong)}</FeedbackPanel>}</div>:<div className="item-stage">{item.parts&&<div className="item-parts" dir="rtl">{item.parts.map((part,pi)=><span key={pi} lang="ur" className="item-part urdu">{part}</span>)}</div>}<div lang="ur" className={`item-main urdu ${isSentence?'sentence':''}`}>{item.main}</div><div className="item-caption"><RomanHint key={step} lesson={day} sub={item.sub}/><ListenButton text={item.main} size="icon" variant="secondary" aria-label={t(copy.listen)} title={t(copy.listen)}/></div>{revealed?<p className="item-gloss">{t(item.gloss)}</p>:<Button variant="secondary" className="reveal-button" onClick={()=>setRevealed(true)}><Eye/>{t(copy.reveal)}</Button>}</div>}{def.source&&<SourceNote source={def.source}/>}<div className="lesson-actions"><ListenButton text={item.main} variant="outline" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>{!quiz?<Button variant="learn" onClick={()=>{setQuiz(true);setSelected(null);}}>{t(copy.next)}<ArrowRight/></Button>:checked&&correct?<Button variant="learn" onClick={next}>{t(copy.next)}<ArrowRight/></Button>:<Button variant="learn" disabled={selected===null} onClick={()=>setChecked(true)}>{t(copy.check)}<CheckCircle2/></Button>}</div></div>;
}
// Roman Urdu fades out over the course: shown in part 1, behind a tap in part 2, gone in part 3.
function RomanHint({lesson,sub}:{lesson:number;sub:string}){const{t}=useProgress();const mode=romanMode(lesson);const[shown,setShown]=useState(false);
 if(mode==='hide')return null;if(mode==='show'||shown)return <span className="item-sub">{sub}</span>;
 return <Button variant="ghost" size="sm" className="roman-toggle" onClick={()=>setShown(true)}>{t(planCopy.showRoman)}</Button>;}
