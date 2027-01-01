import {Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {Receipt,Sparkles} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {money,plans,type Tier} from '@/lib/plans';
import {useProgress} from '@/lib/progress';
import {plusCopy as c} from '@/lib/plus-copy';

export type Billing={tier:Tier;open:boolean;test?:boolean;key?:string;admin?:boolean;sub?:{plan:string;status:string;currentEnd:number|null;cancelAtEnd:boolean;test:boolean}|null;payments?:{id:string;amount:number;currency:string;status:string;refunded:number;created_at:number}[]};
export const getBilling=async():Promise<Billing>=>{const r=await fetch('/api/billing',{cache:'no-store'});return r.ok?await r.json() as Billing:{tier:'free',open:false};};
const date=(ms:number)=>new Date(ms).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});

// The plan section of the account page. Shows nothing at all while billing is closed and the learner has never paid.
export function PlanCard(){
 const{t}=useProgress();const[b,setB]=useState<Billing>();const[busy,setBusy]=useState(false);const[msg,setMsg]=useState<string>();
 useEffect(()=>{void getBilling().then(setB).catch(()=>{});},[]);
 if(!b||(!b.open&&!b.sub&&!b.payments?.length))return null;
 const cancel=async()=>{setBusy(true);setMsg(undefined);const r=await fetch('/api/billing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'cancel'})});const d=await r.json() as {error?:string};setMsg(r.ok?`${t(c.cancelledNote)} ${t(c.noMoreCharges)}`:d.error??t(c.failed));setB(await getBilling());setBusy(false);};
 const s=b.sub;
 return <section className="account-card plan-card" aria-labelledby="plan-h"><h2 id="plan-h"><Sparkles size={18} aria-hidden="true"/> {b.tier==='premium'?t(c.title):t(c.planFree)}{(s?.test||b.test)&&<span className="plan-test">{t(c.testMode)}</span>}</h2>
  {b.tier==='premium'&&s?<>
   <p>{t(plans[s.plan as keyof typeof plans]?.period==='annual'?c.yearly:c.monthly)}. {s.currentEnd?(s.cancelAtEnd||s.status==='cancelled'?`${t(c.ends)} ${date(s.currentEnd)}. ${t(c.noMoreCharges)}`:`${t(c.renews)} ${date(s.currentEnd)}.`):'…'}</p>
   <Button asChild variant="learn"><Link to="/plus">{t(c.tools)}</Link></Button>
   {!s.cancelAtEnd&&s.status!=='cancelled'&&<Button variant="outline" disabled={busy} onClick={()=>void cancel()}>{t(c.cancelRenewal)}</Button>}
  </>:<><p>{t(c.sub)}</p>{b.open&&<Button asChild variant="learn"><Link to="/premium">{t(c.seePlus)}</Link></Button>}</>}
  {msg&&<p className="account-note" role="status">{msg}</p>}
  {!!b.payments?.length&&<><h3>{t(c.payments)}</h3><ul className="plan-payments">{b.payments.map(p=><li key={p.id}><span>{date(p.created_at)}</span><span>{money(p.amount,p.currency)}{p.refunded?` (${t(c.refunded)} ${money(p.refunded,p.currency)})`:''}</span><a href={`/api/billing?receipt=${encodeURIComponent(p.id)}`} target="_blank" rel="noopener"><Receipt size={14} aria-hidden="true"/>{t(c.receipt)}</a></li>)}</ul></>}
 </section>;
}
