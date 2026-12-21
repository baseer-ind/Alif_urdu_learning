// Tester preview only: the access code that unlocks cloud narration and speech checking.
// The code is checked by the server on every paid speech request; this form only stores it on
// this device and asks the server whether it is accepted.
import {clearCloudAudioFailures} from '@/lib/urdu-tts-client';
import {resetCloudSttState} from '@/lib/urdu-stt-client';
import {useEffect,useState} from 'react';
import {KeyRound} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {accessKey,readAccess} from '@/lib/review';

type State='idle'|'checking'|'on'|'wrong'|'off'|'error';
const message:Record<State,string>={
 idle:'Cloud narration and speech checking need the tester access code.',
 checking:'Checking…',
 on:'Cloud speech is on for this device.',
 wrong:'That code was not accepted.',
 off:'This preview has no cloud speech keys yet. The app uses the phone’s own voice and recogniser.',
 error:'Could not reach the speech service. Try again.',
};

export function PreviewAccess(){
 const[code,setCode]=useState('');const[state,setState]=useState<State>('idle');
 const check=async(value:string)=>{
  if(!value){setState('idle');return;}
  setState('checking');
  try{
   const r=await fetch('/api/public/urdu-tts',{method:'POST',headers:{'Content-Type':'application/json','x-alif-access-key':value},body:JSON.stringify({text:'ا'})});
   if(r.ok){clearCloudAudioFailures();resetCloudSttState();}
   setState(r.ok?'on':r.status===401?'wrong':r.status===503?'off':'error');
  }catch{setState('error');}
 };
 useEffect(()=>{const saved=readAccess();setCode(saved);void check(saved);},[]);
 const save=(raw:string)=>{const value=raw.trim();try{value?localStorage.setItem(accessKey,value):localStorage.removeItem(accessKey);}catch{/* storage optional */}void check(value);};
 return <section className="preview-access" aria-labelledby="preview-access-title">
  <h2 id="preview-access-title"><KeyRound size={18} aria-hidden="true"/> Tester access</h2>
  <form onSubmit={e=>{e.preventDefault();save(code.trim());}}>
   <label htmlFor="preview-code" className="sr-only">Tester access code</label>
   <Input id="preview-code" type="password" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Tester access code" value={code} onChange={e=>setCode(e.target.value)}/>
   <Button type="submit" variant="learn">Save</Button>
  </form>
  <p role="status" className={`preview-access-state ${state}`}>{message[state]}</p>
  {state==='on'&&<a className="preview-access-link" href="/review/audio">Open the audio review panel</a>}
 </section>;
}
