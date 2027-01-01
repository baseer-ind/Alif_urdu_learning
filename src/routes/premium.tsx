import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {Check,ShieldCheck,Sparkles} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {PageTitle} from '@/components/alif/shell';
import {ParentGate} from '@/components/alif/parent-gate';
import {useProgress} from '@/lib/progress';
import {useAccount} from '@/lib/account';
import {accountCopy} from '@/lib/account-copy';
import {getBilling,type Billing} from '@/components/alif/plan-card';
import {money,plans,type PlanCode} from '@/lib/plans';

// shortcut: English only while Alif Plus is in admin-only test mode; translate before BILLING_MODE=live.
export const Route=createFileRoute('/premium')({head:()=>({meta:[{title:'Alif Plus — Alif'},{name:'robots',content:'noindex'}]}),component:Premium});

type RzpOptions={key:string;subscription_id:string;name:string;description:string;theme:{color:string};handler:(r:{razorpay_payment_id:string;razorpay_subscription_id:string;razorpay_signature:string})=>void;modal:{ondismiss:()=>void}};
declare global{interface Window{Razorpay?:new(o:RzpOptions)=>{open():void}}}
const loadCheckout=()=>new Promise<void>((ok,fail)=>{if(window.Razorpay)return ok();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=()=>ok();s.onerror=()=>fail(new Error('checkout'));document.head.appendChild(s);});
const call=async(body:object)=>{const r=await fetch('/api/billing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});return {ok:r.ok,d:await r.json() as {error?:string;subscriptionId?:string;key?:string}};};

const perks=['Progress insights: which letters and words need work, week by week','Custom printable worksheets from any letters and words you choose','New original Alif stories, written and illustrated by the Alif team','Family: up to four learners under one grown-up account (after a privacy review)'];

function Premium(){
 const{progress,t}=useProgress();const acc=useAccount();
 const[b,setB]=useState<Billing>();const[plan,setPlan]=useState<PlanCode>('plus-annual');const[busy,setBusy]=useState(false);const[msg,setMsg]=useState<string>();
 const[passed,setPassed]=useState(false);const child=progress.learner==='child'||progress.learner==='teen';
 useEffect(()=>{if(!acc.status)void acc.refresh();void getBilling().then(setB);},[]); // eslint-disable-line react-hooks/exhaustive-deps
 const buy=async()=>{setBusy(true);setMsg(undefined);
  try{const {ok,d}=await call({action:'subscribe',plan});if(!ok||!d.subscriptionId||!d.key){setMsg(d.error??'Something went wrong. Nothing was charged.');return;}
   await loadCheckout();
   new window.Razorpay!({key:d.key,subscription_id:d.subscriptionId,name:'Alif',description:plans[plan].label,theme:{color:'#0f766e'},modal:{ondismiss:()=>setBusy(false)},
    handler:async r=>{const v=await call({action:'verify',paymentId:r.razorpay_payment_id,subscriptionId:r.razorpay_subscription_id,signature:r.razorpay_signature});setMsg(v.ok?'Payment received. Welcome to Alif Plus! A receipt is on its way by email.':v.d.error);setB(await getBilling());setBusy(false);}}).open();
  }catch{setMsg('The payment page could not be opened. Check your connection; nothing was charged.');setBusy(false);}};
 const annualSaving=Math.round(100-plans['plus-annual'].amount/(plans['plus-monthly'].amount*12)*100);
 return <div className="premium-page"><PageTitle title="Alif Plus" subtitle="The whole course stays free. Alif Plus adds extra tools made by the Alif team."/>
  {b?.test&&b.open&&<p className="plan-test-banner">Test mode: use Razorpay test cards or UPI success@razorpay. No real money moves.</p>}
  <ul className="premium-perks">{perks.map(p=><li key={p}><Check size={18} aria-hidden="true"/>{p}</li>)}</ul>
  {!b?<p className="account-note">…</p>
   :b.tier==='premium'?<p className="account-note" role="status"><Sparkles size={18} aria-hidden="true"/> You have Alif Plus. Manage it on <Link to="/account">your account page</Link>.</p>
   :!acc.user?<p className="account-note">Alif Plus is for adults with an account. <Link to="/account">Sign in or create a free account</Link> first.</p>
   :!b.open?<p className="account-note">Alif Plus is not available yet. Everything in the course is free meanwhile.</p>
   :child&&!passed?<div className="guardian-note"><ShieldCheck size={22} aria-hidden="true"/><div><p>Plans and payments are for grown-ups.</p><ParentGate label={accountCopy.grownUp} onPass={()=>setPassed(true)}/></div></div>
   :<div className="premium-plans" role="radiogroup" aria-label="Choose a plan">
     {(Object.keys(plans) as PlanCode[]).map(code=><button key={code} type="button" role="radio" aria-checked={plan===code} className={`premium-plan ${plan===code?'selected':''}`} onClick={()=>setPlan(code)}>
      <strong>{plans[code].period==='annual'?'Yearly':'Monthly'}</strong><span className="premium-price">{money(plans[code].amount,plans[code].currency)}<small>/{plans[code].period==='annual'?'year':'month'}</small></span>
      {plans[code].period==='annual'&&<span className="premium-save">Save {annualSaving}%</span>}</button>)}
     <p className="account-small">Price includes tax. Renews automatically until you cancel; cancel any time on your account page and keep Plus until the period ends. You get a reminder before each renewal.</p>
     <Button variant="learn" size="lg" disabled={busy} onClick={()=>void buy()}>Continue to payment</Button>
    </div>}
  {msg&&<p className="account-note" role="status">{msg}</p>}
  <Link to="/" className="account-guest">{t(accountCopy.guest)}</Link>
 </div>;
}
