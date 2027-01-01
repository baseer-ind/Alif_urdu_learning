import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {ArrowRight,CheckCircle2,CloudOff,Download,LogOut,Mail,ShieldCheck,Trash2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {PageTitle} from '@/components/alif/shell';
import {ParentGate} from '@/components/alif/parent-gate';
import {useProgress} from '@/lib/progress';
import {useAccount,post} from '@/lib/account';
import {accountCopy as c} from '@/lib/account-copy';
import {copy,streak} from '@/lib/learning';
import {curriculum} from '@/lib/curriculum';
import {PlanCard} from '@/components/alif/plan-card';

export const Route=createFileRoute('/account')({head:()=>({meta:[{title:'Your account — Alif'},{name:'robots',content:'noindex'}]}),component:AccountPage,
 validateSearch:(s:Record<string,unknown>):{error?:'google'|'adult';signed?:1}=>({...(s['error']==='google'||s['error']==='adult'?{error:s['error']}:{}),...(s['signed']===1||s['signed']==='1'?{signed:1 as const}:{})})});

function AccountPage(){
 const{progress,t}=useProgress();const acc=useAccount();const search=Route.useSearch();
 useEffect(()=>{if(!acc.status)void acc.refresh();},[acc.status,acc.refresh]);
 useEffect(()=>{if(search.signed)acc.signedIn();},[search.signed]); // eslint-disable-line react-hooks/exhaustive-deps
 const[passed,setPassed]=useState(false);const[removed,setRemoved]=useState(false);const needGate=(progress.learner==='child'||progress.learner==='teen')&&!passed;
 return <div className="account-page"><PageTitle title={t(c.title)} {...(acc.user?{}:{subtitle:t(c.why)})}/>
  {removed&&!acc.user&&<p className="account-note" role="status">{t(c.removed)}</p>}
  {!acc.status?<p className="account-note">…</p>:acc.user?<SignedIn onRemoved={()=>setRemoved(true)}/>:!acc.status.ready||(!acc.status.email&&!acc.status.google)?<p className="account-note"><CloudOff size={18} aria-hidden="true"/> {t(c.unavailable)}</p>
   :needGate?<div className="guardian-note"><ShieldCheck size={22} aria-hidden="true"/><div><p>{t(c.guardian)}</p><p className="account-small">{t(c.adultOnly)}</p><ParentGate label={c.grownUp} onPass={()=>setPassed(true)}/></div></div>
   :<SignIn {...(search.error?{error:search.error}:{})}/>}
  {!acc.user&&<Link to="/learn" className="account-guest">{t(c.guest)}<ArrowRight size={15} aria-hidden="true"/></Link>}
 </div>;
}

function SignIn({error}:{error?:'google'|'adult'}){
 const{t}=useProgress();const acc=useAccount();
 const[adult,setAdult]=useState(false);const[email,setEmail]=useState('');const[sent,setSent]=useState(false);const[code,setCode]=useState('');
 const[busy,setBusy]=useState(false);const[msg,setMsg]=useState<string|undefined>(error==='google'?t(c.errGoogle):error==='adult'?t(c.errAdult):undefined);
 const call=async(body:object)=>{setBusy(true);setMsg(undefined);try{const r=await post(body);const d=await r.json() as {error?:string;devCode?:string};if(!r.ok){setMsg(d.error);return null;}return d;}catch{setMsg(t(c.syncFailed));return null;}finally{setBusy(false);}};
 const send=async(e:React.FormEvent)=>{e.preventDefault();const d=await call({action:'code',email});if(d){setSent(true);if(d.devCode)setCode(d.devCode);}};
 const verify=async(e:React.FormEvent)=>{e.preventDefault();const d=await call({action:'verify',email,code,adult});if(d)acc.signedIn();};
 return <div className="account-card">
  <p className="account-small">{t(c.adultOnly)}</p>
  <label className="account-check"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)}/>{t(c.adultCheck)}</label>
  {acc.status?.google&&<><Button asChild variant="outline" size="lg" className="account-google" aria-disabled={!adult}><a href={`/api/auth/google/start?adult=${adult?1:0}`} onClick={e=>{if(!adult){e.preventDefault();setMsg(t(c.errAdult));}}}><GoogleMark/>{t(c.google)}</a></Button>{acc.status.email&&<p className="account-or">{t(c.or)}</p>}</>}
  {acc.status?.email&&(!sent?<form onSubmit={send} className="account-form"><label htmlFor="acc-email">{t(c.email)}</label><input id="acc-email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={e=>setEmail(e.target.value)}/><Button type="submit" variant="learn" size="lg" disabled={busy}><Mail/>{t(c.sendCode)}</Button></form>
   :<form onSubmit={verify} className="account-form"><label htmlFor="acc-code">{t(c.codeLabel)} <bdi dir="ltr">({email})</bdi></label><input id="acc-code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/><Button type="submit" variant="learn" size="lg" disabled={busy||code.length!==6}>{t(c.verify)}</Button><button type="button" className="account-link" onClick={()=>{setSent(false);setCode('');}}>{t(c.changeEmail)}</button></form>)}
  {msg&&<p className="account-error" role="alert">{msg}</p>}
  <p className="account-small">{t(c.recovery)}</p>
 </div>;
}

function SignedIn({onRemoved}:{onRemoved:()=>void}){
 const{t,progress}=useProgress();const acc=useAccount();const[confirm,setConfirm]=useState(false);const[busy,setBusy]=useState(false);
 return <><section className="account-card account-summary" aria-labelledby="acc-learning"><h2 id="acc-learning">{t(c.yourLearning)}</h2>
  <dl className="account-stats"><div><dt>{t(c.lessonsDone)}</dt><dd>{progress.completed.length}<small> / {curriculum.length}</small></dd></div><div><dt>{t(copy.streak)}</dt><dd>{streak(progress.dates)}</dd></div><div><dt>XP</dt><dd>{progress.xp}</dd></div><div><dt>{t(c.daysLearned)}</dt><dd>{progress.dates.length}</dd></div></dl>
  <Link to="/learn" className="account-guest">{t(c.continueLearning)}<ArrowRight size={15} aria-hidden="true"/></Link></section>
  <PlanCard/>
  <div className="account-card">
  <p className="account-who">{t(c.signedInAs)} <strong><bdi dir="ltr">{acc.user!.email}</bdi></strong></p>
  <p className={`account-sync ${acc.syncError?'bad':''}`} role="status">{acc.syncError?<><CloudOff size={16} aria-hidden="true"/>{t(c.syncFailed)}</>:acc.syncedAt?<><CheckCircle2 size={16} aria-hidden="true"/>{t(c.synced)}</>:'…'}</p>
  <div className="account-actions">
   <Button variant="outline" disabled={busy} onClick={async()=>{setBusy(true);await acc.sync();setBusy(false);}}>{t(c.syncNow)}</Button>
   <Button asChild variant="outline"><a href="/api/account?export=1" download="alif-account.json"><Download/>{t(c.download)}</a></Button>
   <Button variant="outline" onClick={()=>void acc.signOut(false)}><LogOut/>{t(c.signOut)}</Button>
   <Button variant="outline" onClick={()=>void acc.signOut(true)}>{t(c.signOutAll)}</Button>
  </div>
  {!confirm?<button type="button" className="account-danger" onClick={()=>setConfirm(true)}><Trash2 size={16} aria-hidden="true"/>{t(c.remove)}</button>
   :<div className="account-confirm" role="alertdialog" aria-label={t(c.remove)}><p>{t(c.removeConfirm)}</p><div className="account-actions"><Button variant="destructive" disabled={busy} onClick={async()=>{setBusy(true);setBusy(false);if(await acc.remove())onRemoved();}}>{t(c.removeYes)}</Button><Button variant="outline" onClick={()=>setConfirm(false)}>{t(c.cancel)}</Button></div></div>}
 </div></>;
}

const GoogleMark=()=><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>;
