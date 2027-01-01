import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,Flame,Lightbulb,Pointer} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {ListenButton} from '@/components/alif/listen-button';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {useProgress,celebrate,haptic} from '@/lib/progress';
import {copy,localDate,personaOf,text,type Text} from '@/lib/learning';
import {stageOf,recordAttempt,type ExerciseKind,type Stage} from '@/lib/mastery';
import {choicesFor,planCopy,recordable,skillOf} from '@/lib/plan';
import type {Item} from '@/lib/curriculum';

// First answer per item per session goes into its mastery record (and so into personal revision).
export const useRecord = (kind:ExerciseKind) => {const{setProgress}=useProgress();const seen=useRef(new Set<string>());return (it:Item,ok:boolean)=>{if(!recordable(it)||seen.current.has(it.main))return;seen.current.add(it.main);setProgress(p=>({...p,skills:recordAttempt(p.skills,skillOf(it),{kind,wrong:ok?0:1,hints:0},localDate())}));};};
export function Top({step,total,onBack}:{step:number;total:number;onBack:()=>void}){const{t}=useProgress();return <div className="lesson-top"><Button variant="ghost" size="icon" aria-label={t(copy.back)} onClick={onBack}><ArrowLeft/></Button><div className="progress-track"><span style={{width:`${Math.round(step/total*100)}%`}}/></div><strong>{Math.min(step+1,total)} / {total}</strong></div>;}
// Wrong answers go to the back of the queue, so every item must be answered right once.
export function useQueue<T>(items:T[]){const[queue,setQueue]=useState(items);const[right,setRight]=useState(0);return{current:queue[0],right,total:items.length,answer:(ok:boolean)=>{if(ok)setRight(v=>v+1);setQueue(q=>ok?q.slice(1):[...q.slice(1),q[0]!]);}};}
// earn runs once when the finish screen appears: the reward is saved at genuine completion, even if the learner closes the app here.
// Instructions by learner type. Children: a pointing hand that shows the action. Teens: one plain line.
// Adults: folded away behind 'How it works', so the exercise comes first.
const howCopy=text('How it works','यह कैसे काम करता है','كيف يعمل','কীভাবে কাজ করে','Cómo funciona','یہ کیسے کام کرتا ہے');
export function Guide({text:copyText}:{text:Text}){const{t,progress}=useProgress();const p=personaOf(progress.learner);
 if(p.kind==='adult')return <details className="guide guide-adult"><summary>{t(howCopy)}</summary><p>{t(copyText)}</p></details>;
 return <p className={`guide ${p.child?'guide-child':''}`}>{p.child&&<Pointer size={20} aria-hidden="true" className="guide-hand"/>}{t(copyText)}</p>;}
const stageCopy={
 recognise:text('Recognise','पहचानें','تعرّف','চেনো','Reconoce','پہچانیں'),guided:text('Practise','अभ्यास','تدرّب','অনুশীলন','Practica','مشق'),
 recall:text('From memory','याद से','من الذاكرة','মনে থেকে','De memoria','یاد سے'),retain:text('Still remember?','अब भी याद है?','ما زلت تتذكر؟','এখনও মনে আছে?','¿Lo recuerdas?','اب بھی یاد ہے؟'),
 hint:text('Hint','संकेत','تلميح','ইঙ্গিত','Pista','اشارہ')};
