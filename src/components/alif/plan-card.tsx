import {Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {Receipt,Sparkles} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {money,plans,type Tier} from '@/lib/plans';

// shortcut: English only while Alif Plus is in admin-only test mode; translate into the six languages before BILLING_MODE=live.
export type Billing={tier:Tier;open:boolean;test?:boolean;key?:string;admin?:boolean;sub?:{plan:string;period:string;status:string;currentEnd:number|null;cancelAtEnd:boolean;test:boolean}|null;payments?:{id:string;amount:number;currency:string;status:string;refunded:number;created_at:number}[]};
export const getBilling=async():Promise<Billing>=>{const r=await fetch('/api/billing',{cache:'no-store'});return r.ok?await r.json() as Billing:{tier:'free',open:false};};
const date=(ms:number)=>new Date(ms).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});

// The plan section of the account page. Shows nothing at all while billing is closed and the learner has never paid.
export function PlanCard(){
 const[b,setB]=useState<Billing>();const[busy,setBusy]=useState(false);const[msg,setMsg]=useState<string>();
 useEffect(()=>{void getBilling().then(setB).catch(()=>{});},[]);
 if(!b||(!b.open&&!b.sub&&!b.payments?.length))return null;
 const cancel=async()=>{setBusy(true);setMsg(undefined);const r=await fetch('/api/billing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'cancel'})});const d=await r.json() as {error?:string};setMsg(r.ok?'Cancelled. You keep Alif Plus until the end of the period you paid for, and you will not be charged again.':d.error);setB(await getBilling());setBusy(false);};
 const s=b.sub;
 return <section className="account-card plan-card" aria-labelledby="plan-h"><h2 id="plan-h"><Sparkles size={18} aria-hidden="true"/> {b.tier==='premium'?'Alif Plus':'Your plan: Free'}{(s?.test||b.test)&&<span className="plan-test">Test mode</span>}</h2>
  {b.tier==='premium'&&s?<>
   <p>{plans[s.plan as keyof typeof plans]?.label??s.plan}. {s.currentEnd?(s.cancelAtEnd||s.status==='cancelled'?`Ends on ${date(s.currentEnd)}; you will not be charged again.`:`Renews on ${date(s.currentEnd)}.`):'Starting…'}</p>
   {!s.cancelAtEnd&&s.status!=='cancelled'&&<Button variant="outline" disabled={busy} onClick={()=>void cancel()}>Cancel renewal</Button>}
  </>:<><p>The whole course stays free. Alif Plus adds extra tools made by the Alif team.</p>{b.open&&<Button asChild variant="learn"><Link to="/premium">See Alif Plus</Link></Button>}</>}
  {msg&&<p className="account-note" role="status">{msg}</p>}
  {!!b.payments?.length&&<><h3>Payments</h3><ul className="plan-payments">{b.payments.map(p=><li key={p.id}><span>{date(p.created_at)}</span><span>{money(p.amount,p.currency)}{p.refunded?` (refunded ${money(p.refunded,p.currency)})`:''}</span><a href={`/api/billing?receipt=${encodeURIComponent(p.id)}`} target="_blank" rel="noopener"><Receipt size={14} aria-hidden="true"/>Receipt</a></li>)}</ul></>}
 </section>;
}
