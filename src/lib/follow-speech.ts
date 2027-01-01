// Continuous browser speech recognition for story Read along. Reports every word heard so far (interim
// included) and restarts when the browser ends a session on a pause, so a long page doesn't stall.
// Like the read-aloud exercise, some browsers send the audio to their own speech service; Alif gets text only.
interface Rec {lang:string;interimResults:boolean;continuous:boolean;onresult:((e:{results:ArrayLike<{isFinal:boolean;0:{transcript:string}}>})=>void)|null;onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void}
type W=Window&{SpeechRecognition?:new()=>Rec;webkitSpeechRecognition?:new()=>Rec};
const Ctor=()=>typeof window==='undefined'?undefined:((window as W).SpeechRecognition??(window as W).webkitSpeechRecognition);
export const followSupported=()=>Boolean(Ctor());

export type FollowFail='denied'|'unsupported'|'network';
export function startFollow(lang:'ur'|'en',onWords:(words:string[])=>void,onFail:(why:FollowFail)=>void):()=>void {
  const C=Ctor();if(!C){onFail('unsupported');return ()=>{};}
  let on=true,done:string[]=[],rec:Rec|null=null,code=lang==='ur'?'ur-PK':'en-US',fails=0;
  const split=(s:string)=>s.trim().split(/\s+/).filter(Boolean);
  const run=()=>{
    if(!on)return;
    const r=new C();rec=r;let heard:string[]=[];
    r.lang=code;r.continuous=true;r.interimResults=true;
    r.onresult=e=>{fails=0;heard=Array.from(e.results).flatMap(x=>split(x[0].transcript));onWords([...done,...heard]);};
    r.onerror=e=>{
      if(e.error==='language-not-supported'&&code==='ur-PK'){code='ur-IN';return;} // onend restarts in ur-IN
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){stop();onFail('denied');}
      else if(e.error==='language-not-supported'){stop();onFail('unsupported');}
      else if(e.error==='network'){stop();onFail('network');}
    };
    r.onend=()=>{done=[...done,...heard];if(!on)return;if(++fails>8){stop();onFail('network');return;}setTimeout(run,150);}; // no-speech / pause: listen again
    try{r.start();}catch{stop();onFail('unsupported');}
  };
  const stop=()=>{on=false;const r=rec;rec=null;if(r){r.onend=null;r.onerror=null;r.onresult=null;try{r.abort();}catch{/* already ended */}}};
  run();
  return stop;
}
