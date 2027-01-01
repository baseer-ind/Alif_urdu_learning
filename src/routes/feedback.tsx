import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,Check,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {currentDay} from '@/lib/plan';
import {reviewBuild} from '@/lib/review';
import {FeedbackEmail,mailCopy} from '@/components/alif/feedback-email';
import type {Text} from '@/lib/learning';
import {feedbackRoles,visibleSteps,childFaces,type Role,type Answers,type Step,type WordNote} from '@/lib/feedback-flow';
import {FC,roleCopy,Q,H,O,faces3,faces5,pick} from '@/lib/feedback-copy';

// Beta feedback: conversational, one question at a time, adapted per respondent. Questions and validation:
// lib/feedback-flow.ts; wording in six languages: lib/feedback-copy.ts; server: lib/feedback.server.ts.
export const Route=createFileRoute('/feedback')({head:()=>({meta:[{title:'Share your feedback — Alif'},{name:'robots',content:'noindex'}]}),component:Feedback});

export const draftKey='alif-feedback-draft-v1';
const kid=(r:Role)=>r==='child';
const faceEmoji5=['😣','😕','😐','🙂','🤩'],faceEmoji3=['😕','😐','😄'];
const daysBands=['1–5','6–15','16–30','31–60','61–90'];
const band=(d:number)=>d<=5?0:d<=15?1:d<=30?2:d<=60?3:4;
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch{return false;}};
const clearDraft=()=>{try{localStorage.removeItem(draftKey);}catch{/* nothing stored */}};

function cheer(role:Role,step:Step,a:Answers):Text{
 const v=Number(a[step.id]);
 if(step.kind==='scale'||step.kind==='nps'){const low=step.kind==='nps'?v<=6:v<=2;const hi=step.kind==='nps'?v>=9:v>=4;
  if(kid(role))return low?FC.kidLow:hi?FC.kidHigh:FC.kidMid;
  if(role==='teen')return low?FC.teenLow:hi?FC.teenHigh:FC.noted;
  return low?FC.adultLow:hi?FC.adultHigh:FC.thanks;}
 return kid(role)?FC.kidPick:role==='teen'?FC.noted:FC.thanks;
}

type Draft={role?:Role;answers:Answers;at:number;id:string;code?:string};
type SendState={busy:boolean;error?:Text|undefined};

