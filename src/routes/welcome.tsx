import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {accountCopy} from '@/lib/account-copy';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,CheckCircle2,Headphones,CalendarDays,ShieldCheck,WifiOff,HeartHandshake,Sparkles,BookOpen,GraduationCap} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle,LearnerChoice} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {copy,languages,goals,minuteGoals} from '@/lib/learning';
import {welcomeCopy,goalCopy,welcomeWho,firstOpenStep,needsOnboarding} from '@/lib/onboarding';
import {placementCopy} from '@/lib/placement';
export const Route=createFileRoute('/welcome')({head:()=>({meta:[{title:'Learn to read and write Urdu — Alif'},{name:'description',content:'A free 90-day Urdu course, a few minutes a day, with explanations in English, Hindi, Arabic, Bengali or Spanish.'},{property:'og:title',content:'Learn to read and write Urdu — Alif'},{property:'og:description',content:'Learn to read and write Urdu, one day at a time.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Welcome});

// Four short steps: language (with what Alif is), who is learning, why and how long, current level.
// Every choice is saved as it is made, so a refresh or a later visit resumes from the first unanswered step.
function Welcome(){
 const{progress,ready,setProgress,t}=useProgress();const navigate=useNavigate();
 const[step,setStep]=useState(0);const total=4;
 // Saved choices come back after a refresh or a later visit: resume at the first unanswered step.
 // Someone who has already started learning reviews from the top instead.
 const resumed=useRef(false);
 useEffect(()=>{if(ready&&!resumed.current){resumed.current=true;if(needsOnboarding(progress))setStep(firstOpenStep(progress));}},[ready,progress]);
 const next=()=>setStep(s=>s+1);
 const header=<div className="onboarding-head">{step>0&&<Button variant="ghost" size="icon" aria-label={t(welcomeCopy.back)} onClick={()=>setStep(s=>s-1)}><ArrowLeft/></Button>}<div className="progress-track" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step+1} aria-label={t(placementCopy.step(step+1,total))}><span style={{width:`${(step+1)/total*100}%`}}/></div><span className="onboarding-count">{step+1}/{total}</span></div>;
 const footer=(disabled:boolean,onClick=next)=><Button variant="learn" size="lg" className="onboarding-next" disabled={disabled} onClick={onClick}>{t(copy.next)}<ArrowRight/></Button>;
 const start=(level:'new'|'test')=>{
  if(level==='new')void navigate({to:'/placement',search:{level:'new'}});
  else void navigate({to:'/placement'});
 };
 return <div className="onboarding onboarding-flow" key={step}>{header}
  {step===0&&<><div className="intro"><Mascot/><h1>{t(welcomeCopy.title)}</h1><ul className="intro-points">
    <li><CalendarDays size={18} aria-hidden="true"/>{t(welcomeCopy.p1)}</li><li><Headphones size={18} aria-hidden="true"/>{t(welcomeCopy.p2)}</li><li><ShieldCheck size={18} aria-hidden="true"/>{t(welcomeCopy.p3)}</li><li><WifiOff size={18} aria-hidden="true"/>{t(welcomeCopy.p4)}</li></ul></div>
   <h2 className="onboarding-q">{t(copy.languageTitle)}</h2>
   <div className="language-grid" role="radiogroup" aria-label={t(copy.languageTitle)}>{languages.map(l=><Button key={l.id} role="radio" aria-checked={progress.language===l.id} variant="outline" className={`language-button ${progress.language===l.id?'selected':''}`} onClick={()=>setProgress(p=>({...p,language:l.id}))}><span lang={l.id}>{l.native}</span>{l.name!==l.native&&<span className="language-name">{l.name}</span>}{progress.language===l.id&&<CheckCircle2 size={17} className="selection-check"/>}</Button>)}</div>
   {footer(!progress.language)}<Link to="/account" className="account-link">{t(accountCopy.haveAccount)}</Link><nav className="welcome-legal" aria-label="Policies"><Link to="/privacy">{t(copy.privacy)}</Link><Link to="/terms">{t(copy.terms)}</Link></nav></>}
  {step===1&&<><PageTitle title={t(welcomeWho)}/><LearnerChoice value={progress.learner} onChange={v=>setProgress(p=>({...p,learner:v}))}/>
   {progress.learner&&progress.learner!=='adult'&&<div className="guardian-note" role="note"><HeartHandshake size={22} aria-hidden="true"/><div><strong>{t(welcomeCopy.guardianTitle)}</strong><p>{t(welcomeCopy.guardian)}</p></div></div>}
   {footer(!progress.learner)}</>}
  {step===2&&<><PageTitle title={t(welcomeCopy.why)}/><div className="chip-grid" role="radiogroup" aria-label={t(welcomeCopy.why)}>{goals.map(g=><button key={g} type="button" role="radio" aria-checked={progress.goal===g} className={`goal-chip ${progress.goal===g?'selected':''}`} onClick={()=>setProgress(p=>({...p,goal:g}))}>{t(goalCopy[g])}</button>)}</div>
   <h2 className="onboarding-q">{t(welcomeCopy.daily)}</h2><div className="minute-row" role="radiogroup" aria-label={t(welcomeCopy.daily)}>{minuteGoals.map(m=><button key={m} type="button" role="radio" aria-checked={progress.minutes===m} className={`minute-card ${progress.minutes===m?'selected':''}`} onClick={()=>setProgress(p=>({...p,minutes:m}))}><strong>{m}</strong><span>{t(welcomeCopy.min)}</span></button>)}</div>
   {footer(!progress.goal||!progress.minutes)}</>}
  {step===3&&<><PageTitle title={t(welcomeCopy.level)}/><div className="choice-list">
    <button type="button" className="choice-card" onClick={()=>start('new')}><span className="choice-art" aria-hidden="true"><Sparkles size={22}/></span><span className="choice-text"><strong>{t(welcomeCopy.isNew)}</strong><small>{t(welcomeCopy.isNewSub)}</small></span><ArrowRight size={18} aria-hidden="true"/></button>
    <button type="button" className="choice-card" onClick={()=>start('test')}><span className="choice-art" aria-hidden="true"><BookOpen size={22}/></span><span className="choice-text"><strong>{t(welcomeCopy.some)}</strong><small>{t(welcomeCopy.check)}</small></span><ArrowRight size={18} aria-hidden="true"/></button>
    <button type="button" className="choice-card" onClick={()=>start('test')}><span className="choice-art" aria-hidden="true"><GraduationCap size={22}/></span><span className="choice-text"><strong>{t(welcomeCopy.reads)}</strong><small>{t(welcomeCopy.check)}</small></span><ArrowRight size={18} aria-hidden="true"/></button></div></>}
 </div>;
}
