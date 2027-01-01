import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {Finished,ReviewSession} from '@/components/alif/review-session';
import {useProgress} from '@/lib/progress';
import {localDate,personaOf,text,copy} from '@/lib/learning';
import {awardDayTask,challengeQueue,currentDay,isLetter,planCopy,revisionQueue} from '@/lib/plan';

const T={title:text('Revise','दोहराएँ','مراجعة','ঝালাই','Repasar','دہرائیں'),
 sub:text('The things you are about to forget, and the ones that tripped you up.','जो आप भूलने वाले हैं, और जिनमें आप अटके।','ما أوشكت أن تنساه، وما تعثّرت فيه.','যা ভুলে যাওয়ার মুখে, আর যেগুলোতে আটকেছিলে।','Lo que estás a punto de olvidar y lo que te costó.','جو آپ بھولنے والے ہیں، اور جن میں آپ اٹکے۔'),
 none:text('Nothing to revise right now','अभी कुछ दोहराना नहीं है','لا شيء للمراجعة الآن','এখন ঝালাই করার কিছু নেই','Nada que repasar ahora','ابھی دہرانے کو کچھ نہیں'),
 noneSub:text('Everything you have learned is fresh. Carry on with today’s plan.','आपका सीखा सब ताज़ा है। आज की योजना जारी रखें।','كل ما تعلّمته حاضر في ذهنك. تابع خطة اليوم.','যা শিখেছ সব মনে আছে। আজকের পরিকল্পনা চালিয়ে যাও।','Todo lo aprendido está fresco. Sigue con el plan de hoy.','آپ کا سیکھا سب تازہ ہے۔ آج کا منصوبہ جاری رکھیں۔'),
 challenge:text('Skill challenge','कौशल चुनौती','تحدّي المهارة','দক্ষতার চ্যালেঞ্জ','Desafío','مہارت کا چیلنج'),
 challengeSub:text('Nothing is due. Prove the things you nearly know, and they count as mastered sooner.','कुछ भी बाकी नहीं। जो लगभग आता है उसे साबित करें, वह जल्दी पक्का माना जाएगा।','لا شيء مستحق. أثبت ما تكاد تتقنه فيُحسب متقنًا أسرع.','কিছু বাকি নেই। যা প্রায় জানো তা প্রমাণ করো, তাড়াতাড়ি আয়ত্ত ধরা হবে।','No hay nada pendiente. Demuestra lo que casi dominas y contará antes como dominado.','کچھ باقی نہیں۔ جو تقریباً آتا ہے اسے ثابت کریں، وہ جلد پکا مانا جائے گا۔'),
 today:text('Go to today','आज पर जाएँ','إلى اليوم','আজকের দিনে যাও','Ir a hoy','آج پر جائیں')};
export const Route=createFileRoute('/revise')({head:()=>({meta:[{title:'Revise — Alif'}]}),component:Revise});

// A short session built from the learner's own records: due items first, then weak ones. XP once a day, so repeating it earns nothing.
// Saved progress loads after the first render: build the session only once it is there.
function Revise(){const{ready}=useProgress();return ready?<Session/>:null;}
function Session(){const{progress,setProgress,t}=useProgress();const nav=useNavigate();const today=currentDay(progress);
 // Nothing due: offer a challenge on nearly-mastered items instead of an empty page.
 const[{items,challenge}]=useState(()=>{const fit=(q:ReturnType<typeof revisionQueue>)=>q.filter(x=>isLetter(x.item)||x.item.main.length<=60).slice(0,personaOf(progress.learner).session).map(x=>x.item);
  const due=fit(revisionQueue(progress.skills,localDate()));return due.length?{items:due,challenge:false}:{items:fit(challengeQueue(progress.skills,localDate())),challenge:true};});
 const home=()=>void nav({to:'/learn'});
 if(!items.length)return <div className="onboarding"><Mascot/><PageTitle title={t(T.none)} subtitle={t(T.noneSub)}/><Button asChild variant="learn" size="lg"><Link to="/day/$n" params={{n:String(today)}}>{t(T.today)}</Link></Button></div>;
 return <ReviewSession items={items} title={challenge?T.challenge:T.title} subtitle={challenge?T.challengeSub:T.sub} onExit={home} finished={(n,first)=><Finished title={`${t(challenge?T.challenge:T.title)} · ${t(planCopy.done)}`} detail={`${first} / ${n} ${t(planCopy.firstTry)}`} action={t(copy.continue)} earn={()=>setProgress(p=>awardDayTask(p,`revise:${localDate()}`,20))} onDone={()=>{void nav({to:'/day/$n',params:{n:String(today)}});}}/>}/>;
}