function Feedback(){
 const{progress,t,language}=useProgress();
 const[draft,setDraft]=useState<Draft>({answers:{},at:0,id:''});
 const[resume,setResume]=useState<Draft|null>(null);
 const[phase,setPhase]=useState<'who'|'q'|'review'|'done'|'declined'>('who');
 const[dir,setDir]=useState<1|-1>(1);
 const[bubble,setBubble]=useState<Text|null>(null);
 const[send,setSend]=useState<SendState>({busy:false});
 const[codeMsg,setCodeMsg]=useState<Text|null>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const role=draft.role??'adult';
 const[invite,setInvite]=useState('');
 useEffect(()=>{try{const d=JSON.parse(localStorage.getItem(draftKey)??'null') as Draft|null;if(d?.role&&feedbackRoles.includes(d.role))setResume(d);}catch{/* no draft */}
  // Invite links carry ?invite=CODE: keep it for this visit and take it out of the address bar and history.
  const u=new URL(location.href),c=(u.searchParams.get('invite')??'').toUpperCase();if(/^[A-Z0-9-]{8,40}$/.test(c)){setInvite(c);u.searchParams.delete('invite');history.replaceState(history.state,'',u.pathname+u.search);}},[]);
 // Saved after every answer; removed only after the server confirms receipt, or when the person starts again.
 useEffect(()=>{if(draft.role&&phase!=='done'&&phase!=='declined')try{localStorage.setItem(draftKey,JSON.stringify(draft));}catch{/* still works in memory */}},[draft,phase]);
 const visible=useMemo(()=>visibleSteps(role,draft.answers),[role,draft.answers]);
 const at=Math.min(draft.at,visible.length-1);const step=visible[at]!;
 useEffect(()=>{heading.current?.focus();},[at,phase]);
 if(!reviewBuild)return <div className="fb fb-end"><h1 className="sr-only">{t(mailCopy.title)}</h1><Mascot className="fb-mascot"/><div className="hub-grid"><FeedbackEmail/></div><Button asChild variant="learn" size="lg"><Link to="/learn">{t(FC.toLearning)}</Link></Button></div>;

 const start=(r:Role)=>{setDraft({role:r,answers:{days:currentDay(progress)},at:0,id:crypto.randomUUID(),...(invite?{code:invite}:{})});setResume(null);setBubble(null);setDir(1);setPhase('q');};
 const go=(to:number,b:Text|null=null)=>{setDir(to<at?-1:1);setBubble(b);if(to>=visible.length){setPhase('review');return;}if(to<0){setPhase('who');return;}setDraft(d=>({...d,at:to}));};
 const answer=(v:unknown,advance=true)=>{const next={...draft.answers,[step.id]:v};setDraft(d=>({...d,answers:next}));
  if(step.id==='consent'&&v===false){clearDraft();setDraft({answers:{},at:0,id:''});setPhase('declined');return;}
  if(advance)window.setTimeout(()=>go(at+1,cheer(role,step,next)),reduced()?0:320);};

 const submit=async()=>{
  setSend({busy:true});
  const answers=Object.fromEntries(visible.filter(s=>!['consent','invite','handoff'].includes(s.kind)).map(s=>[s.id,draft.answers[s.id]]).filter(([,v])=>v!==undefined&&v!==''));
  let res:Response|null=null;
  try{res=await fetch('/api/public/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:draft.id,code:draft.code,role,lang:language,consent:draft.answers['consent']===true,answers})});}catch{/* offline */}
  const body=res?await res.json().catch(()=>null) as {ok?:boolean;error?:string}|null:null;
  if(res?.ok&&body?.ok){clearDraft();setSend({busy:false});setPhase('done');return;}
  if(body?.error==='code'||body?.error==='role'){setSend({busy:false});setCodeMsg(body.error==='role'?FC.codeRole:FC.codeBad);setDraft(d=>({...d,at:Math.max(0,visible.findIndex(s=>s.kind==='invite'))}));setPhase('q');return;}
  setSend({busy:false,error:res?.status===429?FC.failLimit:res?.status===400?FC.failInvalid:FC.failNet});
 };

 if(phase==='who')return <div className="fb" data-role="who">
  <div className="fb-top"><Button asChild variant="ghost" size="icon" aria-label={t(FC.close)}><Link to="/profile"><X/></Link></Button></div>
  <div className="fb-hello"><Mascot className="fb-mascot fb-bob"/><div className="fb-bubble" role="status">{t(FC.hello)}</div></div>
  {resume&&<div className="fb-resume"><p><strong>{t(FC.resumeQ)}</strong> {t(FC.resumeSub)}</p>
   <div className="fb-row"><Button onClick={()=>{setDraft(invite?{...resume,code:invite}:resume);setPhase('q');}}>{t(FC.continue)}</Button><Button variant="outline" onClick={()=>{setResume(null);clearDraft();}}>{t(FC.startAgain)}</Button></div></div>}
  <h1 ref={heading} tabIndex={-1} className="fb-q">{t(FC.who)}</h1>
  <div className="fb-cards" role="radiogroup" aria-label={t(FC.who)}>{feedbackRoles.map((r,i)=><button key={r} type="button" role="radio" aria-checked={draft.role===r} className="fb-card fb-stagger" style={{['--i' as string]:i}} onClick={()=>start(r)}>
   <span className="fb-emoji" aria-hidden>{roleCopy[r].emoji}</span><span><strong>{t(roleCopy[r].label)}</strong><small>{t(roleCopy[r].sub)}</small></span></button>)}</div>
  <p className="fb-note">{t(FC.note)} <Link to="/privacy">{t(FC.privacyLink)}</Link></p>
 </div>;

 if(phase==='declined')return <div className="fb fb-end" data-role={role}><Mascot className="fb-mascot"/><h1 ref={heading} tabIndex={-1} className="fb-q">{t(FC.declinedT)}</h1>
  <p className="fb-lead">{t(FC.declinedB)}</p><Button asChild variant="learn" size="lg"><Link to="/learn">{t(FC.toLearning)}</Link></Button></div>;

 if(phase==='review')return <Review role={role} answers={draft.answers} visible={visible} heading={heading} send={send}
  onEdit={i=>{setSend({busy:false});setPhase('q');setDraft(d=>({...d,at:i}));}} onSend={submit}/>;

 if(phase==='done')return <div className="fb fb-end" data-role={role}><Mascot className="fb-mascot fb-bob"/><h1 ref={heading} tabIndex={-1} className="fb-q">{t(kid(role)?FC.doneKid:FC.done)}</h1>
  <p className="fb-lead">{t(FC.doneB)}</p>
  <div className="fb-row"><Button asChild variant="learn" size="lg"><Link to="/learn">{t(FC.toLearning)}</Link></Button><Button variant="outline" size="lg" onClick={()=>{setDraft({answers:{},at:0,id:''});setPhase('who');}}>{t(FC.another)}</Button></div></div>;

 const value=draft.answers[step.id];
 const label=(v:string)=>{const x=O[step.id]?.[v];return x?t(x):v;};
 return <div className="fb" data-role={role}>
  <div className="lesson-top fb-top"><Button variant="ghost" size="icon" aria-label={t(FC.back)} onClick={()=>go(at-1)}><ArrowLeft/></Button>
   <div className="progress-track" role="progressbar" aria-label={t(FC.progress)} aria-valuemin={0} aria-valuemax={visible.length} aria-valuenow={at}><span style={{width:`${Math.round(at/visible.length*100)}%`}}/></div>
   <Button asChild variant="ghost" size="icon" aria-label={t(FC.close)}><Link to="/profile"><X/></Link></Button></div>
  <div className="fb-guide"><Mascot className={`fb-mascot-sm ${bubble?'fb-react':''}`} key={`m${at}`}/>{bubble&&<div className="fb-bubble fb-bubble-sm" role="status" key={`b${at}`}>{t(bubble)}</div>}</div>
  <section className={`fb-step ${dir<0?'fb-back':''}`} key={step.id} aria-labelledby="fb-q">
   <h1 id="fb-q" ref={heading} tabIndex={-1} className="fb-q">{t(pick(Q[step.id],role)!)}</h1>
   {pick(H[step.id],role)&&<p className="fb-hint">{t(pick(H[step.id],role)!)}</p>}
   {step.kind==='consent'&&<Consent role={role} onAnswer={answer}/>}
   {step.kind==='invite'&&<Invite role={role} value={draft.code??''} initial={codeMsg} onChange={c=>setDraft(d=>({...d,code:c}))} onDone={()=>go(at+1)}/>}
   {step.kind==='single'&&<div className="fb-cards" role="radiogroup" aria-labelledby="fb-q">{step.opts!.map((o,i)=><button key={o.v} type="button" role="radio" aria-checked={value===o.v} className={`fb-card fb-stagger ${value===o.v?'selected':''}`} style={{['--i' as string]:i}} onClick={()=>answer(o.v)}>
    <span className="fb-emoji" aria-hidden>{o.emoji}</span><strong>{label(o.v)}</strong>{value===o.v&&<Check className="fb-tick" aria-hidden/>}</button>)}</div>}
   {step.kind==='scale'&&<Faces role={role} value={value===undefined?undefined:String(value)} onPick={v=>answer(v)}/>}
   {step.kind==='multi'&&<Multi options={step.opts!.map(o=>({...o,label:label(o.v)}))} value={(value as string[]|undefined)??[]} max={kid(role)?8:step.max??3} optional={step.optional}
    onChange={v=>answer(v,false)} onDone={()=>go(at+1,cheer(role,step,draft.answers))}/>}
   {step.kind==='text'&&<FreeText value={(value as string|undefined)??''} optional={step.optional} onChange={v=>answer(v,false)} onDone={()=>go(at+1)}/>}
   {step.kind==='days'&&<Days value={Number(value??1)} onChange={v=>answer(v,false)} onDone={()=>go(at+1,FC.thanks)}/>}
   {step.kind==='nps'&&<Nps value={value as number|undefined} onPick={v=>answer(v)}/>}
   {step.kind==='words'&&<Words value={(value as WordNote[]|undefined)??[]} day={currentDay(progress)} onChange={v=>answer(v,false)} onDone={()=>go(at+1)}/>}
   {step.kind==='handoff'&&<div className="fb-handoff"><span className="fb-emoji-xl fb-bob" aria-hidden>📱</span><Button size="lg" onClick={()=>go(at+1,FC.helloAgain)}>{t(FC.grownUp)}</Button></div>}
  </section>
 </div>;
}

function Consent({role,onAnswer}:{role:Role;onAnswer:(v:boolean)=>void}){
 const{t}=useProgress();const minor=role==='child'||role==='teen'||role==='parent';
 return <div className="fb-consent">
  <ul className="fb-facts"><li>{t(FC.f1)}</li><li>{t(FC.f2)}</li><li>{t(FC.f3)}</li></ul>
  <div className="fb-cards">
   <button type="button" className="fb-card fb-yes" onClick={()=>onAnswer(true)}><span className="fb-emoji" aria-hidden>✅</span><span><strong>{t(minor?FC.yesMinor:FC.yesAdult)}</strong></span></button>
   <button type="button" className="fb-card" onClick={()=>onAnswer(false)}><span className="fb-emoji" aria-hidden>✋</span><span><strong>{t(FC.notYet)}</strong></span></button>
  </div></div>;
}

// The invitation code is what enforces consent: the server accepts each respondent type only with the matching code type.
function Invite({role,value,initial,onChange,onDone}:{role:Role;value:string;initial:Text|null;onChange:(v:string)=>void;onDone:()=>void}){
 const{t}=useProgress();const[busy,setBusy]=useState(false);const[msg,setMsg]=useState<Text|null>(initial);
 const valid=/^[A-Z0-9-]{8,40}$/.test(value);
 const check=async()=>{setBusy(true);setMsg(null);
  try{const res=await fetch('/api/public/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({check:true,code:value,role})});
   const b=await res.json().catch(()=>null) as {ok?:boolean;error?:string}|null;
   if(res.ok&&b?.ok){onDone();return;}
   if(b?.error==='role')setMsg(FC.codeRole);else if(b?.error==='code')setMsg(FC.codeBad);else{setMsg(FC.codeOffline);}
  }catch{setMsg(FC.codeOffline);}finally{setBusy(false);}};
 return <div className="fb-invite">
  <input className="fb-code" value={value} dir="ltr" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={40} aria-labelledby="fb-q" aria-describedby="fb-code-msg" placeholder="ALIF-XXXXXXXXXX"
   onChange={e=>{onChange(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g,''));setMsg(null);}} onKeyDown={e=>{if(e.key==='Enter'&&valid&&!busy)void check();}}/>
  <p id="fb-code-msg" className="fb-error" role="alert">{msg?t(msg):''}</p>
  <div className="fb-actions">{msg===FC.codeOffline?<Button size="lg" onClick={onDone}>{t(FC.continue)}</Button>
   :<Button size="lg" disabled={!valid||busy} onClick={()=>void check()}>{t(busy?FC.checking:FC.check)}</Button>}</div></div>;
}

function Faces({role,value,onPick}:{role:Role;value?:string|undefined;onPick:(v:string)=>void}){
 const{t}=useProgress();const big=kid(role);
 const options=big?childFaces.map((v,i)=>({v,emoji:faceEmoji3[i]!,label:t(faces3[i]!)})):faces5.map((l,i)=>({v:String(i+1),emoji:faceEmoji5[i]!,label:t(l)}));
 return <div className={`fb-faces ${big?'big':''}`} role="radiogroup" aria-labelledby="fb-q">{options.map((o,i)=><button key={o.v} type="button" role="radio" aria-checked={value===o.v} aria-label={o.label}
  className={`fb-face fb-stagger ${value===o.v?'selected':''}`} style={{['--i' as string]:i}} onClick={()=>onPick(o.v)}><span aria-hidden>{o.emoji}</span><small>{o.label}</small></button>)}</div>;
}

function Multi({options,value,max,optional,onChange,onDone}:{options:{v:string;emoji:string;label:string}[];value:string[];max:number;optional?:boolean|undefined;onChange:(v:string[])=>void;onDone:()=>void}){
 const{t}=useProgress();
 const flip=(v:string)=>onChange(value.includes(v)?value.filter(x=>x!==v):value.length<max?[...value,v]:value);
 return <><div className="fb-tiles">{options.map((o,i)=>{const on=value.includes(o.v);return <button key={o.v} type="button" aria-pressed={on} className={`fb-tile fb-stagger ${on?'selected':''}`} style={{['--i' as string]:i}} onClick={()=>flip(o.v)}>
  <span className="fb-emoji" aria-hidden>{o.emoji}</span><span>{o.label}</span>{on&&<Check className="fb-tick" aria-hidden/>}</button>;})}</div>
  <div className="fb-actions"><Button size="lg" disabled={!value.length&&!optional} onClick={onDone}>{t(value.length||!optional?FC.continue:FC.skip)}</Button></div></>;
}

function FreeText({value,optional,onChange,onDone}:{value:string;optional?:boolean|undefined;onChange:(v:string)=>void;onDone:()=>void}){
 const{t}=useProgress();
 return <><textarea className="fb-text" value={value} maxLength={500} rows={4} dir="auto" aria-labelledby="fb-q" placeholder={t(FC.textPh)} onChange={e=>onChange(e.target.value)}/>
  <p className="fb-count" aria-live="polite">{value.length}/500</p>
  <div className="fb-actions"><Button size="lg" disabled={!value.trim()&&!optional} onClick={onDone}>{t(value.trim()||!optional?FC.continue:FC.skip)}</Button></div></>;
}

function Days({value,onChange,onDone}:{value:number;onChange:(v:number)=>void;onDone:()=>void}){
 const{t}=useProgress();const day=t(FC.dayN).replace('{n}',String(value));
 return <div className="fb-days"><output className="fb-days-n" aria-live="polite"><strong>{day}</strong><small>{t(FC.of90)} · {daysBands[band(value)]}</small></output>
  <input type="range" min={1} max={90} value={value} aria-label={t(FC.daysLabel)} aria-valuetext={`${day} ${t(FC.of90)}`} onChange={e=>onChange(Number(e.target.value))}
   style={{['--p' as string]:`${(value-1)/89*100}%`}}/>
  <div className="fb-actions"><Button size="lg" onClick={onDone}>{t(FC.right)}</Button></div></div>;
}

function Nps({value,onPick}:{value?:number|undefined;onPick:(v:number)=>void}){
 const{t}=useProgress();
 return <div className="fb-nps"><div className="fb-nps-row" role="radiogroup" aria-labelledby="fb-q" dir="ltr">{Array.from({length:11},(_,n)=><button key={n} type="button" role="radio" aria-checked={value===n}
  className={`fb-nps-n ${value===n?'selected':''}`} onClick={()=>onPick(n)}>{n}</button>)}</div>
  <div className="fb-nps-ends" aria-hidden dir="ltr"><span>{t(FC.npsLow)}</span><span>{t(FC.npsHigh)}</span></div></div>;
}

function Words({value,day,onChange,onDone}:{value:WordNote[];day:number;onChange:(v:WordNote[])=>void;onDone:()=>void}){
 const{t}=useProgress();
 const[word,setWord]=useState('');const[where,setWhere]=useState(t(FC.dayN).replace('{n}',String(day)));
 const add=()=>{if(!word.trim())return;onChange([...value,{word:word.trim().slice(0,60),where:where.trim().slice(0,60)}].slice(0,10));setWord('');};
 return <div className="fb-words">
  {value.length>0&&<ul className="fb-chips">{value.map((w,i)=><li key={i}><span lang="ur" dir="auto">{w.word}</span><small dir="auto">{w.where}</small>
   <button type="button" aria-label={`${t(FC.remove)} ${w.word}`} onClick={()=>onChange(value.filter((_,j)=>j!==i))}><X size={14}/></button></li>)}</ul>}
  <div className="fb-word-form"><label><span>{t(FC.word)}</span><input value={word} dir="auto" maxLength={60} placeholder={t(FC.wordPh)} onChange={e=>setWord(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')add();}}/></label>
   <label><span>{t(FC.where)}</span><input value={where} dir="auto" maxLength={60} onChange={e=>setWhere(e.target.value)}/></label>
   <Button variant="outline" onClick={add} disabled={!word.trim()||value.length>=10}>{t(FC.addWord)}</Button></div>
  <div className="fb-actions"><Button size="lg" onClick={onDone}>{t(value.length?FC.continue:FC.noWords)}</Button></div></div>;
}

function Review({role,answers,visible,heading,send,onEdit,onSend}:{role:Role;answers:Answers;visible:Step[];heading:React.RefObject<HTMLHeadingElement|null>;send:SendState;onEdit:(i:number)=>void;onSend:()=>void}){
 const{t}=useProgress();
 const shown=visible.map((s,i)=>({s,i,v:answers[s.id]})).filter(x=>!['consent','invite','handoff'].includes(x.s.kind)&&x.v!==undefined&&x.v!==''&&!(Array.isArray(x.v)&&!x.v.length));
 const fmt=(s:Step,v:unknown)=>{
  if(s.kind==='scale'){const i=kid(role)?childFaces.indexOf(String(v)):Number(v)-1;return (kid(role)?faceEmoji3:faceEmoji5)[i]??String(v);}
  if(s.kind==='days')return t(FC.dayN).replace('{n}',String(v));
  if(s.kind==='words')return (v as WordNote[]).map(w=>w.word).join('، ');
  const l=(x:string)=>{const o=O[s.id]?.[x];return o?t(o):x;};
  return Array.isArray(v)?v.map(l).join(', '):l(String(v));};
 return <div className="fb" data-role={role}>
  <div className="fb-guide"><Mascot className="fb-mascot-sm fb-react"/><div className="fb-bubble fb-bubble-sm" role="status">{t(kid(role)?FC.reviewKid:FC.reviewOther)}</div></div>
  <h1 ref={heading} tabIndex={-1} className="fb-q">{t(FC.ready)}</h1>
  <ul className="fb-review">{shown.map(({s,i,v})=>{const q=t(pick(Q[s.id],role)!);return <li key={s.id}><button type="button" onClick={()=>onEdit(i)} aria-label={`${t(FC.edit)}: ${q}`}>
   <span>{q}</span><strong dir="auto">{fmt(s,v)}</strong></button></li>;})}</ul>
  <p className="fb-note">{t(FC.tapEdit)}</p>
  <div className="fb-actions">{send.error&&<p className="fb-error" role="alert">{t(send.error)}</p>}<Button size="lg" disabled={send.busy} onClick={onSend}>{t(send.busy?FC.sending:send.error?FC.tryAgain:FC.send)}</Button></div>
 </div>;
}