export function Finished({title,detail,action,onDone,earn}:{title:string;detail?:string;action:string;onDone:()=>void;earn?:(()=>void)|undefined}){useEffect(()=>{earn?.();void celebrate();document.querySelector<HTMLElement>('.finished button')?.focus();},[]);return <div className="onboarding finished" role="status"><Mascot/><svg className="finish-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><PageTitle title={title}/>{detail&&<div className="result-xp">{detail}</div>}<Button variant="learn" size="lg" onClick={onDone}>{action}</Button></div>;}

// Read the letter, word or story line, then pick its meaning (a letter: its name). A right answer moves on by itself;
// a wrong one shows the answer, explains, and brings the item back later in the session.
// test: a test-out, every item at the recall stage with no hints, whatever its record says.
export function ReviewSession({items,title,subtitle,finished,onExit,test=false}:{items:Item[];title:Text;subtitle:Text;finished:(right:number,first:number)=>React.ReactNode;onExit:()=>void;test?:boolean}){
 const{t,progress,setProgress}=useProgress();const recorded=useRef(new Set<string>());const[hinted,setHinted]=useState(false);const q=useQueue(items);const[picked,setPicked]=useState<number|null>(null);const firstTry=useRef(new Set<string>());const missed=useRef(new Set<string>());const[streak,setStreak]=useState(0);const persona=personaOf(progress.learner);
 const[stages]=useState(()=>new Map<string,Stage>());// fixed per item for the session, so answering does not change the question
 const stage=(it:Item)=>{if(test)return 'recall';if(!stages.has(it.main))stages.set(it.main,stageOf(progress.skills?.[skillOf(it)]));return stages.get(it.main)!;};
 const item=q.current;const st=item?stage(item):'recognise';const reverse=st==='recall'||st==='retain';
 const options=item?order(item,[item,...choicesFor(item,items,reverse?3:2)]):[];const ok=picked!==null&&options[picked]===item;
 const pace=persona.pace;
 useEffect(()=>{if(!ok||!item)return;const id=setTimeout(()=>{q.answer(true);setPicked(null);},pace);return ()=>clearTimeout(id);},[ok,item]);// eslint-disable-line react-hooks/exhaustive-deps
 if(!item)return <>{finished(items.length,firstTry.current.size)}</>;
 const record=(it:Item,ok:boolean)=>{if(!recordable(it)||recorded.current.has(it.main))return;recorded.current.add(it.main);setProgress(p=>({...p,skills:recordAttempt(p.skills,skillOf(it),{kind:reverse?'recall':'match',wrong:ok?0:1,hints:hinted?1:0},localDate())}));};
 const pick=(i:number)=>{setPicked(i);setHinted(false);const right=options[i]===item;record(item,right);haptic(right);if(right&&!missed.current.has(item.main))firstTry.current.add(item.main);if(!right)missed.current.add(item.main);setStreak(v=>right?v+1:0);};
 return <div className="lesson-container review-session"><Top step={q.right} total={q.total} onBack={onExit}/><PageTitle title={t(title)}/>{(persona.child||streak<1)&&<Guide text={subtitle}/>}
  {persona.challenge&&streak>=3&&<span className="streak-chip" role="status"><Flame size={14} aria-hidden="true"/>{streak}</span>}
  <div className="question-card" key={item.main}><span className={`stage-chip stage-${st}`}>{t(stageCopy[st])}</span>
   {reverse?<p className="item-quiz-meaning">“{t(item.gloss)}”</p>:<div lang="ur" className={`item-quiz-main urdu ${/\s/.test(item.main)?'sentence':''}`}>{item.main}</div>}
   {!reverse&&item.sub&&!t(item.gloss).includes(item.sub)&&(st==='recognise'||hinted?<p className="item-quiz-roman">{item.sub}</p>:<Button variant="ghost" size="sm" className="hint-button" onClick={()=>setHinted(true)}><Lightbulb size={15} aria-hidden="true"/>{t(stageCopy.hint)}</Button>)}
   {(!reverse||picked!==null)&&<ListenButton text={item.main} variant="ghost" className="listen-pill" title={t(copy.listen)}>{t(planCopy.listenFirst)}</ListenButton>}
   <div className="answers answers-stack">{options.map((o,i)=><Button key={o.main} variant="outline" disabled={picked!==null} lang={reverse?'ur':undefined} className={`answer-button ${reverse?'urdu answer-urdu':'answer-text'} ${picked===i?(ok?'answer-correct':'answer-wrong'):''} ${picked!==null&&!ok&&o===item?'answer-correct':''}`} onClick={()=>pick(i)}>{reverse?o.main:t(o.gloss)}</Button>)}</div>
   {picked!==null&&!ok&&<FeedbackPanel good={false}>{t(planCopy.comesBack)}</FeedbackPanel>}</div>
  <div className="lesson-actions"><span/>{picked!==null&&!ok&&<Button variant="learn" onClick={()=>{q.answer(false);setPicked(null);}}>{t(copy.next)}</Button>}</div></div>;
}
// The answer's place among the choices, fixed per item so a returning item does not reveal itself by position.
function order(item:Item,opts:Item[]):Item[]{const k=[...item.main].reduce((h,c)=>h*33+c.charCodeAt(0),5)>>>0;const [first,...rest]=opts;const out=[...rest];out.splice(k%(rest.length+1),0,first!);return out;}
