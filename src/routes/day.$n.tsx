import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,CheckCircle2,Eye,GraduationCap,Lock,Mic,NotebookPen,PenLine,RotateCcw,Users,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ListenButton} from '@/components/alif/listen-button';
import {ReadAloudPractice} from '@/components/alif/read-aloud-practice';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {useProgress,celebrate} from '@/lib/progress';
import {prewarmUrduAudio} from '@/lib/urdu-tts-client';
import {copy,unlocked} from '@/lib/learning';
import {dayInfo,type Item} from '@/lib/curriculum';
import {stories} from '@/lib/stories';
import {awardDayTask,planDay,planDays,dayUnlocked,dayComplete,activityDone,dayTask,dayTitle,parentNote,partInfo,planCopy,type Activity,type PlanDay} from '@/lib/plan';

export const Route=createFileRoute('/day/$n')({head:({params})=>({meta:[{title:`Day ${params.n} — Learn Urdu with Alif`},{name:'description',content:`Day ${params.n} of the Alif 3-month Urdu course.`},{property:'og:title',content:`Day ${params.n} — Learn Urdu with Alif`},{property:'og:description',content:'A short lesson, review, dictation and notebook work, one day at a time.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:DayPage});

const xp = {review:30,dictation:40,check:60,paper:10,story:20} as const;
type View = 'overview'|'review'|'dictation'|'check';

function DayPage(){const{n}=Route.useParams();return <DaySwitch key={n} day={Number(n)}/>;}
function DaySwitch({day}:{day:number}){
 const{progress,t}=useProgress();const d=planDay(day);const open=Boolean(progress.language&&d&&dayUnlocked(day,progress));const[view,setView]=useState<View>('overview');
 // Fetch narration for today's practice only once the day is open.
 useEffect(()=>{if(open&&d)void Promise.resolve().then(()=>prewarmUrduAudio(d.activities.flatMap(a=>'items' in a?a.items.map(it=>it.main):[]))).catch(()=>{});},[open,d]);
 if(!progress.language||!d||!open)return <div className="onboarding"><Mascot/><PageTitle title={t(!progress.language?copy.languageTitle:planCopy.locked)}/><Button asChild variant="learn"><Link to={!progress.language?'/welcome':'/'}>{t(copy.back)}<ArrowLeft/></Link></Button></div>;
 const back=()=>setView('overview');
 const act=(kind:View)=>d.activities.find(a=>a.kind===kind) as Extract<Activity,{items:Item[]}>|undefined;
 const review=act('review'),dictation=act('dictation'),check=act('check');
 if(view==='review'&&review)return <ReviewView day={day} items={review.items} onDone={back}/>;
 if(view==='dictation'&&dictation)return <DictationView day={day} items={dictation.items} onDone={back}/>;
 if(view==='check'&&check)return <CheckView day={day} items={check.items} onDone={back}/>;
 return <Overview d={d} onOpen={setView}/>;
}

function Overview({d,onOpen}:{d:PlanDay;onOpen:(v:View)=>void}){
 const{progress,t,setProgress}=useProgress();const reward=(task:string,n:number)=>setProgress(p=>awardDayTask(p,task,n));const complete=dayComplete(d.day,progress);const paperDone=progress.tasks.includes(dayTask(d.day,'paper'));
 const[celebrated,setCelebrated]=useState(complete);
 useEffect(()=>{if(complete&&!celebrated){setCelebrated(true);void celebrate();}},[complete,celebrated]);
 return <div className="lesson-container plan-day">
  <div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(copy.back)}><Link to="/"><ArrowLeft/></Link></Button><div className="progress-track"><span style={{width:`${Math.round(d.day/planDays*100)}%`}}/></div><strong>{d.day} / {planDays}</strong></div>
  <div className="plan-part-tag">{t(partInfo[d.part].title)}</div>
  <PageTitle title={t(planCopy.dayOf(d.day))} subtitle={t(dayTitle(d))}/>
  <ol className="plan-activities">{d.activities.map((a,k)=><ActivityRow key={k} a={a} d={d} onOpen={onOpen}/>)}</ol>
  <div className={`plan-paper ${paperDone?'done':''}`}><span className="plan-icon"><NotebookPen size={20}/></span><div><strong>{t(planCopy.notebook)}</strong><p>{t(d.paper)}</p></div>{paperDone?<span className="plan-check"><Check size={18}/></span>:<Button variant="outline" size="sm" onClick={()=>reward(dayTask(d.day,'paper'),xp.paper)}>{t(planCopy.notebookDone)}</Button>}</div>
  <div className="plan-note"><Users size={18}/><div><strong>{t(planCopy.parents)}</strong><p>{t(parentNote(d))}</p></div></div>
  {complete&&<div className="plan-complete"><CheckCircle2/><strong>{t(planCopy.dayDone)}</strong>{d.day<planDays?<Button asChild variant="learn"><Link to="/day/$n" params={{n:String(d.day+1)}}>{t(planCopy.nextDay)}<ArrowRight/></Link></Button>:<Button asChild variant="learn"><Link to="/certificate">{t(copy.viewCertificate)}<ArrowRight/></Link></Button>}</div>}
 </div>;
}

function ActivityRow({a,d,onOpen}:{a:Activity;d:PlanDay;onOpen:(v:View)=>void}){
 const{progress,t,setProgress}=useProgress();const reward=(task:string,n:number)=>setProgress(p=>awardDayTask(p,task,n));const done=activityDone(a,d.day,progress);
 const row=(icon:React.ReactNode,title:string,sub:string,action:React.ReactNode)=><li className={`plan-activity ${done?'done':''}`}><span className="plan-icon">{done?<Check size={20}/>:icon}</span><div><strong>{title}</strong><p>{sub}</p></div>{action}</li>;
 if(a.kind==='lesson'){const info=dayInfo(a.lesson);const open=unlocked(a.lesson,progress);
  return row(<BookOpen size={20}/>,`${t(planCopy.lesson)} ${a.lesson}`,t(info.title),open?<Button asChild variant={done?'outline':'learn'} size="sm"><Link to="/lesson/$day" params={{day:String(a.lesson)}}>{t(done?planCopy.open:planCopy.start)}</Link></Button>:<Lock size={18}/>);}
 if(a.kind==='story'){const s=stories.find(x=>x.id===a.id);if(!s)return null;
  return row(<BookOpen size={20}/>,t(planCopy.story),`${s.titleUrdu} · ${t(s.title)}`,<div className="plan-actions"><Button asChild variant={done?'outline':'learn'} size="sm"><Link to="/story/$id" params={{id:s.id}}>{t(planCopy.open)}</Link></Button>{!done&&<Button variant="ghost" size="sm" className="plan-mark" onClick={()=>reward(dayTask(d.day,'story'),xp.story)}>{t(planCopy.markRead)}</Button>}</div>);}
 const meta={review:{icon:<RotateCcw size={20}/>,title:planCopy.review,sub:planCopy.reviewSub},dictation:{icon:<PenLine size={20}/>,title:planCopy.dictation,sub:planCopy.dictationSub},check:{icon:<GraduationCap size={20}/>,title:planCopy.check,sub:planCopy.checkSub}}[a.kind];
 return row(meta.icon,`${t(meta.title)} · ${a.items.length}`,t(meta.sub),<Button variant={done?'outline':'learn'} size="sm" onClick={()=>onOpen(a.kind)}>{t(done?planCopy.open:planCopy.start)}</Button>);
}

function Top({day,step,total,onBack}:{day:number;step:number;total:number;onBack:()=>void}){const{t}=useProgress();return <div className="lesson-top"><Button variant="ghost" size="icon" aria-label={t(copy.back)} onClick={onBack}><ArrowLeft/></Button><div className="progress-track"><span style={{width:`${Math.round(step/total*100)}%`}}/></div><strong>{Math.min(step+1,total)} / {total}</strong><span className="sr-only">{day}</span></div>;}

// Flashcards: read it yourself first, then listen and reveal to check. "Again later" sends it to the back.
function ReviewView({day,items,onDone}:{day:number;items:Item[];onDone:()=>void}){
 const{t,setProgress}=useProgress();const reward=(task:string,n:number)=>setProgress(p=>awardDayTask(p,task,n));const[queue,setQueue]=useState(items);const[seen,setSeen]=useState(0);const[revealed,setRevealed]=useState(false);
 const item=queue[0];
 if(!item){return <Finished title={t(planCopy.review)} xp={xp.review} onDone={()=>{reward(dayTask(day,'review'),xp.review);onDone();}}/>;}
 const advance=(again:boolean)=>{setRevealed(false);setQueue(q=>again?[...q.slice(1),q[0]!]:q.slice(1));if(!again)setSeen(v=>v+1);};
 return <div className="lesson-container"><Top day={day} step={seen} total={items.length} onBack={onDone}/><PageTitle title={t(planCopy.review)} subtitle={t(planCopy.reviewSub)}/>
  <div className="item-stage"><div className={`item-main urdu ${/\s/.test(item.main)?'sentence':''}`}>{item.main}</div><div className="item-caption"><ListenButton text={item.main} variant="secondary" title={t(copy.listen)}>{t(planCopy.listenFirst)}</ListenButton></div>
   {revealed?<><p className="item-gloss">{t(item.gloss)}</p><p className="item-sub">{item.sub}</p></>:<Button variant="secondary" className="reveal-button" onClick={()=>setRevealed(true)}><Eye/>{t(planCopy.meaning)}</Button>}</div>
  <div className="lesson-actions"><Button variant="outline" onClick={()=>advance(true)}><RotateCcw/>{t(planCopy.again)}</Button><Button variant="learn" onClick={()=>advance(false)}>{t(planCopy.gotIt)}<Check/></Button></div></div>;
}

// Dictation: hear a word, write it on paper, then compare. Honest self-marking; the score is shown, not enforced.
function DictationView({day,items,onDone}:{day:number;items:Item[];onDone:()=>void}){
 const{t,setProgress}=useProgress();const reward=(task:string,n:number)=>setProgress(p=>awardDayTask(p,task,n));const[step,setStep]=useState(0);const[shown,setShown]=useState(false);const[right,setRight]=useState(0);
 const item=items[step];
 if(!item)return <Finished title={t(planCopy.dictation)} score={t(planCopy.score(right,items.length))} xp={xp.dictation} onDone={()=>{reward(dayTask(day,'dictation'),xp.dictation);onDone();}}/>;
 const mark=(ok:boolean)=>{if(ok)setRight(v=>v+1);setShown(false);setStep(v=>v+1);};
 return <div className="lesson-container"><Top day={day} step={step} total={items.length} onBack={onDone}/><PageTitle title={t(planCopy.dictation)} subtitle={t(planCopy.dictationSub)}/>
  <div className="item-stage dictation-stage"><ListenButton text={item.main} variant="learn" size="lg" className="dictation-play" title={t(copy.listen)}>{t(planCopy.listenFirst)}</ListenButton><PenLine className="dictation-pen" size={34}/>
   {shown?<><div className="item-main urdu">{item.main}</div><p className="item-gloss">{t(item.gloss)}</p></>:<Button variant="secondary" className="reveal-button" onClick={()=>setShown(true)}><Eye/>{t(planCopy.showAnswer)}</Button>}</div>
  <div className="lesson-actions">{shown?<><Button variant="outline" onClick={()=>mark(false)}><X/>{t(planCopy.notYet)}</Button><Button variant="learn" onClick={()=>mark(true)}>{t(planCopy.wroteRight)}<Check/></Button></>:null}</div></div>;
}

// Reading check: each sentence passes on a perfect mic read, or when a grown-up confirms it.
function CheckView({day,items,onDone}:{day:number;items:Item[];onDone:()=>void}){
 const{t,setProgress}=useProgress();const reward=(task:string,n:number)=>setProgress(p=>awardDayTask(p,task,n));const[step,setStep]=useState(0);const[passed,setPassed]=useState(false);
 const item=items[step];
 if(!item)return <Finished title={t(planCopy.check)} xp={xp.check} onDone={()=>{reward(dayTask(day,'check'),xp.check);onDone();}}/>;
 const next=()=>{setPassed(false);setStep(v=>v+1);};
 return <div className="lesson-container"><Top day={day} step={step} total={items.length} onBack={onDone}/><PageTitle title={t(planCopy.check)} subtitle={t(planCopy.checkSub)}/>
  <ReadAloudPractice key={step} sentence={{urdu:item.main,roman:item.sub,meaning:item.gloss}} revealMeaning onPerfect={()=>setPassed(true)} header={listening=><div className="check-header"><Mic size={16}/>{listening?t(copy.listening):`${step+1} / ${items.length}`}</div>}/>
  <div className="lesson-actions">{passed?<Button variant="learn" onClick={next}>{t(copy.next)}<ArrowRight/></Button>:<Button variant="outline" onClick={()=>setPassed(true)}><Users/>{t(planCopy.grownUp)}</Button>}</div></div>;
}

function Finished({title,score,xp:amount,onDone}:{title:string;score?:string;xp:number;onDone:()=>void}){const{t}=useProgress();useEffect(()=>{void celebrate();},[]);return <div className="onboarding"><Mascot/><PageTitle title={`${title} · ${t(planCopy.done)}`} {...(score?{subtitle:score}:{})}/><div className="result-xp">{t(copy.earned)} +{amount} XP</div><Button variant="learn" size="lg" onClick={onDone}>{t(planCopy.backToDay)}<ArrowRight/></Button></div>;}
