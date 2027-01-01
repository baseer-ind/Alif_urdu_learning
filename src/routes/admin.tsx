import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {PageTitle} from '@/components/alif/shell';
import {money} from '@/lib/plans';

// For accounts in ADMIN_EMAILS. The server returns counts only; this page never shows a learner's details.
export const Route=createFileRoute('/admin')({head:()=>({meta:[{title:'Admin — Alif'},{name:'robots',content:'noindex'}]}),component:Admin});
type Row=Record<string,number|string|null>;
type Stats={stats:{users:Row;learners:Row;subscriptions:Row[];revenue:Row[];premium:Row[];attention:Row};billing:{mode:string;test:boolean;webhook:boolean}};
const Tile=({label,value,note}:{label:string;value:number|string|null|undefined;note?:string})=><div className="admin-tile"><span>{label}</span><strong>{value??0}</strong>{note&&<small>{note}</small>}</div>;

function Admin(){
 const[d,setD]=useState<Stats|null|'denied'>(null);
 useEffect(()=>{void fetch('/api/admin',{cache:'no-store'}).then(async r=>setD(r.ok?await r.json() as Stats:'denied')).catch(()=>setD('denied'));},[]);
 if(d==='denied')return <div className="admin-page"><PageTitle title="Admin"/><p className="account-note">This page is for Alif administrators. <Link to="/account">Sign in</Link> with an admin account.</p></div>;
 if(!d)return <div className="admin-page"><PageTitle title="Admin"/><p className="account-note">…</p></div>;
 const {users:u,learners:l,subscriptions,revenue,premium,attention}=d.stats;
 return <div className="admin-page"><PageTitle title="Admin" subtitle={`Billing: ${d.billing.mode}${d.billing.test?' (test keys)':''} · webhook ${d.billing.webhook?'set':'not set'}. Guests (no account) are not counted here; see Cloudflare Web Analytics for visits.`}/>
  <h2>Accounts</h2><div className="admin-grid"><Tile label="Registered" value={u['total']}/><Tile label="New, 7 days" value={u['new7']}/><Tile label="New, 30 days" value={u['new30']}/><Tile label="Signed in with Google" value={u['google']}/></div>
  <h2>Learning</h2><div className="admin-grid"><Tile label="Active, 7 days" value={l['active7']} note="saved progress this week"/><Tile label="Active, 30 days" value={l['active30']}/><Tile label="Average lessons done" value={l['avgLessons']} note={`of ${l['synced']??0} accounts with progress`}/><Tile label="Past lesson 30" value={l['past30']}/></div>
  <h2>Subscriptions</h2>{subscriptions.length?<table className="admin-table"><thead><tr><th>Plan</th><th>Status</th><th>Mode</th><th>Count</th></tr></thead><tbody>{subscriptions.map((r,i)=><tr key={i}><td>{r['plan']}</td><td>{r['status']}</td><td>{r['test']?'test':'live'}</td><td>{r['n']}</td></tr>)}</tbody></table>:<p className="account-note">No subscriptions yet.</p>}
  <h2>Revenue</h2><div className="admin-grid">{premium.map((r,i)=><Tile key={i} label={`Paying members${r['test']?' (test)':''}`} value={r['n']} note={`monthly recurring ${money(Number(r['mrr']??0),'INR')}`}/>)}{revenue.map((r,i)=><Tile key={'r'+i} label={`Net received${r['test']?' (test)':''}`} value={money(Number(r['net']??0),String(r['currency']))} note={`30 days: ${money(Number(r['net30']??0),String(r['currency']))} · refunded ${money(Number(r['refunded']??0),String(r['currency']))} · ${r['payments']} payments`}/>)}{Number(attention['duplicatesUnrefunded'])>0&&<Tile label="Duplicate payments to refund" value={attention['duplicatesUnrefunded']} note="refund these in the Razorpay dashboard"/>}{!revenue.length&&!premium.length&&<Tile label="Revenue" value="—" note="no payments yet"/>}</div>
 <Reconcile/></div>;
}
function Reconcile(){const[m,setM]=useState<string>();return <p className="account-small"><button type="button" className="account-link" onClick={async()=>{setM('…');const r=await fetch('/api/admin',{method:'POST',headers:{'content-type':'application/json'},body:'{"action":"reconcile"}'});const d=await r.json() as {checked?:number;failed?:number;error?:string};setM(d.error??`Checked ${d.checked} subscriptions with Razorpay; ${d.failed} could not be reached.`);}}>Check all subscriptions with Razorpay</button> {m}</p>;}
