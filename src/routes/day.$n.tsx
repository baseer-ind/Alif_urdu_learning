import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,CheckCircle2,GraduationCap,Link2,Lock,PenTool,Shapes,Puzzle,SearchCheck,FastForward,Mic,NotebookPen,PenLine,RotateCcw,Users} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ListenButton} from '@/components/alif/listen-button';
import {ReadAloudPractice} from '@/components/alif/read-aloud-practice';
import {ParentGate} from '@/components/alif/parent-gate';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {testOutItems,passedTestOut,testOutDay} from '@/lib/placement';
import {personaOf} from '@/lib/learning';
import {useProgress,celebrate} from '@/lib/progress';
import {prewarmUrduAudio} from '@/lib/urdu-tts-client';
import {copy,localDate,type Text} from '@/lib/learning';
import {recordAttempt,type ExerciseKind} from '@/lib/mastery';
import {dayInfo,type Item} from '@/lib/curriculum';
import {stories,type StorySentence} from '@/lib/stories';
import {awardDayTask,currentDay,planDay,planDays,dayUnlocked,dayComplete,activityDone,dayTask,dayTitle,parentNote,partInfo,planCopy,lessonOpen,dictationChoices,storyCheckSentences,understandTask,personalize,recordable,skillOf,isLetter,letterChoices,type Activity,type PlanDay} from '@/lib/plan';

