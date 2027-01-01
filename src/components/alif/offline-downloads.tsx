import {useEffect,useRef,useState} from 'react';
import {Check,CloudDownload,Trash2} from 'lucide-react';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {useProgress} from '@/lib/progress';
import {text} from '@/lib/learning';
import {partInfo,type Part} from '@/lib/plan';
import {sectionIds,planSection,storedCount,download,remove,type Plan,type SectionId} from '@/lib/offline-sections';

const c={
 title:text('Study offline','ऑफ़लाइन पढ़ें','الدراسة دون اتصال','অফলাইনে পড়ো','Estudia sin conexión','آف لائن پڑھیں'),
 sub:text('Download a part of the course with its recordings, then learn without a connection.','पाठ्यक्रम का एक भाग उसकी रिकॉर्डिंग के साथ डाउनलोड करें, फिर बिना इंटरनेट के सीखें।','نزّل جزءًا من الدورة مع تسجيلاته، ثم تعلّم دون اتصال.','কোর্সের একটি অংশ রেকর্ডিংসহ ডাউনলোড করো, তারপর ইন্টারনেট ছাড়াই শেখো।','Descarga una parte del curso con sus grabaciones y aprende sin conexión.','کورس کا ایک حصہ اس کی ریکارڈنگ کے ساتھ ڈاؤن لوڈ کریں، پھر انٹرنیٹ کے بغیر سیکھیں۔'),
 stories:text('All stories','सभी कहानियाँ','كل القصص','সব গল্প','Todos los cuentos','سب کہانیاں'),
 get:text('Download','डाउनलोड','تنزيل','ডাউনলোড','Descargar','ڈاؤن لوڈ'),
 done:text('On this device','इस डिवाइस पर','على هذا الجهاز','এই ডিভাইসে','En este dispositivo','اس ڈیوائس پر'),
 remove:text('Remove','हटाएँ','إزالة','সরাও','Quitar','ہٹائیں'),
 partly:text('Partly downloaded','आंशिक रूप से डाउनलोड','تنزيل جزئي','আংশিক ডাউনলোড','Descarga parcial','جزوی ڈاؤن لوڈ'),
 failed:text('Some files did not download. Try again on a better connection.','कुछ फ़ाइलें डाउनलोड नहीं हुईं। बेहतर कनेक्शन पर फिर कोशिश करें।','لم تُنزَّل بعض الملفات. حاول مجددًا باتصال أفضل.','কিছু ফাইল ডাউনলোড হয়নি। ভালো সংযোগে আবার চেষ্টা করো।','Algunos archivos no se descargaron. Inténtalo con mejor conexión.','کچھ فائلیں ڈاؤن لوڈ نہیں ہوئیں۔ بہتر کنکشن پر دوبارہ کوشش کریں۔'),
 used:(mb:string)=>text(`Alif uses about ${mb} MB on this device.`,`Alif इस डिवाइस पर लगभग ${mb} MB लेता है।`,`يستخدم Alif نحو ${mb} ميغابايت على هذا الجهاز.`,`Alif এই ডিভাইসে প্রায় ${mb} MB নেয়।`,`Alif usa unos ${mb} MB en este dispositivo.`,`Alif اس ڈیوائس پر تقریباً ${mb} MB استعمال کرتا ہے۔`),
};
const mb=(b:number)=>(b/1_000_000).toFixed(b<10_000_000?1:0);

export function OfflineDownloads(){
 const{t}=useProgress();const[plans,setPlans]=useState<Partial<Record<SectionId,Plan>>>({});const[stored,setStored]=useState<Partial<Record<SectionId,number>>>({});
 const[busy,setBusy]=useState<{id:SectionId;done:number;total:number}|null>(null);const[used,setUsed]=useState<number|null>(null);const[supported,setSupported]=useState(false);const stop=useRef<AbortController|null>(null);
 const refresh=async(ps:Partial<Record<SectionId,Plan>>)=>{const counts:Partial<Record<SectionId,number>>={};for(const id of sectionIds){const p=ps[id];if(p)counts[id]=await storedCount(p);}setStored(counts);
  const e=await navigator.storage?.estimate?.().catch(()=>undefined);setUsed(e?.usage??null);};
 useEffect(()=>{if(!('caches' in window)||!('serviceWorker' in navigator))return;setSupported(true);let live=true;
  void Promise.all(sectionIds.map(planSection)).then(list=>{if(!live)return;const ps=Object.fromEntries(list.map(p=>[p.id,p]));setPlans(ps);void refresh(ps);}).catch(()=>setSupported(false));
  return ()=>{live=false;stop.current?.abort();};},[]);
 if(!supported)return null;
 const total=(p:Plan)=>p.pages.length+p.audio.length;
 const get=async(p:Plan)=>{stop.current=new AbortController();setBusy({id:p.id,done:0,total:total(p)});void navigator.storage?.persist?.();
  const failed=await download(p,(done,n)=>setBusy({id:p.id,done,total:n}),stop.current.signal);setBusy(null);if(failed)toast.error(t(c.failed));await refresh(plans);};
 const drop=async(p:Plan)=>{await remove(p,sectionIds.filter(id=>id!==p.id&&plans[id]&&stored[id]===total(plans[id]!)).map(id=>plans[id]!));await refresh(plans);};
 return <section className="profile-section offline-section"><h2>{t(c.title)}</h2><p className="onboarding-note">{t(c.sub)}</p>
  <ul className="offline-list">{sectionIds.map(id=>{const p=plans[id];const have=stored[id]??0;const full=!!p&&have===total(p);const now=busy?.id===id?busy:null;
   const name=id==='stories'?t(c.stories):t(partInfo[Number(id.slice(5)) as Part].title);
   return <li key={id} className={`offline-row ${full?'is-done':''}`}><div className="offline-info"><strong>{name}</strong>
     <span>{p?`${mb(p.bytes)} MB`:'…'}{full?<> · <Check size={13} aria-hidden="true"/> {t(c.done)}</>:p&&have>total(p)/5&&!now?<> · {t(c.partly)}</>:null}</span>
     {now&&<div className="offline-bar" role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={now.total} aria-valuenow={now.done}><span style={{width:`${Math.round(now.done/now.total*100)}%`}}/></div>}</div>
    {full?<Button variant="ghost" size="sm" onClick={()=>void drop(p)}><Trash2 aria-hidden="true"/>{t(c.remove)}</Button>
     :<Button variant="outline" size="sm" disabled={!p||!!busy} onClick={()=>p&&void get(p)}><CloudDownload aria-hidden="true"/>{now?`${Math.round(now.done/now.total*100)}%`:t(c.get)}</Button>}</li>;})}</ul>
  {used!==null&&<p className="offline-used">{t(c.used(mb(used)))}</p>}</section>;
}
