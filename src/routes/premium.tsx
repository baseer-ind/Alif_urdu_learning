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
import {plusCopy as c} from '@/lib/plus-copy';
import type {Text} from '@/lib/learning';

export const Route=createFileRoute('/premium')({head:()=>({meta:[{title:'Alif Plus — Alif'},{name:'robots',content:'noindex'}]}),component:Premium});

type RzpOptions={key:string;subscription_id:string;name:string;description:string;theme:{color:string};handler:(r:{razorpay_payment_id:string;razorpay_subscription_id:string;razorpay_signature:string})=>void;modal:{ondismiss:()=>void}};
declare global{interface Window{Razorpay?:new(o:RzpOptions)=>{open():void}}}
const loadCheckout=()=>new Promise<void>((ok,fail)=>{if(window.Razorpay)return ok();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=()=>ok();s.onerror=()=>fail(new Error('checkout'));document.head.appendChild(s);});
const call=async(body:object)=>{const r=await fetch('/api/billing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});return {ok:r.ok,d:await r.json() as {error?:string;subscriptionId?:string;key?:string}};};

// Only what exists today, plus stories clearly marked as coming. Family profiles wait for a privacy review.
const perks:[Text,Text][]=[[c.practice,c.practiceSub],[c.insights,c.insightsSub],[c.worksheets,c.worksheetsSub],[c.report,c.reportSub],[c.test,c.testSub],[c.stories,c.storiesSoon]];

function Premium(){
 const{progress,t}=useProgress();const acc=useAccount();
 const[b,setB]=useState<Billing>();const[plan,setPlan]=useState<PlanCode>('plus-annual');const[busy,setBusy]=useState(false);const[msg,setMsg]=useState<string>();
 const[passed,setPassed]=useState(false);const child=progress.learner==='child'||progress.learner==='teen';
 useEffect(()=>{if(!acc.status)void acc.refresh();void getBilling().then(setB);},[]); // eslint-disable-line react-hooks/exhaustive-deps
 const buy=async()=>{setBusy(true);setMsg(undefined);
  try{const {ok,d}=await call({action:'subscribe',plan});if(!ok||!d.subscriptionId||!d.key){setMsg(d.error??t(c.failed));return;}
   await loadCheckout();
   new window.Razorpay!({key:d.key,subscription_id:d.subscriptionId,name:'Alif',description:t(plans[plan].period==='annual'?c.yearly:c.monthly),theme:{color:'#0f766e'},modal:{ondismiss:()=>setBusy(false)},
    handler:async r=>{const v=await call({action:'verify',paymentId:r.razorpay_payment_id,subscriptionId:r.razorpay_subscription_id,signature:r.razorpay_signature});const nb=await getBilling();setB(nb);setMsg(!v.ok?v.d.error??t(c.failed):nb.tier==='premium'?t(c.welcome):t(c.confirming));setBusy(false);}}).open();
  }catch{setMsg(t(c.failed));setBusy(false);}};
 const annualSaving=Math.round(100-plans['plus-annual'].amount/(plans['plus-monthly'].amount*12)*100);
 return <div className="premium-page"><PageTitle title={t(c.title)} subtitle={t(c.sub)}/>
  {b?.test&&b.open&&<p className="plan-test-banner">{t(c.testMode)}</p>}
  <ul className="premium-perks">{perks.map(([h,d])=><li key={h.en}><Check size={18} aria-hidden="true"/><span><strong>{t(h)}</strong> — {t(d)}</span></li>)}</ul>
  {!b?<p className="account-note">…</p>
   :b.tier==='premium'?<p className="account-note" role="status"><Sparkles size={18} aria-hidden="true"/> {t(c.youHave)} <Link to="/plus">{t(c.tools)}</Link></p>
   :!acc.user?<p className="account-note"><Link to="/account">{t(c.signInFirst)}</Link></p>
   :!b.open?<p className="account-note">{t(c.notYet)}</p>
   :child&&!passed?<div className="guardian-note"><ShieldCheck size={22} aria-hidden="true"/><div><p>{t(c.grownUps)}</p><ParentGate label={accountCopy.grownUp} onPass={()=>setPassed(true)}/></div></div>
   :<div className="premium-plans" role="radiogroup" aria-label={t(c.title)}>
     {(Object.keys(plans) as PlanCode[]).map(code=><button key={code} type="button" role="radio" aria-checked={plan===code} className={`premium-plan ${plan===code?'selected':''}`} onClick={()=>setPlan(code)}>
      <strong>{t(plans[code].period==='annual'?c.yearly:c.monthly)}</strong><span className="premium-price">{money(plans[code].amount,plans[code].currency)}<small>/{t(plans[code].period==='annual'?c.perYear:c.perMonth)}</small></span>
      {plans[code].period==='annual'&&<span className="premium-save">{t(c.save)} {annualSaving}%</span>}</button>)}
     <p className="account-small">{t(c.priceNote)}</p>
     <Button variant="learn" size="lg" disabled={busy} onClick={()=>void buy()}>{t(c.pay)}</Button>
    </div>}
  {msg&&<p className="account-note" role="status">{msg}</p>}
  <Link to="/learn" className="account-guest">{t(accountCopy.guest)}</Link>
 </div>;
}
