import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {ArrowRight,Check,CheckCircle2,CircleSlash,PenLine,Sparkles,Target} from 'lucide-react';
import {welcomeCopy,goalCopy} from '@/lib/onboarding';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {ListenButton} from '@/components/alif/listen-button';
import {ParentGate} from '@/components/alif/parent-gate';
import {useProgress,celebrate} from '@/lib/progress';
import {copy,type Text} from '@/lib/learning';
import {planCopy} from '@/lib/plan';
import {steps,dictationWords,passMark,profileFor,takesDictation,applyProfile,profileInfo,profileWindow,placementCopy,type Result} from '@/lib/placement';

export const Route=createFileRoute('/placement')({head:()=>({meta:[{title:'Find your Urdu level — Alif'},{name:'description',content:'A short Urdu reading and writing level test that builds a 30-day plan for you.'},{property:'og:title',content:'Find your Urdu level — Alif'},{property:'og:description',content:'Find the right starting point for your Urdu journey.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Placement,validateSearch:(s:Record<string,unknown>):{level?:'new'}=>s['level']==='new'?{level:'new'}:{}});

type Phase = {kind:'reading';step:number;question:number;right:number}|{kind:'writing';stepsPassed:number}|{kind:'result';result:Result};

function Placement(){
 const{progress,ready,t,setProgress}=useProgress();const{level}=Route.useSearch();
 useEffect(()=>{if(ready&&level==='new'&&!progress.placement&&progress.language)setProgress(p=>applyProfile(p,'beginner'));},[ready,level,progress.placement,progress.language,setProgress]);
 // Onboarding already placed a self-declared beginner: show the plan without a test.
 const[phase,setPhase]=useState<Phase>(level==='new'?{kind:'result',result:{stepsPassed:0,writing:null}}:{kind:'reading',step:0,question:0,right:0});
 if(!progress.language)return <div className="onboarding"><Mascot/><PageTitle title={t(copy.languageTitle)}/><Button asChild variant="learn"><Link to="/welcome">{t(copy.start)}<ArrowRight/></Link></Button></div>;
 const finish=(result:Result)=>{setProgress(p=>applyProfile(p,profileFor(result)));setPhase({kind:'result',result});void celebrate();};
 const endReading=(stepsPassed:number)=>takesDictation(stepsPassed)?setPhase({kind:'writing',stepsPassed}):finish({stepsPassed,writing:null});
 if(phase.kind==='reading')return <ReadingStep phase={phase} onAnswer={correct=>{
  const right=phase.right+(correct?1:0);const step=steps[phase.step]!;
  if(phase.question<step.questions.length-1)return setPhase({...phase,question:phase.question+1,right});
  // A step passes with two of three right; the test stops at the first step that doesn't.
  if(right<passMark)return endReading(phase.step);
  if(phase.step===steps.length-1)return endReading(steps.length);
  setPhase({kind:'reading',step:phase.step+1,question:0,right:0});
 }}/>;
 if(phase.kind==='writing')return <WritingStep onDone={writing=>finish({stepsPassed:phase.stepsPassed,writing})}/>;
 return <ResultCard result={phase.result}/>;
}

function ReadingStep({phase,onAnswer}:{phase:Extract<Phase,{kind:'reading'}>;onAnswer:(correct:boolean)=>void}){
 const{t}=useProgress();const[picked,setPicked]=useState<number|null>(null);
 const step=steps[phase.step]!;const q=step.questions[phase.question]!;
 const label=(l:string|Text)=>typeof l==='string'?l:t(l);
 const total=steps.reduce((n,s)=>n+s.questions.length,0);const done=steps.slice(0,phase.step).reduce((n,s)=>n+s.questions.length,0)+phase.question;
 const answer=(i:number|null)=>{setPicked(null);onAnswer(i!==null&&q.options[i]?.correct===true);};
 return <div className="onboarding placement"><Mascot/><PageTitle title={t(placementCopy.title)} subtitle={t(placementCopy.sub)}/>
  <div className="question-card"><div className="progress-track"><span style={{width:`${Math.round(done/total*100)}%`}}/></div>
   <div className="eyebrow">{t(placementCopy.step(phase.step+1,steps.length))} · {t(step.title)} · {phase.question+1} / {step.questions.length}</div>
   <h2>{t(q.prompt)}</h2>{q.show&&<div lang="ur" className={`placement-show urdu ${/\s/.test(q.show)?'sentence':''}`}>{q.show}</div>}
   <div className={`answers ${q.urduOptions?'':'answers-stack'}`}>{q.options.map((o,i)=><Button variant="outline" key={i} lang={q.urduOptions?'ur':undefined} className={`answer-button ${q.urduOptions?'urdu':'answer-text'} ${picked===i?'selected':''}`} onClick={()=>setPicked(i)}>{label(o.label)}</Button>)}</div>
   <div className="question-bottom"><Button variant="ghost" onClick={()=>answer(null)}>{t(placementCopy.notSure)}</Button><Button variant="learn" disabled={picked===null} onClick={()=>answer(picked)}>{t(copy.next)}<ArrowRight/></Button></div></div></div>;
}

// Three dictated words on paper; a grown-up answers a sum, then marks how many were right.
function WritingStep({onDone}:{onDone:(writing:number|null)=>void}){
 const{t}=useProgress();const[written,setWritten]=useState(false);const[gate,setGate]=useState(false);
 return <div className="onboarding placement"><Mascot/><PageTitle title={`${t(placementCopy.step(steps.length+1,steps.length+1))} · ${t(placementCopy.writingTitle)}`} subtitle={t(placementCopy.writingSub)}/>
  <div className="question-card">{!written?<><div className="placement-dictation">{dictationWords.map((w,i)=><ListenButton key={w} text={w} variant="learn" title={t(copy.listen)}>{t(placementCopy.word(i+1))}</ListenButton>)}</div><PenLine className="dictation-pen" size={30}/>
   <div className="question-bottom"><Button variant="ghost" onClick={()=>onDone(null)}>{t(placementCopy.skipWriting)}</Button><Button variant="learn" onClick={()=>setWritten(true)}><Check/>{t(placementCopy.doneWriting)}</Button></div></>
   :!gate?<ParentGate label={planCopy.checkedPage} onPass={()=>setGate(true)}/>
   :<><h2>{t(placementCopy.grownUpMarks)}</h2><div lang="ur" className="placement-show urdu" dir="rtl">{dictationWords.join('   ')}</div><div className="answers placement-marks">{[0,1,2,3].map(n=><Button key={n} variant="outline" className="answer-button" onClick={()=>onDone(n)}>{n} / 3</Button>)}</div></>}</div></div>;
}

function ResultCard({result}:{result:Result}){
 const{progress,t}=useProgress();const navigate=useNavigate();const profile=profileFor(result);const info=profileInfo[profile];
 const start=progress.planStart??1;const [a,b]=profileWindow(start);
 return <div className="onboarding placement"><Mascot/><PageTitle title={t(placementCopy.resultTitle)}/>
  <div className="profile-card"><div className="result-level"><Sparkles className="inline"/> {t(info.name)}</div><p className="profile-can">{t(info.canDo)}</p>
   <ul className="profile-skills"><li><strong>{t(placementCopy.reading)}</strong><span>{steps.map((s,i)=><span key={s.id} className={i<result.stepsPassed?'skill-pass':'skill-miss'}>{i<result.stepsPassed?<CheckCircle2 size={15}/>:<CircleSlash size={15}/>}{t(s.title)}</span>)}</span></li>
    <li><strong>{t(placementCopy.writing)}</strong><span>{result.writing===null?t(placementCopy.notTested):t(placementCopy.wordsRight(result.writing))}</span></li></ul>
   <p className="profile-goal">{t(info.goal)}</p>{progress.minutes&&<p className="profile-daily"><Target size={15} aria-hidden="true"/> {t(welcomeCopy.daily)}: {progress.minutes} {t(welcomeCopy.min)}{progress.goal?` · ${t(goalCopy[progress.goal])}`:''}</p>}<p className="profile-window">{t(placementCopy.yourDays(a,b))}{a>1?` ${t(placementCopy.skipped(a-1))}`:''}</p><p className="onboarding-note">{t(placementCopy.afterward)}</p></div>
  <Button variant="learn" size="lg" onClick={()=>void navigate({to:'/day/$n',params:{n:String(start)}})}>{t(placementCopy.startDay(start))}<ArrowRight/></Button></div>;
}
