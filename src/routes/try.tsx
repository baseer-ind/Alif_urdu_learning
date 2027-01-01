import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {LetterLesson} from '@/components/alif/letter-lesson';
import {Sandbox} from '@/components/alif/learning-journey';
import {JourneyContext} from '@/lib/journey-context';
import {dayDef} from '@/lib/curriculum';
import {useProgress} from '@/lib/progress';
import {text,totalLessons} from '@/lib/learning';

// The sample lesson from the website: the real first letter lesson, run on a throwaway copy of progress
// (no account, no onboarding, nothing saved), so a visitor can try Alif before deciding anything.
export const Route=createFileRoute('/try')({head:()=>({meta:[{title:'Try a sample lesson — Alif'},{name:'description',content:'Try the first lesson of Alif’s free Urdu course: meet the letters, hear them and find them. No sign-up.'}]}),component:Try});

const c={
 done:text('That was Alif’s first lesson','यह Alif का पहला पाठ था','كان هذا أول درس في Alif','এটাই ছিল Alif-এর প্রথম পাঠ','Esa fue la primera lección de Alif','یہ Alif کا پہلا سبق تھا'),
 doneSub:text(`The course has ${totalLessons} lessons like this, from letters to complete stories. It is free, and you don’t need an account.`,`कोर्स में ऐसे ${totalLessons} पाठ हैं, अक्षरों से पूरी कहानियों तक। यह मुफ़्त है, और खाते की ज़रूरत नहीं।`,`في الدورة ${totalLessons} درسًا مثل هذا، من الحروف إلى قصص كاملة. إنها مجانية، ولا تحتاج إلى حساب.`,`কোর্সে এমন ${totalLessons}টি পাঠ আছে, অক্ষর থেকে পুরো গল্প পর্যন্ত। এটি বিনামূল্যে, অ্যাকাউন্ট লাগে না।`,`El curso tiene ${totalLessons} lecciones como esta, de las letras a cuentos completos. Es gratis y no necesitas cuenta.`,`کورس میں ایسے ${totalLessons} سبق ہیں، حروف سے پوری کہانیوں تک۔ یہ مفت ہے، اور اکاؤنٹ کی ضرورت نہیں۔`),
 start:text('Start learning free','मुफ़्त में सीखना शुरू करें','ابدأ التعلّم مجانًا','বিনামূল্যে শেখা শুরু করুন','Empieza gratis','مفت سیکھنا شروع کریں'),
 site:text('Back to the Alif website','Alif वेबसाइट पर वापस','العودة إلى موقع Alif','Alif ওয়েবসাইটে ফিরুন','Volver al sitio de Alif','Alif ویب سائٹ پر واپس'),
 title:text('Sample lesson: meet the first letters','नमूना पाठ: पहले अक्षरों से मिलें','درس تجريبي: تعرّف على الحروف الأولى','নমুনা পাঠ: প্রথম অক্ষরগুলোর সঙ্গে পরিচয়','Lección de muestra: conoce las primeras letras','نمونے کا سبق: پہلے حروف سے ملیں'),
 next:text('Finish','पूरा करें','إنهاء','শেষ করুন','Terminar','مکمل کریں'),
};

function Try(){
 const{t}=useProgress();const[done,setDone]=useState(false);const def=dayDef(1);
 if(done||def?.kind!=='letters')return <div className="onboarding try-done"><Mascot/><PageTitle title={t(c.done)} subtitle={t(c.doneSub)}/>
  <Button asChild variant="learn" size="lg"><Link to="/welcome">{t(c.start)}<ArrowRight/></Link></Button>
  <Link to="/" className="account-guest">{t(c.site)}</Link></div>;
 return <><h1 className="sr-only">{t(c.title)}</h1><Sandbox><JourneyContext.Provider value={{letters:[],words:[],home:true,next:{label:t(c.next),go:()=>setDone(true)},log:()=>{}}}>
  <LetterLesson day={1} indices={def.letters}/>
 </JourneyContext.Provider></Sandbox></>;
}
