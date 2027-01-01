import {createContext,useContext,useEffect,useRef,useState,useSyncExternalStore,type ReactNode} from 'react';
import {toast} from 'sonner';
import {award,initialProgress,normalizeProgress,translate,text,type Language,type Progress,type Text} from './learning';
import {creditEarlierDays} from './plan';
import {initializeUrduAudio,subscribeUrduAudio,getUrduAudioStatus,getServerAudioStatus,playUrduAudio,stopUrduAudio,primeUrduRecording,reportAudioUnavailable} from './urdu-audio';
import {noteSpoken} from './pronunciation-report';
import {withheld} from './pronunciation';
import {pruneNarrationCache,requestUrduAudio,getCachedUrduUrl,cloudAudioFailed,cloudAudioReason,isCloudAudioLoading,subscribeCloudAudio,getCloudAudioRevision,getServerCloudAudioRevision} from './urdu-tts-client';
// Saved progress lives under one key, with a copy of the last good save beside it.
// Data that can't be read is never overwritten: it is set aside under its own key first.
export const progressKey='alif-progress-v1';
export const backupKey=`${progressKey}-backup`;
export const unreadablePrefix=`${progressKey}-unreadable-`;
type Loaded={progress:Progress|null;storageOk:boolean;restoredFromBackup:boolean};
const parse=(raw:string|null):Progress|null=>{if(!raw)return null;try{const value:unknown=JSON.parse(raw);return value&&typeof value==='object'?normalizeProgress(value):null;}catch{return null;}};
export function loadProgress(storage:Storage):Loaded {
 let raw:string|null;
 try{raw=storage.getItem(progressKey);const probe=`${progressKey}-probe`;storage.setItem(probe,'1');storage.removeItem(probe);}catch{return {progress:null,storageOk:false,restoredFromBackup:false};}
 const main=parse(raw);if(main)return {progress:main,storageOk:true,restoredFromBackup:false};
 // If the damaged copy can't be set aside, report storage as unusable so nothing overwrites it.
 if(raw){try{const kept=Object.keys(storage).some(k=>k.startsWith(unreadablePrefix)&&storage.getItem(k)===raw);if(!kept)storage.setItem(`${unreadablePrefix}${Date.now()}`,raw);}catch{return {progress:null,storageOk:false,restoredFromBackup:false};}}
 let backup:Progress|null=null;try{backup=parse(storage.getItem(backupKey));}catch{/* No backup to use. */}
 return {progress:backup,storageOk:true,restoredFromBackup:Boolean(raw&&backup)};
}
// Returns false when the browser refused to save.
// If storage is full, the narration cache (only ever a cache) is cleared and the save is tried once more.
export function saveProgress(storage:Storage,progress:Progress):boolean {
 const write=()=>{const json=JSON.stringify(progress);storage.setItem(progressKey,json);storage.setItem(backupKey,json);};
 try{write();return true;}catch{/* Possibly full: make room below. */}
 try{if(!pruneNarrationCache(storage,{all:true}))return false;write();return true;}catch{return false;}
}
const restoredMessage=text('Your saved progress was damaged, so Alif restored it from the last good copy.','आपकी सहेजी गई प्रगति खराब हो गई थी, इसलिए Alif ने उसे पिछली सही कॉपी से वापस ला दिया।','كان تقدّمك المحفوظ تالفًا، فاستعاده Alif من آخر نسخة سليمة.','তোমার সংরক্ষিত অগ্রগতি নষ্ট হয়ে গিয়েছিল, তাই Alif শেষ ঠিক কপি থেকে তা ফিরিয়ে এনেছে।','Tu progreso guardado estaba dañado, así que Alif lo recuperó de la última copia buena.','آپ کی محفوظ پیش رفت خراب ہو گئی تھی، اس لیے Alif نے اسے پچھلی درست کاپی سے بحال کر دیا۔');
const Context=createContext<{progress:Progress;ready:boolean;storageOk:boolean;setProgress:React.Dispatch<React.SetStateAction<Progress>>;t:(s:Text)=>string;language:Language;reward:(task:string,xp:number,day?:number)=>void}|null>(null);
export {Context as ProgressContext};
export function ProgressProvider({children}:{children:ReactNode}) {
 // Narration is fetched per lesson (see lesson.$day.tsx) or on tap, never for the whole course at load.
 useEffect(()=>{try{initializeUrduAudio();}catch{/* Narration is optional. */}},[]);
 const [progress,setProgress]=useState<Progress>(initialProgress);const [ready,setReady]=useState(false);const [storageOk,setStorageOk]=useState(true);const writable=useRef(false);
 // Learning still works in memory when storage is blocked; the shell warns that it won't be kept.
 useEffect(()=>{let loaded:Loaded;try{pruneNarrationCache(window.localStorage);}catch{/* Cache cleanup is optional. */}try{loaded=loadProgress(window.localStorage);}catch{loaded={progress:null,storageOk:false,restoredFromBackup:false};}
  if(loaded.progress)setProgress(creditEarlierDays(loaded.progress));writable.current=loaded.storageOk;setStorageOk(loaded.storageOk);setReady(true);
  if(loaded.restoredFromBackup){try{toast(translate(restoredMessage,loaded.progress?.language??'en'),{id:'progress-restored',duration:6000});}catch{/* Optional notice. */}}},[]);
 useEffect(()=>{if(!ready||!writable.current)return;let saved=false;try{saved=saveProgress(window.localStorage,progress);}catch{saved=false;}setStorageOk(saved);},[progress,ready]);
 const language=progress.language??'en';
 const reward=(task:string,xp:number,day?:number)=>setProgress(p=>award(p,task,xp,day));
 return <Context.Provider value={{progress,ready,storageOk,setProgress,t:s=>translate(s,language),language,reward}}>{children}</Context.Provider>;
}
export function useProgress(){const value=useContext(Context);if(!value)throw new Error('Progress provider missing');return value;}
export function useSpeech(){
 const {t}=useProgress();
 const audioStatus=useSyncExternalStore(subscribeUrduAudio,getUrduAudioStatus,getServerAudioStatus);
 useSyncExternalStore(subscribeCloudAudio,getCloudAudioRevision,getServerCloudAudioRevision);
 const attempt=useRef(0);
 useEffect(()=>{initializeUrduAudio();return ()=>{attempt.current++;stopUrduAudio();};},[]);
 const unavailableMessage=t(text("Audio isn't available on this device yet — real Urdu narration is coming soon.", 'इस डिवाइस पर अभी ऑडियो उपलब्ध नहीं है — असली उर्दू रिकॉर्डिंग जल्द आ रही है।', 'الصوت غير متاح على هذا الجهاز بعد — تسجيلات أردية حقيقية قادمة قريبًا.', 'এই ডিভাইসে অডিও এখনও উপলব্ধ নয় — আসল উর্দু রেকর্ডিং শীঘ্রই আসছে।', 'El audio aún no está disponible en este dispositivo — pronto habrá grabaciones reales en urdu.'));
 const loadingMessage=t(text('Audio voices are loading. Please tap Listen again in a moment.', 'आवाज़ें लोड हो रही हैं। थोड़ी देर में फिर सुनें पर टैप करें।', 'جارٍ تحميل الأصوات. اضغط على الاستماع مجددًا بعد قليل.', 'কণ্ঠ লোড হচ্ছে। একটু পরে আবার শুনুন চাপুন।', 'Las voces se están cargando. Vuelve a pulsar Escuchar en un momento.'));
 const notify=()=>{reportAudioUnavailable();try{toast(unavailableMessage,{id:'urdu-audio',duration:4500});}catch{/* Optional notification. */}};
  const fallback=(value:string)=>{
   try {
    const result=playUrduAudio(value.split('@')[0]!,undefined,notify); // a word@line key speaks the word
   if(result==='unavailable')notify();
   else if(result==='loading')toast(loadingMessage,{id:'urdu-audio',duration:3500});
   } catch {notify();}
 };
  // Cloud narration failed: say why, since the device voice that follows is often silent for Urdu.
  const cloudFailed=(value:string)=>{
   fallback(value);
   const status=cloudAudioReason(value);
   const message=status===401?t(text('Cloud narration needs the tester access code. Enter it under Practise → Tester access.','क्लाउड आवाज़ के लिए टेस्टर एक्सेस कोड चाहिए। अभ्यास → टेस्टर एक्सेस में डालें।','يتطلب الصوت السحابي رمز وصول المختبر. أدخله في التدريب ← وصول المختبر.','ক্লাউড অডিওর জন্য টেস্টার অ্যাক্সেস কোড লাগবে। অনুশীলন → টেস্টার অ্যাক্সেসে দিন।','La narración en la nube necesita el código de acceso de prueba. Introdúcelo en Practicar → Acceso de prueba.'))
    :status===429?t(text('The narration limit is reached for now. Please try again later.','अभी के लिए आवाज़ की सीमा पूरी हो गई। बाद में फिर कोशिश करें।','تم بلوغ حد الصوت حاليًا. حاول لاحقًا.','আপাতত অডিওর সীমা পূর্ণ। পরে আবার চেষ্টা করুন।','Se alcanzó el límite de narración por ahora. Inténtalo más tarde.'))
    :t(text(`Cloud narration failed (${status||'network'}). This device's own voice may not speak Urdu.`,`क्लाउड आवाज़ नहीं चली (${status||'नेटवर्क'})। इस डिवाइस की अपनी आवाज़ शायद उर्दू न बोले।`,`تعذّر الصوت السحابي (${status||'الشبكة'}). قد لا ينطق صوت الجهاز الأردية.`,`ক্লাউড অডিও চলেনি (${status||'নেটওয়ার্ক'})। এই ডিভাইসের নিজের কণ্ঠ হয়তো উর্দু বলে না।`,`Falló la narración en la nube (${status||'red'}). La voz del dispositivo quizá no hable urdu.`));
   try{toast.error(message,{id:'cloud-audio',duration:6000});}catch{/* Optional notification. */}
  };
  const speak=(value:string,audioUrl?:string)=>{
    if(withheld(value)){try{toast(t(heldCopy),{id:'urdu-audio',duration:4000});}catch{/* Optional notification. */}return;}
    noteSpoken(value);
    const id=++attempt.current;
    try {
    const cached=audioUrl??getCachedUrduUrl(value);
    if(cached){playUrduAudio(value,cached,()=>fallback(value));return;}
    if(cloudAudioFailed(value)){cloudFailed(value);return;}
    primeUrduRecording();
    void Promise.resolve().then(()=>requestUrduAudio(value)).then(url=>{
      if(id!==attempt.current)return;
      if(url)playUrduAudio(value,url,()=>fallback(value));
      else cloudFailed(value);
    }).catch(()=>{if(id===attempt.current)cloudFailed(value);});
    } catch {fallback(value);}
  };
  const audioUnavailable=(value:string)=>cloudAudioFailed(value)&&!getCachedUrduUrl(value)&&audioStatus==='unavailable';
  return {speak,isAudioLoading:isCloudAudioLoading,audioUnavailable,audioTitle:(value:string)=>audioUnavailable(value)?unavailableMessage:undefined};
}
const heldCopy=text('This recording is being checked by a native Urdu speaker. Read it from the letters for now.','यह रिकॉर्डिंग एक उर्दू भाषी जाँच रहे हैं। अभी इसे अक्षरों से पढ़ें।','يراجع متحدث أصلي للأردية هذا التسجيل. اقرأه من الحروف الآن.','এই রেকর্ডিংটি একজন উর্দুভাষী যাচাই করছেন। এখন অক্ষর দেখে পড়ো।','Un hablante nativo de urdu está revisando esta grabación. Por ahora, léela por sus letras.','یہ ریکارڈنگ ایک اہلِ زبان جانچ رہے ہیں۔ ابھی اسے حروف سے پڑھیں۔');
// A short buzz on touch devices for right and wrong answers (not for adults, never with reduced motion).
export function haptic(ok:boolean){try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('.app-shell')?.getAttribute('data-learner')==='adult')return;navigator.vibrate?.(ok?18:[30,40,30]);}catch{/* optional */}}
// Children get full confetti, teens a quick burst; adults a quiet finish (the completion screen's own check animation).
export async function celebrate(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const who=document.querySelector('.app-shell')?.getAttribute('data-learner');if(who==='adult')return;
 const {default:confetti}=await import('canvas-confetti');confetti(who==='teen'?{particleCount:45,spread:55,startVelocity:38,ticks:120,origin:{y:.7}}:{particleCount:90,spread:80,origin:{y:.65}});}
