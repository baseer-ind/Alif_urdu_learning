import {useEffect,useRef} from 'react';
import {toast} from 'sonner';
import {text,type Text} from './learning';

// One unfinished lesson is kept on this device, so a refresh or a closed tab picks up at the same step.
export const resumeKey='alif-lesson-resume';
const maxAge=14*24*60*60*1000;
type Saved={lesson:number;kind:string;saved:number;data:unknown};

export function loadResume<T>(lesson:number,kind:string,valid:(d:unknown)=>d is T):T|null{
 try{const s=JSON.parse(localStorage.getItem(resumeKey)??'null') as Saved|null;
  if(s&&s.lesson===lesson&&s.kind===kind&&Date.now()-s.saved<maxAge&&valid(s.data))return s.data;}catch{/* unreadable: start fresh */}
 return null;
}
export function saveResume(lesson:number,kind:string,data:unknown){try{localStorage.setItem(resumeKey,JSON.stringify({lesson,kind,saved:Date.now(),data}));}catch{/* storage optional */}}
export function clearResume(lesson:number){try{const s=JSON.parse(localStorage.getItem(resumeKey)??'null') as Saved|null;if(!s||s.lesson===lesson)localStorage.removeItem(resumeKey);}catch{/* storage optional */}}

export const resumedCopy:Text=text('Welcome back. You’re on the step where you left off.','फिर से स्वागत है। आप वहीं से आगे बढ़ रहे हैं जहाँ छोड़ा था।','مرحبًا بعودتك. أنت في الخطوة التي توقفت عندها.','আবার স্বাগতম। যেখানে থেমেছিলে, সেখান থেকেই চলছে।','Bienvenido de nuevo. Sigues en el paso donde lo dejaste.','خوش آمدید۔ آپ وہیں سے آگے بڑھ رہے ہیں جہاں چھوڑا تھا۔');

// Restores after mount (saved state is not known while the page renders on the server), then saves each change.
// `started` is false on the first step, so opening a lesson never overwrites a saved position before it is read.
export function useLessonResume<T>(o:{lesson:number;kind:string;state:T;started:boolean;off?:boolean;valid:(d:unknown)=>d is T;restore:(d:T)=>void;say:(x:Text)=>string}){
 const read=useRef(false);const opts=useRef(o);opts.current=o;
 useEffect(()=>{const{lesson,kind,valid,restore,say,off}=opts.current;if(off){read.current=true;return;}
  const d=loadResume(lesson,kind,valid);if(d){restore(d);try{toast(say(resumedCopy),{id:'lesson-resume',duration:3500});}catch{/* optional */}}
  read.current=true;},[]);
 const json=JSON.stringify(o.state);
 useEffect(()=>{const{lesson,kind,started,off}=opts.current;if(!read.current||off||!started)return;saveResume(lesson,kind,JSON.parse(json));},[json]);
}
