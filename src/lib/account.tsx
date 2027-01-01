import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {useProgress} from '@/lib/progress';
import {mergeProgress,forAccount} from '@/lib/progress-merge';
import type {Progress} from '@/lib/learning';

type Status={ready:boolean;email:boolean;google:boolean};
type User={email:string;google:boolean;createdAt:number};
type Account={status?:Status|undefined;user:User|null;syncedAt?:number|undefined;syncError?:boolean;loaded:boolean;
 refresh:()=>Promise<void>;sync:()=>Promise<void>;signOut:(everywhere:boolean)=>Promise<void>;remove:()=>Promise<boolean>;signedIn:()=>void};
const Ctx=createContext<Account|null>(null);
// Set on this device after signing in: guests never contact the account server at all.
const signedKey='alif-account';
const flag=(on:boolean)=>{try{if(on)localStorage.setItem(signedKey,'1');else localStorage.removeItem(signedKey);}catch{/* storage optional */}};
const flagged=()=>{try{return localStorage.getItem(signedKey)==='1';}catch{return false;}};
export const post=(body:object)=>fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'same-origin'});

// Keeps this device and the account in step: on sign-in (the guest's progress is merged in, nothing is lost),
// on every visit, and a few seconds after any change. The server merges too, so two devices never overwrite each other.
export function AccountProvider({children}:{children:ReactNode}){
 const{progress,ready,setProgress}=useProgress();
 const[status,setStatus]=useState<Status>();const[user,setUser]=useState<User|null>(null);const[loaded,setLoaded]=useState(false);
 const[syncedAt,setSyncedAt]=useState<number>();const[syncError,setSyncError]=useState(false);
 const last=useRef('');const latest=useRef<Progress>(progress);latest.current=progress;
 const sync=useCallback(async()=>{
  const sent=JSON.stringify(forAccount(latest.current));
  try{const r=await post({action:'sync',progress:JSON.parse(sent)});
   if(r.status===401){flag(false);setUser(null);return;}
   if(!r.ok)throw new Error(String(r.status));
   const {progress:merged}=await r.json() as {progress:Progress};
   last.current=JSON.stringify(forAccount(mergeProgress(latest.current,merged)));
   setProgress(cur=>mergeProgress(cur,merged));setSyncedAt(Date.now());setSyncError(false);
  }catch{setSyncError(true);}
 },[setProgress]);
 const refresh=useCallback(async()=>{
  try{const r=await fetch('/api/account',{credentials:'same-origin'});const d=await r.json() as {status:Status;user:User|null};
   setStatus(d.status);setUser(d.user);flag(Boolean(d.user));if(d.user)await sync();}catch{/* offline: keep learning locally */}
  setLoaded(true);
 },[sync]);
 useEffect(()=>{if(ready&&flagged())void refresh();else if(ready)setLoaded(true);},[ready,refresh]);
 // A change is sent 4 s after it settles, and when the page is hidden.
 useEffect(()=>{if(!user||!ready)return;const now=JSON.stringify(forAccount(progress));if(now===last.current)return;
  const id=setTimeout(()=>void sync(),4000);return()=>clearTimeout(id);},[progress,user,ready,sync]);
 useEffect(()=>{if(!user)return;const h=()=>{if(document.visibilityState==='hidden'&&JSON.stringify(forAccount(latest.current))!==last.current)void fetch('/api/account',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'sync',progress:forAccount(latest.current)})});};
  document.addEventListener('visibilitychange',h);return()=>document.removeEventListener('visibilitychange',h);},[user]);
 const signOut=async(everywhere:boolean)=>{if(JSON.stringify(forAccount(latest.current))!==last.current)await sync();await post({action:everywhere?'signout-all':'signout'});flag(false);setUser(null);setSyncedAt(undefined);};
 const remove=async()=>{const r=await fetch('/api/account',{method:'DELETE',credentials:'same-origin'});if(!r.ok)return false;flag(false);setUser(null);setSyncedAt(undefined);return true;};
 const signedIn=()=>{flag(true);void refresh();};
 return <Ctx.Provider value={{status,user,loaded,syncedAt,syncError,refresh,sync,signOut,remove,signedIn}}>{children}</Ctx.Provider>;
}
export function useAccount(){const v=useContext(Ctx);if(!v)throw new Error('Account provider missing');return v;}
