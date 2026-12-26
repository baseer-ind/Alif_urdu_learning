import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {Finished,ReviewSession} from '@/components/alif/review-session';
import {useProgress} from '@/lib/progress';
import {localDate,personaOf,text,copy} from '@/lib/learning';
import {awardDayTask,currentDay,isLetter,planCopy,revisionQueue} from '@/lib/plan';

const T={title:text('Revise','दोहराएँ','مراجعة','ঝালাই','Repasar','دہرائیں'),
 sub:text('The things you are about to forget, and the ones that tripped you up.','जो आप भूलने वाले हैं, और जिनमें आप अटके।','ما أوشكت أن تنساه، وما تعثّرت فيه.','যা ভুলে যাওয়ার মুখে, আর যেগুলোতে আটকেছিলে।','Lo que estás a punto de olvidar y lo que te costó.','جو آپ بھولنے والے ہیں، اور جن میں آپ اٹکے۔'),
 none:text('Nothing to revise right now','अभी कुछ दोहराना नहीं है','لا شيء للمراجعة الآن','এখন ঝালাই করার কিছু নেই','Nada que repasar ahora','ابھی دہرانے کو کچھ نہیں'),
 noneSub:text('Everything you have learned is fresh. Carry on with today’s plan.','आपका सीखा सब ताज़ा है। आज की योजना जारी रखें।','كل ما تعلّمته حاضر في ذهنك. تابع خطة اليوم.','যা শিখেছ সব মনে আছে। আজকের পরিকল্পনা চালিয়ে যাও।','Todo lo aprendido está fresco. Sigue con el plan de hoy.','آپ کا سیکھا سب تازہ ہے۔ آج کا منصوبہ جاری رکھیں۔'),
 today:text('Go to today','आज पर जाएँ','إلى اليوم','আজকের দিনে যাও','Ir a hoy','آج پر جائیں')};
export const Route=createFileRoute('/revise')({head:()=>({meta:[{title:'Revise — Alif'}]}),component:Revise});

// A short session built from the learner's own records: due items first, then weak ones. XP once a day, so repeating it earns nothing.
function Revise(){const{progress,setProgress,t}=useProgress();const nav=useNavigate();const today=currentDay(progress);
 const[items]=useState(()=>revisionQueue(progress.skills,localDate()).filter(x=>isLetter(x.item)||x.item.main.length<=60).slice(0,personaOf(progress.learner).session).map(x=>x.item));
 const home=()=>void nav({to:'/'});
 if(!items.length)return <div className="onboarding"><Mascot/><PageTitle title={t(T.none)} subtitle={t(T.noneSub)}/><Button asChild variant="learn" size="lg"><Link to="/day/$n" params={{n:String(today)}}>{t(T.today)}</Link></Button></div>;
 return <ReviewSession items={items} title={T.title} subtitle={T.sub} onExit={home} finished={(n,first)=><Finished title={`${t(T.title)} · ${t(planCopy.done)}`} detail={`${first} / ${n} ${t(planCopy.firstTry)}`} action={t(copy.continue)} onDone={()=>{setProgress(p=>awardDayTask(p,`revise:${localDate()}`,20));void nav({to:'/day/$n',params:{n:String(today)}});}}/>}/>;
}
