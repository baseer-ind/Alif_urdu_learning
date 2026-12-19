import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect} from 'react';
import {Award,Printer,ArrowLeft,Lock,Star,Zap} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle,Logo} from '@/components/alif/shell';
import {useProgress,celebrate} from '@/lib/progress';
import {copy,challengeComplete,certificateTask,challengeLessons,nextLesson,levelFor,localDate} from '@/lib/learning';
import {starsFor} from '@/lib/rewards';
import {testedOut,placementCopy} from '@/lib/placement';
import {partComplete,partDays,dayComplete,planCopy,partCertificateFor,type Part} from '@/lib/plan';
export const Route=createFileRoute('/certificate')({head:()=>({meta:[{title:'Your Urdu certificate — Alif'},{name:'description',content:'Earn and print your certificate for completing the Alif Urdu reading course.'},{property:'og:title',content:'Your Urdu certificate — Alif'},{property:'og:description',content:'A printable certificate celebrating your Urdu journey.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),validateSearch:(search:Record<string,unknown>):{part?:Part}=>{const n=Number(search['part']);return n===2||n===3?{part:n}:{};},component:Certificate});
function Certificate(){
 const {progress,setProgress,t}=useProgress();const search=Route.useSearch();
 // Part 1 is the 30-day challenge; parts 2 and 3 have their own certificate once all their days are done.
 const part:Part=search.part??(partComplete(3,progress)?3:partComplete(2,progress)?2:1);
 const complete=challengeComplete(progress);const partDone=partComplete(part,progress);
 // Stamp the finish date once, the moment the challenge is complete, and celebrate.
 useEffect(()=>{if(complete&&!progress.challengeDate){setProgress(p=>p.challengeDate?p:{...p,challengeDate:localDate(),tasks:p.tasks.includes(certificateTask)?p.tasks:[...p.tasks,certificateTask]});void celebrate();}},[complete,progress.challengeDate,setProgress]);
 if(!progress.language)return <div className="onboarding"><Mascot/><PageTitle title={t(copy.certificateSub)}/><Button asChild variant="learn"><Link to="/welcome">{t(copy.back)}<ArrowLeft/></Link></Button></div>;
 const tabs=<div className="certificate-tabs">{([1,2,3] as Part[]).map(n=><Button key={n} asChild variant={n===part?'learn':'outline'} size="sm"><Link to="/certificate" search={n===1?{}:{part:n}}>{t(planCopy.partCertificate(n))}</Link></Button>)}</div>;
 if(part>1&&!partDone){const [a,b]=partDays[part];const total=b-a+1;const doneCount=Array.from({length:total},(_,k)=>a+k).filter(d=>dayComplete(d,progress)).length;return <div className="certificate-locked">{tabs}<Mascot/><PageTitle title={t(planCopy.partCertificate(part))} subtitle={t(planCopy.dayRange(a,b))}/><div className="certificate-lock-badge"><Lock size={34}/></div><div className="certificate-progress"><div className="progress-track"><span style={{width:`${Math.round((doneCount/total)*100)}%`}}/></div><strong>{doneCount} / {total} {t(planCopy.days)}</strong></div></div>;}
 // A learner placed past day 30 tested out of part 1: no certificate for work the test skipped.
 if(part===1&&testedOut(30,progress))return <div className="certificate-locked">{tabs}<Mascot/><PageTitle title={t(copy.certificate)} subtitle={t(placementCopy.testedOutPart)}/></div>;
 if(!complete){const total=challengeLessons;const doneCount=progress.completed.filter(d=>d<=challengeLessons).length;return <div className="certificate-locked">{tabs}<Mascot/><PageTitle title={t(copy.certificate)} subtitle={t(copy.certificateLocked)}/><div className="certificate-lock-badge"><Lock size={34}/></div><div className="certificate-progress"><div className="progress-track"><span style={{width:`${Math.round((doneCount/total)*100)}%`}}/></div><strong>{doneCount} / {total} {t(copy.lessons)}</strong></div><Button asChild variant="learn" size="lg"><Link to="/lesson/$day" params={{day:String(nextLesson(progress))}}>{t(copy.continue)}<ArrowLeft/></Link></Button></div>;}
 const awardedOn=part===1?progress.challengeDate??localDate():localDate();
 const prettyDate=new Date(`${awardedOn}T12:00:00`).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
 return <>
  <div className="certificate-controls">
   {tabs}<PageTitle title={t(copy.certificate)} subtitle={t(copy.certificateReady)}/>
   <div className="certificate-name-field">
    <label htmlFor="cert-name">{t(copy.yourName)}</label>
    <input id="cert-name" className="certificate-name-input" value={progress.name??''} placeholder={t(copy.namePlaceholder)} maxLength={48} onChange={e=>setProgress(p=>({...p,name:e.target.value}))}/>
   </div>
   <Button variant="learn" size="lg" onClick={()=>window.print()}><Printer/>{t(copy.printCertificate)}</Button>
  </div>
  <div className="certificate-paper">
   <div className="certificate-border">
    <div className="certificate-head"><Logo/><span className="certificate-ribbon"><Award size={30}/></span></div>
    <h2 className="certificate-h2">{t(copy.certificateTitle)}</h2>
    <p className="certificate-present">{t(copy.certificatePresented)}</p>
    <div className="certificate-name">{progress.name?.trim()||t(copy.learner)}</div>
    <p className="certificate-reason">{t(part===1?copy.certificateFor:partCertificateFor[part])}</p>
    <div className="certificate-stats"><span><Zap size={16}/>{progress.xp} XP</span><span><Star size={16}/>{starsFor(progress.xp)}</span><span>{t(copy.level)} {levelFor(progress.xp)}</span></div>
    <div className="certificate-foot"><div className="certificate-sign"><Mascot/><span>Alif</span><small>{t(copy.friend)}</small></div><div className="certificate-date"><strong>{prettyDate}</strong><small>{t(copy.date)}</small></div></div>
   </div>
  </div>
 </>;
}