import {FeedbackPanel} from '@/components/alif/learning-ui';
import {JoiningLesson} from '@/components/alif/joining-lesson';
import {Finished,ReviewSession,Top,useQueue,useRecord} from '@/components/alif/review-session';
import {SentenceReading} from '@/components/alif/sentence-reading';
import {LetterTrace} from '@/components/alif/letter-trace';
import {ClozeGame,ComposeGame,FormsGame,MistakeGame,PairsGame,gamesCopy,moreCopy} from '@/components/alif/practice-games';
import {buildPool} from '@/lib/joining';
export const Route=createFileRoute('/day/$n')({head:({params})=>({meta:[{title:`Day ${params.n} — Learn Urdu with Alif`},{name:'description',content:`Day ${params.n} of the Alif 3-month Urdu course.`},{property:'og:title',content:`Day ${params.n} — Learn Urdu with Alif`},{property:'og:description',content:'A short lesson, review, dictation and notebook work, one day at a time.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:DayPage});

const xp = {review:30,dictation:40,check:60,paper:10,story:20,build:30,understand:30,trace:20,forms:25,compose:25,pairs:25,cloze:25,mistake:25} as const;
type View = {kind:'overview'}|{kind:'testout'|'review'|'dictation'|'check'|'build'|'trace'|'forms'|'compose'|'pairs'|'cloze'|'mistake'}|{kind:'story';id:string}|{kind:'understand';id:string;part:number};
const useDayReward = () => {const{setProgress}=useProgress();return (task:string,n:number)=>setProgress(p=>awardDayTask(p,task,n));};
const toSentence = (it:Item):StorySentence => ({urdu:it.main,roman:it.sub,meaning:it.gloss});

function DayPage(){const{n}=Route.useParams();return <DaySwitch key={n} day={Number(n)}/>;}
function DaySwitch({day}:{day:number}){
 const{progress,setProgress,t}=useProgress();const d=planDay(day);const open=Boolean(progress.language&&d&&dayUnlocked(day,progress));const[view,setView]=useState<View>({kind:'overview'});const personal=useRef<{review?:Item[];dictation?:Item[]}>({});const reward=useDayReward();
 // Fetch narration for today's practice only once the day is open.
 useEffect(()=>{if(open&&d)void Promise.resolve().then(()=>prewarmUrduAudio(d.activities.flatMap(a=>'items' in a?a.items.map(it=>it.main):a.kind==='story'?storyCheckSentences(a.id).map(s=>s.urdu):[]))).catch(()=>{});},[open,d]);
 useEffect(()=>{const pop=()=>setView({kind:'overview'});window.addEventListener('popstate',pop);return ()=>window.removeEventListener('popstate',pop);},[]);
 if(!progress.language||!d||!open)return <div className="onboarding"><Mascot/><PageTitle title={t(!progress.language?copy.languageTitle:planCopy.locked)}/>{progress.language&&d?<Button asChild variant="learn"><Link to="/day/$n" params={{n:String(currentDay(progress))}}>{t(planCopy.dayOf(currentDay(progress)))}<ArrowRight/></Link></Button>:<Button asChild variant="learn"><Link to={!progress.language?'/welcome':'/learn'}>{t(copy.back)}<ArrowLeft/></Link></Button>}</div>;
 // Each activity sits on its own history entry: the browser or phone back button returns to the day, not past it.
 const openView=(v:View)=>{window.history.pushState({...window.history.state,alifActivity:true},'');setView(v);};
 const back=()=>{if(window.history.state?.alifActivity)window.history.back();else setView({kind:'overview'});};
 const items=(kind:'review'|'dictation'|'check')=>{const a=d?.activities.find(x=>x.kind===kind);return a&&'items' in a?a.items:undefined;};
// Chosen from the saved records when the activity opens, then fixed, so answering does not reshuffle it.
 const pick=(kind:'review'|'dictation')=>personal.current[kind]??=personalize(kind,items(kind)??[],progress.skills,localDate());
 type Game='build'|'trace'|'forms'|'compose'|'pairs'|'cloze'|'mistake';
 const finish=(task:Game)=>(finished:boolean)=>{if(finished)reward(dayTask(day,task),xp[task]);back();};
 // Paid when the finish screen appears (reward pays a task once), so closing the app there keeps it.
 const earn=(task:Game)=>()=>reward(dayTask(day,task),xp[task]);
 if(view.kind==='build'){const a=d.activities.find(x=>x.kind==='build');if(a&&'words' in a)return <JoiningLesson words={a.words.map(w=>buildPool.find(b=>b.glyph===w)!)} exit={finish('build')} complete={earn('build')}/>;}
 if(view.kind==='trace'){const a=d.activities.find(x=>x.kind==='trace');if(a&&'glyphs' in a)return <LetterTrace glyphs={a.glyphs} exit={finish('trace')} complete={earn('trace')}/>;}
 if(view.kind==='forms'){const a=d.activities.find(x=>x.kind==='forms');if(a&&'words' in a)return <FormsGame words={a.words} seed={day} exit={finish('forms')} complete={earn('forms')}/>;}
 if(view.kind==='compose'){const a=d.activities.find(x=>x.kind==='compose');if(a&&'items' in a)return <ComposeGame items={a.items} seed={day} exit={finish('compose')} complete={earn('compose')}/>;}
 for(const [k,G] of [['pairs',PairsGame],['cloze',ClozeGame],['mistake',MistakeGame]] as const)if(view.kind===k){const a=d.activities.find(x=>x.kind===k);if(a&&'items' in a)return <G items={a.items} seed={day} exit={finish(k)} complete={earn(k)}/>;}
 if(view.kind==='understand'){const{id,part}=view;return <SentenceReading storyId={id} part={part} exit={f=>{if(f)reward(understandTask(day,part),xp.understand);back();}} complete={()=>reward(understandTask(day,part),xp.understand)}/>;}
 if(view.kind==='testout')return <ReviewSession test items={testOutItems(day)} title={planCopy.testOut} subtitle={planCopy.testOutSub} onExit={back} finished={(n,first)=>{const ok=passedTestOut(first,n);
  return <Finished title={t(ok?planCopy.testOutPassed:planCopy.testOutNot)} detail={`${first} / ${n} ${t(planCopy.firstTry)}`} action={t(planCopy.backToDay)} earn={()=>{if(ok)setProgress(p=>testOutDay(p,day));}} onDone={back}/>;}}/>;
 if(view.kind==='review'&&items('review'))return <ReviewSession items={pick('review')} title={planCopy.review} subtitle={planCopy.reviewSub} onExit={back} finished={(n,first)=><Finished title={`${t(planCopy.review)} · ${t(planCopy.done)}`} detail={`${first} / ${n} ${t(planCopy.firstTry)} · +${xp.review} XP`} action={t(planCopy.backToDay)} earn={()=>reward(dayTask(day,'review'),xp.review)} onDone={()=>{reward(dayTask(day,'review'),xp.review);back();}}/>}/>;
 if(view.kind==='dictation'&&items('dictation'))return <DictationView day={day} items={pick('dictation')} onDone={back}/>;
 if(view.kind==='check'){const it=items('check');if(it)return <CheckView title={planCopy.check} task={dayTask(day,'check')} amount={xp.check} sentences={it.map(toSentence)} onDone={back}/>;}
 if(view.kind==='story')return <CheckView title={planCopy.storyCheck} task={dayTask(day,'story')} amount={xp.story} sentences={storyCheckSentences(view.id)} onDone={back}/>;
 return <Overview d={d} onOpen={openView}/>;
}

function Overview({d,onOpen}:{d:PlanDay;onOpen:(v:View)=>void}){
 const{progress,t}=useProgress();const reward=useDayReward();const complete=dayComplete(d.day,progress);const paperDone=progress.tasks.includes(dayTask(d.day,'paper'));
 const[celebrated,setCelebrated]=useState(complete);
 useEffect(()=>{if(complete&&!celebrated){setCelebrated(true);void celebrate();}},[complete,celebrated]);
 return <div className="lesson-container plan-day">
  <div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(copy.back)}><Link to="/learn"><ArrowLeft/></Link></Button><div className="progress-track"><span style={{width:`${Math.round(d.day/planDays*100)}%`}}/></div><strong>{d.day} / {planDays}</strong></div>
  <div className="plan-part-tag">{t(partInfo[d.part].title)}</div>
  <PageTitle title={t(planCopy.dayOf(d.day))} subtitle={t(dayTitle(d))}/>
  {!complete&&!personaOf(progress.learner).child&&testOutItems(d.day).length>=4&&<button type="button" className="test-out" onClick={()=>onOpen({kind:'testout'})}><FastForward size={16} aria-hidden="true"/><span><strong>{t(planCopy.testOutCta)}</strong><small>{t(planCopy.testOutSub)}</small></span></button>}
  <ol className="plan-activities">{(()=>{const next=d.activities.findIndex(a=>!activityDone(a,d.day,progress));return d.activities.map((a,k)=><ActivityRow key={k} a={a} d={d} next={k===next} onOpen={onOpen}/>);})()}</ol>
  <div className={`plan-paper ${paperDone?'done':''}`}><span className="plan-icon"><NotebookPen size={20}/></span><div><strong>{t(planCopy.notebook)}</strong><p>{t(d.paper)}</p>{!paperDone&&(progress.learner==='adult'?<Button variant="outline" size="sm" onClick={()=>reward(dayTask(d.day,'paper'),xp.paper)}><Check/>{t(planCopy.copiedNotebook)}</Button>:<ParentGate label={planCopy.sawNotebook} onPass={()=>reward(dayTask(d.day,'paper'),xp.paper)}/>)}</div>{paperDone&&<span className="plan-check"><Check size={18}/></span>}</div>
  {progress.learner!=='adult'&&<div className="plan-note"><Users size={18}/><div><strong>{t(planCopy.parents)}</strong><p>{t(parentNote(d))}</p></div></div>}
  {complete&&<div className="plan-complete"><CheckCircle2/><strong>{t(planCopy.dayDone)}</strong>{d.day<planDays?<Button asChild variant="learn"><Link to="/day/$n" params={{n:String(d.day+1)}}>{t(planCopy.nextDay)}<ArrowRight/></Link></Button>:<Button asChild variant="learn"><Link to="/certificate" search={{part:3}}>{t(copy.viewCertificate)}<ArrowRight/></Link></Button>}</div>}
 </div>;
}

function ActivityRow({a,d,next,onOpen}:{a:Activity;d:PlanDay;next:boolean;onOpen:(v:View)=>void}){
 const{progress,t}=useProgress();const done=activityDone(a,d.day,progress);
 const row=(icon:ReactNode,title:string,sub:string,action:ReactNode)=><li className={`plan-activity ${done?'done':''} ${next?'next':''}`} aria-current={next?'step':undefined}><span className="plan-icon">{done?<Check size={20}/>:icon}</span><div><strong>{title}</strong><p>{sub}</p></div>{action}</li>;
 if(a.kind==='lesson'){const info=dayInfo(a.lesson);const open=lessonOpen(a.lesson,progress);
  return row(<BookOpen size={20}/>,`${t(planCopy.lesson)} ${a.lesson}`,t(info.title),open?<Button asChild variant={done?'outline':'learn'} size="sm"><Link to="/lesson/$day" params={{day:String(a.lesson)}}>{t(done?planCopy.open:planCopy.start)}</Link></Button>:<Lock size={18}/>);}
 if(a.kind==='story'){const s=stories.find(x=>x.id===a.id);if(!s)return null;
  return row(<BookOpen size={20}/>,`${t(planCopy.story)} · ${s.titleUrdu}`,`${t(s.title)}. ${t(planCopy.storyCheckSub)}`,<div className="plan-actions"><Button asChild variant="outline" size="sm"><Link to="/story/$id" params={{id:s.id}}>{t(planCopy.read)}</Link></Button>{!done&&<Button variant="learn" size="sm" onClick={()=>onOpen({kind:'story',id:s.id})}>{t(planCopy.storyCheck)}</Button>}</div>);}
 if(a.kind==='understand'){const s=stories.find(x=>x.id===a.id);if(!s)return null;
  const parts=d.activities.filter(x=>x.kind==='understand').length;
  return row(<BookOpen size={20}/>,`${t(planCopy.understand)}${parts>1?` · ${a.part+1}/${parts}`:''}`,t(planCopy.understandSub),<Button variant={done?'outline':'learn'} size="sm" onClick={()=>onOpen({kind:'understand',id:s.id,part:a.part})}>{t(done?planCopy.open:planCopy.start)}</Button>);}
 if(a.kind==='trace')return row(<PenTool size={20}/>,t(planCopy.trace),t(planCopy.traceSub),<Button variant={done?'outline':'learn'} size="sm" onClick={()=>onOpen({kind:'trace'})}>{t(done?planCopy.open:planCopy.start)}</Button>);
 if(a.kind==='forms'||a.kind==='compose'||a.kind==='pairs'||a.kind==='cloze'||a.kind==='mistake'){const k=a.kind;return row({forms:<Shapes size={20}/>,compose:<Puzzle size={20}/>,pairs:<Link2 size={20}/>,cloze:<PenLine size={20}/>,mistake:<SearchCheck size={20}/>}[k],t(planCopy[k]),t({forms:gamesCopy.formsSub,compose:gamesCopy.composeSub,pairs:moreCopy.pairsSub,cloze:moreCopy.clozeSub,mistake:moreCopy.mistakeSub}[k]),<Button variant={done?'outline':'learn'} size="sm" onClick={()=>onOpen({kind:k})}>{t(done?planCopy.open:planCopy.start)}</Button>);}
 if(a.kind==='build')return row(<Link2 size={20}/>,`${t(planCopy.build)} · ${a.words.length}`,t(planCopy.buildSub),<Button variant={done?'outline':'learn'} size="sm" onClick={()=>onOpen({kind:'build'})}>{t(done?planCopy.open:planCopy.start)}</Button>);
 const meta={review:{icon:<RotateCcw size={20}/>,title:planCopy.review,sub:planCopy.reviewSub},dictation:{icon:<PenLine size={20}/>,title:planCopy.dictation,sub:planCopy.dictationSub},check:{icon:<GraduationCap size={20}/>,title:planCopy.check,sub:planCopy.checkSub}}[a.kind];
 return row(meta.icon,`${t(meta.title)} · ${a.items.length}`,t(meta.sub),<Button variant={done?'outline':'learn'} size="sm" onClick={()=>onOpen({kind:a.kind})}>{t(done?planCopy.open:planCopy.start)}</Button>);
}



// Dictation: hear the word, write it on paper, then pick the spelling you wrote. A grown-up checks the page at the end.
function DictationView({day,items,onDone}:{day:number;items:Item[];onDone:()=>void}){
 const{t}=useProgress();const reward=useDayReward();const record=useRecord('recall');const q=useQueue(items);const[written,setWritten]=useState(false);const[picked,setPicked]=useState<string|null>(null);const[missed,setMissed]=useState<string[]>([]);
 const item=q.current;
 if(!item)return <div className="onboarding"><Mascot/><PageTitle title={`${t(planCopy.dictation)} · ${t(planCopy.score(items.length-missed.length,items.length))}`} subtitle={t(planCopy.notebookCheck)}/><div lang="ur" className="dictation-review urdu" dir="rtl">{items.map(it=><span key={it.main} className={missed.includes(it.main)?'missed':''}>{it.main}</span>)}</div><ParentGate label={planCopy.checkedPage} onPass={()=>{reward(dayTask(day,'dictation'),xp.dictation);void celebrate();onDone();}}/><Button variant="ghost" onClick={onDone}>{t(planCopy.backToDay)}</Button></div>;
 const choices=dictationChoices(item.main,day+items.indexOf(item));const ok=picked===item.main;
 const next=()=>{record(item,ok);if(!ok&&!missed.includes(item.main))setMissed(m=>[...m,item.main]);q.answer(ok);setPicked(null);setWritten(false);};
 return <div className="lesson-container"><Top step={q.right} total={q.total} onBack={onDone}/><PageTitle title={t(planCopy.dictation)} subtitle={t(planCopy.dictationSub)}/>
  <div className="item-stage dictation-stage"><ListenButton text={item.main} variant="learn" size="lg" className="dictation-play" title={t(copy.listen)}>{t(planCopy.listenFirst)}</ListenButton>
   {!written?<><PenLine className="dictation-pen" size={34}/><p className="dictation-hint">{t(planCopy.writeIt)}</p><Button variant="secondary" onClick={()=>setWritten(true)}><Check/>{t(planCopy.iWroteIt)}</Button></>:<>
    <p className="dictation-hint">{t(planCopy.whichSpelling)}</p><div className="answers">{choices.map(c=><Button key={c} variant="outline" disabled={picked!==null} lang="ur" className={`answer-button urdu ${picked===c?(ok?'answer-correct':'answer-wrong'):''} ${picked!==null&&!ok&&c===item.main?'answer-correct':''}`} onClick={()=>setPicked(c)}>{c}</Button>)}</div>
    {picked!==null&&<FeedbackPanel good={ok}>{ok?t(copy.correct):t(planCopy.comesBack)}</FeedbackPanel>}</>}</div>
  <div className="lesson-actions"><span/>{picked!==null&&<Button variant="learn" onClick={next}>{t(copy.next)}<ArrowRight/></Button>}</div></div>;
}

// Read sentences aloud. Each passes on a perfect mic read, or when a grown-up answers the gate.
function CheckView({title,task,amount,sentences,onDone}:{title:Text;task:string;amount:number;sentences:StorySentence[];onDone:()=>void}){
 const{t}=useProgress();const reward=useDayReward();const[step,setStep]=useState(0);const[passed,setPassed]=useState(false);
 const sentence=sentences[step];
 if(!sentence)return <Finished title={`${t(title)} · ${t(planCopy.done)}`} detail={`${t(copy.earned)} +${amount} XP`} action={t(planCopy.backToDay)} earn={()=>reward(task,amount)} onDone={()=>{reward(task,amount);onDone();}}/>;
 const next=()=>{setPassed(false);setStep(v=>v+1);};
 return <div className="lesson-container"><Top step={step} total={sentences.length} onBack={onDone}/><PageTitle title={t(title)} subtitle={t(planCopy.checkSub)}/>
  <ReadAloudPractice key={step} sentence={sentence} revealMeaning onPerfect={()=>setPassed(true)} header={listening=><div className="check-header"><Mic size={16}/>{listening?t(copy.listening):`${step+1} / ${sentences.length}`}</div>}/>
  <div className="lesson-actions">{passed?<><span className="check-passed"><CheckCircle2/>{t(copy.correct)}</span><Button variant="learn" onClick={next}>{t(copy.next)}<ArrowRight/></Button></>:<ParentGate key={step} label={planCopy.grownUp} onPass={()=>setPassed(true)}/>}</div></div>;
}

