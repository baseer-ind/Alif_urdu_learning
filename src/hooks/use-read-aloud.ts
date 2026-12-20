import {useEffect,useRef,useState} from 'react';
import {compareWords} from '@/lib/learning';
import {cloudSttSupported,startCloudRecognition} from '@/lib/urdu-stt-client';

interface Recognition {lang:string;interimResults:boolean;continuous:boolean;onresult:((e:{results:{isFinal:boolean;0:{transcript:string}}[]})=>void)|null;onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void;abort:()=>void;}
type SpeechWindow=Window&{SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
const browserRecognition=()=>{const w=window as SpeechWindow;return w.SpeechRecognition??w.webkitSpeechRecognition;};

// Shared by the original exercise and stories. Grades a reading two ways: cloud
// Google speech-to-text first (works on any device when the server key is set),
// falling back to the browser recognizer. Both feed one alignment path.
export function useReadAloud(urdu:string,onPerfect:()=>void,onPace?:()=>void) {
 const [transcript,setTranscript]=useState<string|null>(null);
 const [supported,setSupported]=useState<boolean|null>(null);
 const [listening,setListening]=useState(false);
 const [error,setError]=useState(false);
 const [detail,setDetail]=useState<string|null>(null); // diagnostic reason when the mic fails
 const ref=useRef<Recognition|null>(null);
 const cloud=useRef<{stop:()=>void;cancel:()=>void}|null>(null);
 const session=useRef(0); // bumps on every start, so late callbacks from an earlier session are ignored
 const active=useRef(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const clearTimer=()=>{if(timer.current){clearTimeout(timer.current);timer.current=null;}};
 const callback=useRef(onPerfect);callback.current=onPerfect;
 const pace=useRef(onPace);pace.current=onPace;
 useEffect(()=>{setSupported(cloudSttSupported()||Boolean(browserRecognition()));return()=>{active.current=false;clearTimer();cloud.current?.cancel();cloud.current=null;if(ref.current){ref.current.onend=null;ref.current.onerror=null;ref.current.onresult=null;ref.current.abort();}};},[]);

 // Shared scoring for whichever path produced the transcript.
 const score=(spoken:string)=>{setTranscript(spoken);const scored=compareWords(urdu,spoken);if(scored.score===scored.total&&scored.extras.length===0)callback.current();setListening(false);active.current=false;};

 // Browser Web Speech path: tries Pakistani then Indian Urdu, with a watchdog
 // so a device that lacks Urdu dictation can't sit on "listening" forever.
 const startBrowser=()=>{
  const Constructor=browserRecognition();
  if(!Constructor){setListening(false);active.current=false;setError(true);return;}
  let fellBack=false;let heard=false;
  const run=(lang:string)=>{
   const recognition=new Constructor();ref.current=recognition;recognition.lang=lang;recognition.interimResults=false;recognition.continuous=false;
   recognition.onresult=e=>{clearTimer();const spoken=Array.from(e.results).filter(r=>r.isFinal).map(r=>r[0].transcript).join(' ');heard=true;score(spoken);};
   recognition.onerror=e=>{clearTimer();if(e.error==='language-not-supported'&&lang==='ur-PK'){fellBack=true;recognition.onend=null;recognition.onerror=null;recognition.abort();run('ur-IN');return;}active.current=false;setListening(false);if(e.error!=='aborted')setError(true);};
   recognition.onend=()=>{if(fellBack&&lang==='ur-PK')return;clearTimer();setListening(false);if(active.current&&!heard)setError(true);active.current=false;};
   try{recognition.start();setListening(true);clearTimer();timer.current=setTimeout(()=>{if(active.current&&!heard){try{recognition.stop();}catch{/* stop may throw if already ended */}}},10000);}catch{clearTimer();setListening(false);active.current=false;setError(true);}
  };run('ur-PK');
 };

 // One session at a time: a new start ends any cloud upload or browser recognizer still running.
 const endSessions=()=>{session.current++;clearTimer();cloud.current?.cancel();cloud.current=null;if(ref.current){ref.current.onend=null;ref.current.onerror=null;ref.current.onresult=null;try{ref.current.abort();}catch{/* already ended */}ref.current=null;}};
 const start=()=>{
  endSessions();
  setTranscript(null);setError(false);setDetail(null);active.current=true;
  if(cloudSttSupported()){
   setListening(true);
   const id=session.current;let ended=false;const mine=()=>id===session.current;
   const handle=startCloudRecognition({
    onTranscript:text=>{if(!mine())return;ended=true;cloud.current=null;if(!active.current)return;if(!text.trim())setDetail('cloud reached the speech service but heard no words');score(text);},
    // The cloud recording has already released the microphone, so the browser recognizer can take it.
    onUnavailable:reason=>{if(!mine())return;ended=true;cloud.current=null;setDetail('cloud unavailable: '+reason);if(active.current)startBrowser();},
    onError:reason=>{if(!mine())return;ended=true;cloud.current=null;setDetail('cloud error: '+reason);active.current=false;setListening(false);setError(true);},
    onPace:()=>pace.current?.(),
   });
   // A handler can fire before startCloudRecognition returns; then there is no cloud session to keep.
   if(!ended)cloud.current=handle;
  }else{setDetail('cloud not supported on this browser');startBrowser();}
 };
 const stop=()=>{clearTimer();if(cloud.current){cloud.current.stop();return;}active.current=false;ref.current?.stop();setListening(false);};
 return {transcript,supported,listening,error,detail,start,stop,result:transcript===null?null:compareWords(urdu,transcript),words:compareWords(urdu,'').words};
}
