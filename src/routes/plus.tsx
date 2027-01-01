import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useMemo,useState} from 'react';
import {ArrowLeft,BarChart3,BookOpenText,CalendarDays,Check,ClipboardCheck,FileText,Lock,Printer,Sparkles,Target,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {PageTitle,Logo} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {getBilling} from '@/components/alif/plan-card';
import {plusCopy as c} from '@/lib/plus-copy';
import {adaptiveSession,assessment,familyResults,letterStats,nameOf,weeklyReport,worksheetLines,type Question} from '@/lib/plus';
import {recordAttempt,type Level} from '@/lib/mastery';
import {copy,localDate,type Text} from '@/lib/learning';

type Tool='practice'|'insights'|'worksheets'|'report'|'test';
const toolIds:Tool[]=['practice','insights','worksheets','report','test'];
export const Route=createFileRoute('/plus')({head:()=>({meta:[{title:'Alif Plus tools — Alif'},{name:'robots',content:'noindex'}]}),component:Plus,
 validateSearch:(s:Record<string,unknown>):{tool?:Tool}=>toolIds.includes(s['tool'] as Tool)?{tool:s['tool'] as Tool}:{}});

const tools:{id:Tool;title:Text;sub:Text;icon:typeof Target}[]=[
 {id:'practice',title:c.practice,sub:c.practiceSub,icon:Target},{id:'insights',title:c.insights,sub:c.insightsSub,icon:BarChart3},
 {id:'worksheets',title:c.worksheets,sub:c.worksheetsSub,icon:FileText},{id:'report',title:c.report,sub:c.reportSub,icon:CalendarDays},
 {id:'test',title:c.test,sub:c.testSub,icon:ClipboardCheck}];

// shortcut: these tools run on the learner's own device data, so the premium check here is a client-side gate;
// anything served from the server (future original stories) must check the tier on the server.
function Plus(){
 const{t,progress}=useProgress();const{tool}=Route.useSearch();const[tier,setTier]=useState<string>();
 useEffect(()=>{void getBilling().then(b=>setTier(b.tier)).catch(()=>setTier('free'));},[]);
 if(!tier)return <p className="account-note">…</p>;
 const premium=tier==='premium';
 if(!premium||!tool)return <div className="plus-page"><PageTitle title={t(c.tools)} subtitle={t(c.sub)}/>
  <div className="plus-grid">{tools.map(x=>{const Icon=x.icon;const inner=<><Icon size={22} aria-hidden="true"/><strong>{t(x.title)}</strong><span>{t(x.sub)}</span>{!premium&&<em><Lock size={13} aria-hidden="true"/>{t(c.locked)}</em>}</>;
   return premium?<Link key={x.id} to="/plus" search={{tool:x.id}} className="plus-tool">{inner}</Link>:<div key={x.id} className="plus-tool locked">{inner}</div>;})}
   <div className="plus-tool locked"><BookOpenText size={22} aria-hidden="true"/><strong>{t(c.stories)}</strong><span>{t(c.storiesSoon)}</span></div></div>
  {!premium&&progress.learner==='adult'&&<Button asChild variant="learn" size="lg"><Link to="/premium"><Sparkles/>{t(c.seePlus)}</Link></Button>}
 </div>;
 return <div className="plus-page"><Link to="/plus" className="account-guest plus-back"><ArrowLeft size={15} aria-hidden="true"/>{t(c.back)}</Link>
  {tool==='practice'?<Practice/>:tool==='test'?<Assessment/>:tool==='insights'?<Insights/>:tool==='worksheets'?<Worksheets/>:<Report/>}</div>;
}

// One question at a time; the first answer is what counts and is recorded on the letter's mastery record.
function Quiz({questions,kind,onDone}:{questions:Question[];kind:'match'|'recall';onDone:(answers:Record<number,boolean>)=>void}){
 const{t,setProgress}=useProgress();const[i,setI]=useState(0);const[picked,setPicked]=useState<string|null>(null);const[answers,setAnswers]=useState<Record<number,boolean>>({});
 const q=questions[i]!;
 const pick=(o:string)=>{if(picked)return;setPicked(o);const right=o===q.glyph;setAnswers(a=>({...a,[i]:right}));
  setProgress(p=>({...p,skills:recordAttempt(p.skills,`letter:${q.glyph}`,{kind,wrong:right?0:1,hints:0},localDate())}));};
 const next=()=>{if(i+1>=questions.length)onDone(answers);else{setI(i+1);setPicked(null);}};
 return <div className="question-card plus-quiz"><p className="plus-count">{i+1} / {questions.length}</p>
  <h2>{t(q.kind==='name'?c.whichName:c.whichShape)}</h2>
  {q.kind==='name'?<div lang="ur" className="urdu plus-glyph">{q.glyph}</div>:<div className="plus-name">{nameOf(q.glyph)}</div>}
  <div className="answers">{q.options.map(o=>{const state=picked?(o===q.glyph?'answer-correct':o===picked?'answer-wrong':''):'';
   return <Button key={o} variant="outline" className={`answer-button ${q.kind==='shape'?'urdu':''} ${state}`} lang={q.kind==='shape'?'ur':undefined} aria-pressed={picked===o} onClick={()=>pick(o)}>{q.kind==='name'?nameOf(o):o}</Button>;})}</div>
  {picked&&<div className={`feedback ${picked===q.glyph?'good':''}`} role="status">{picked===q.glyph?<><Check size={16} aria-hidden="true"/> {t(c.right)}</>:<><X size={16} aria-hidden="true"/> {t(c.notQuite)} <span lang="ur" className="urdu">{q.glyph}</span> ({nameOf(q.glyph)})</>}</div>}
  {picked&&<Button variant="learn" size="lg" className="plus-next" onClick={next}>{t(c.next)}</Button>}
 </div>;
}

function Practice(){
 const{t,progress}=useProgress();const[seed,setSeed]=useState(()=>Date.now()%100000);const[result,setResult]=useState<number|null>(null);
 const qs=useMemo(()=>adaptiveSession(letterStats(progress.skills,localDate()),8,seed),[seed]); // eslint-disable-line react-hooks/exhaustive-deps
 return <><PageTitle title={t(c.practice)} subtitle={t(c.practiceSub)}/>
  {result===null?<Quiz key={seed} questions={qs} kind="match" onDone={a=>setResult(Object.values(a).filter(Boolean).length)}/>
   :<div className="plus-result"><p>{t(c.score)}: <strong>{result} / {qs.length}</strong></p><Button variant="learn" onClick={()=>{setResult(null);setSeed(s=>s+1);}}>{t(c.again)}</Button></div>}</>;
}

function Assessment(){
 const{t}=useProgress();const[seed,setSeed]=useState(()=>Date.now()%100000);const[answers,setAnswers]=useState<Record<number,boolean>|null>(null);
 const qs=useMemo(()=>assessment(seed),[seed]);
 const res=answers&&familyResults(qs,answers);
 return <><PageTitle title={t(c.test)} subtitle={t(c.testSub)}/>
  {!res?<Quiz key={seed} questions={qs} kind="recall" onDone={setAnswers}/>
   :<div className="plus-result"><p>{t(c.score)}: <strong>{Object.values(answers!).filter(Boolean).length} / {qs.length}</strong></p>
    <table className="admin-table"><thead><tr><th>{t(c.family)}</th><th>{t(c.score)}</th></tr></thead><tbody>{res.map(r=><tr key={r.family.join('')}><td lang="ur" className="urdu plus-family">{r.family.join(' ')}</td><td>{r.right} / {r.asked}</td></tr>)}</tbody></table>
    <Button variant="learn" onClick={()=>{setAnswers(null);setSeed(s=>s+1);}}>{t(c.again)}</Button></div>}</>;
}

const levelText:Record<Level,Text>={0:c.lvNew,1:c.lvLearning,2:c.lvFamiliar,3:c.lvMastered};
function Insights(){
 const{t,progress}=useProgress();const stats=letterStats(progress.skills,localDate());
 const weakest=stats.filter(s=>s.n>0&&s.level<3).sort((a,b)=>(a.accuracy??0)-(b.accuracy??0)||b.wrong-a.wrong).slice(0,6);
 return <><PageTitle title={t(c.insights)} subtitle={t(c.insightsSub)}/>
  <div className="admin-grid">{([0,1,2,3] as Level[]).map(l=><div className="admin-tile" key={l}><span>{t(levelText[l])}</span><strong>{stats.filter(s=>s.level===l).length}</strong></div>)}<div className="admin-tile"><span>{t(c.due)}</span><strong>{stats.filter(s=>s.due).length}</strong></div></div>
  <div className="plus-letters" role="list">{stats.map(s=><div role="listitem" key={s.glyph} className={`plus-letter lv${s.level}`} title={`${nameOf(s.glyph)}: ${t(levelText[s.level])}`}><span lang="ur" className="urdu">{s.glyph}</span><small>{s.accuracy===null?'—':`${Math.round(s.accuracy*100)}%`}</small><span className="sr-only">{nameOf(s.glyph)}, {t(levelText[s.level])}</span></div>)}</div>
  <p className="account-small">{t(c.accuracy)}</p>
  <h2 className="plus-h">{t(c.practiseThese)}</h2>
  {weakest.length?<><p lang="ur" className="urdu plus-weak">{weakest.map(s=>s.glyph).join('  ')}</p><Button asChild variant="learn"><Link to="/plus" search={{tool:'practice'}}>{t(c.practice)}</Link></Button></>:<p className="account-note">{t(c.nothingYet)}</p>}</>;
}

function Worksheets(){
 const{t,progress}=useProgress();const[input,setInput]=useState('');const lines=worksheetLines(input);
 const weak=()=>setInput(letterStats(progress.skills,localDate()).filter(s=>s.level<3).sort((a,b)=>(a.accuracy??-1)-(b.accuracy??-1)||b.wrong-a.wrong).slice(0,6).map(s=>s.glyph).join('\n'));
 return <><PageTitle title={t(c.worksheets)} subtitle={t(c.worksheetsSub)}/>
  <div className="worksheet-controls plus-controls"><label htmlFor="ws-words">{t(c.yourWords)}</label><textarea id="ws-words" dir="rtl" lang="ur" className="urdu plus-input" rows={4} value={input} onChange={e=>setInput(e.target.value)}/>
   <div className="account-actions"><Button variant="outline" onClick={weak}>{t(c.useWeak)}</Button><Button variant="learn" disabled={!lines.length} onClick={()=>window.print()}><Printer/>{t(c.print)}</Button></div></div>
  {lines.length>0&&<div className="worksheet-paper"><div className="worksheet-heading"><Logo/><div><h2>{t(c.worksheets)}</h2><p>{t(copy.trace)}</p></div></div><div className="worksheet-meta"><span>{t(copy.name)}: ____________________</span><span>{t(copy.date)}: ________________</span></div>
   {lines.map((w,i)=>{const n=w.length>3?2:6;return <div className="tracing-group" key={i}><div className="tracing-row" dir="rtl" style={{gridTemplateColumns:`repeat(${n},1fr)`}}>{Array.from({length:n},(_,j)=><span lang="ur" className="trace-letter urdu" key={j}>{w}</span>)}</div><div className="tracing-row" dir="rtl" style={{gridTemplateColumns:`repeat(${n},1fr)`}}>{Array.from({length:n},(_,j)=><span lang="ur" className="trace-letter urdu" key={j}>{j<n/2?w:''}</span>)}</div></div>;})}
   <div className="worksheet-bottom">Alif Plus — {t(copy.goal)}</div></div>}</>;
}

function Report(){
 const{t,progress}=useProgress();const r=weeklyReport(progress.skills,progress.dates,localDate());
 const row=(label:Text,items:{glyph:string;accuracy:number}[])=><div><h3 className="plus-h">{t(label)}</h3>{items.length?<ul className="plan-payments">{items.map(x=><li key={x.glyph}><span lang="ur" className="urdu">{x.glyph}</span><span>{nameOf(x.glyph)}</span><span>{Math.round(x.accuracy*100)}%</span></li>)}</ul>:<p className="account-small">—</p>}</div>;
 return <><PageTitle title={t(c.report)} subtitle={t(c.reportSub)}/>
  <div className="account-actions plus-controls"><Button variant="learn" onClick={()=>window.print()}><Printer/>{t(c.print)}</Button></div>
  <div className="worksheet-paper"><div className="worksheet-heading"><Logo/><div><h2>{t(c.report)}</h2><p>{t(c.weekOf)}: {r.start} – {r.end}</p></div></div>
   {r.answers===0?<p className="account-note">{t(c.nothingYet)}</p>:<>
    <div className="admin-grid plus-report"><div className="admin-tile"><span>{t(c.activeDays)}</span><strong>{r.activeDays} / 7</strong></div><div className="admin-tile"><span>{t(c.answers)}</span><strong>{r.answers}</strong></div><div className="admin-tile"><span>{t(c.accuracy)}</span><strong>{r.accuracy===null?'—':`${Math.round(r.accuracy*100)}%`}</strong></div><div className="admin-tile"><span>{t(copy.lessons)}</span><strong>{progress.completed.length}</strong></div></div>
    <div className="plus-two">{row(c.strongest,r.strongest)}{row(c.needsWork,r.needsWork)}</div></>}
   <div className="worksheet-bottom">Alif Plus — {t(copy.goal)}</div></div></>;
}
