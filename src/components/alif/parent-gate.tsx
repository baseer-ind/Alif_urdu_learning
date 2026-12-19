import {useState} from 'react';
import {ShieldCheck} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {useProgress} from '@/lib/progress';
import {planCopy} from '@/lib/plan';
import type {Text} from '@/lib/learning';

// A small sum a young child is unlikely to answer, so a child can't sign off their own work.
export function ParentGate({label,onPass}:{label:Text;onPass:()=>void}){
 const{t}=useProgress();const[sum,setSum]=useState<[number,number]|null>(null);const[value,setValue]=useState('');const[wrong,setWrong]=useState(false);
 if(!sum)return <div className="parent-gate-wrap"><Button variant="outline" size="sm" className="parent-gate-open" onClick={()=>{setSum([12+Math.floor(Math.random()*40),15+Math.floor(Math.random()*40)]);setValue('');}}><ShieldCheck/>{t(label)}</Button>{wrong&&<p className="parent-gate-wrong">{t(planCopy.tryAgain)}</p>}</div>;
 const submit=()=>{if(Number(value)===sum[0]+sum[1])onPass();else{setWrong(true);setSum(null);}};
 return <form className="parent-gate" onSubmit={e=>{e.preventDefault();submit();}}><label htmlFor="parent-gate-answer">{t(planCopy.grownUpsOnly)} <strong dir="ltr">{sum[0]} + {sum[1]} = ?</strong></label><div className="parent-gate-row"><input id="parent-gate-answer" inputMode="numeric" autoComplete="off" value={value} onChange={e=>setValue(e.target.value.replace(/\D/g,'').slice(0,3))} className="parent-gate-input"/><Button type="submit" variant="learn" size="sm" disabled={!value}>{t(planCopy.confirm)}</Button></div></form>;
}
