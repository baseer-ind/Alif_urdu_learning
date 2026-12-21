import {createFileRoute,Link} from '@tanstack/react-router';
import {ArrowRight,BookOpen,CalendarCheck,Mic,PenLine,RotateCcw,Lock,Sparkles} from 'lucide-react';
import {PageTitle} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {reviewBuild} from '@/lib/review';
import {copy,text} from '@/lib/learning';
import {plan,currentDay,dayUnlocked,dayComplete,dayTitle} from '@/lib/plan';

// The Practise tab: every way to practise in one place, so nothing is more than two taps from any screen.
export const practiceCopy={
 journey:text('Letters journey','अक्षर यात्रा','رحلة الحروف','অক্ষর-যাত্রা','Recorrido de letras','حروف کا سفر'),
 journeySub:text('Preview: meet, join and write letters in one path','पूर्वावलोकन: एक ही राह में अक्षर पहचानें, जोड़ें और लिखें','معاينة: تعرّف على الحروف وصِلها واكتبها في مسار واحد','প্রিভিউ: এক পথে অক্ষর চেনো, জোড়ো আর লেখো','Vista previa: conoce, une y escribe letras en un recorrido','پیش نظارہ: ایک ہی راہ میں حروف پہچانیں، جوڑیں اور لکھیں'),
 tab:text('Practise','अभ्यास','تدريب','অনুশীলন','Practicar','مشق'),
 sub:text('Revise what you have learned, read aloud and write.','जो सीखा उसे दोहराएँ, ज़ोर से पढ़ें और लिखें।','راجع ما تعلّمته، واقرأ بصوت عالٍ، واكتب.','যা শিখেছ তা আবার দেখো, জোরে পড়ো আর লেখো।','Repasa lo aprendido, lee en voz alta y escribe.','جو سیکھا اسے دہرائیں، بلند آواز سے پڑھیں اور لکھیں۔'),
 today:text('Today’s plan','आज की योजना','خطة اليوم','আজকের পরিকল্পনা','El plan de hoy','آج کا منصوبہ'),
 review:text('Revise earlier letters and words','पहले के अक्षर और शब्द दोहराएँ','راجع الحروف والكلمات السابقة','আগের অক্ষর আর শব্দ আবার দেখো','Repasa letras y palabras anteriores','پچھلے حروف اور الفاظ دہرائیں'),
 sentences:text('Read and understand','पढ़ें और समझें','اقرأ وافهم','পড়ো ও বোঝো','Lee y comprende','پڑھیں اور سمجھیں'),
 sentencesSub:text('Preview: read a story line by line and check you understand','पूर्वावलोकन: कहानी पंक्ति-दर-पंक्ति पढ़ें और समझ जाँचें','معاينة: اقرأ قصة سطرًا سطرًا وتحقّق من فهمك','প্রিভিউ: লাইন ধরে গল্প পড়ো, বোঝা যাচাই করো','Vista previa: lee un cuento línea a línea y comprueba que lo entiendes','پیش نظارہ: کہانی سطر بہ سطر پڑھیں اور سمجھ جانچیں'),
 reviewLater:text('Opens after your first day','पहला दिन पूरा होने के बाद खुलेगा','يُفتح بعد يومك الأول','প্রথম দিনের পরে খুলবে','Se abre después de tu primer día','پہلے دن کے بعد کھلے گا'),
};
export const Route=createFileRoute('/practice')({head:()=>({meta:[{title:'Practise — Alif'},{name:'description',content:'Revise Urdu letters and words, read aloud and practise writing.'}]}),component:Practice});

function Practice(){
 const{progress,t}=useProgress();const today=currentDay(progress);const started=Boolean(progress.language);
 // Revision: the latest review day the learner can open; before the first one, the last finished day
 // (finished days stay open to redo). Only a brand-new learner sees it locked.
 const reviewDays=plan.filter(d=>d.activities.some(a=>a.kind==='review'));
 const open=[...reviewDays].reverse().find(d=>dayUnlocked(d.day,progress))??[...plan].reverse().find(d=>d.day<today&&dayComplete(d.day,progress));
 const items=[
  {key:'journey',to:started?'/lesson/journey':'/welcome',params:{},icon:Sparkles,title:t(practiceCopy.journey),sub:t(practiceCopy.journeySub),tone:'teal'},
  {key:'today',to:started?'/day/$n':'/welcome',params:{n:String(today)},icon:CalendarCheck,title:t(practiceCopy.today),sub:`${t(copy.calendarDay)} ${today} · ${plan[today-1]?t(dayTitle(plan[today-1]!)):""}`,tone:'teal'},
  {key:'review',to:open&&started?'/day/$n':null,params:{n:String(open?.day??1)},icon:RotateCcw,title:t(practiceCopy.review),sub:open?`${t(copy.calendarDay)} ${open.day} · ${t(dayTitle(open))}`:t(practiceCopy.reviewLater),tone:'purple'},
  {key:'sentences',to:started?'/lesson/read':'/welcome',params:{},icon:BookOpen,title:t(practiceCopy.sentences),sub:t(practiceCopy.sentencesSub),tone:'teal'},
  {key:'read',to:started?'/read':'/welcome',params:{},icon:Mic,title:t(copy.read),sub:t(copy.readSub),tone:'yellow'},
  {key:'write',to:started?'/writing':'/welcome',params:{},icon:PenLine,title:t(copy.writing),sub:t(copy.writeSub),tone:'coral'},
 ].filter(i=>reviewBuild||(i.key!=='journey'&&i.key!=='sentences'));
 return <><PageTitle title={t(practiceCopy.tab)} subtitle={t(practiceCopy.sub)}/>
  <ul className="hub-list">{items.map(({key,to,params,icon:Icon,title,sub,tone})=><li key={key}>{to?<Link to={to} params={params as {n:string}} className={`hub-card ${tone}`}><span className="hub-icon"><Icon size={22} aria-hidden="true"/></span><span className="hub-text"><strong>{title}</strong><small>{sub}</small></span><ArrowRight size={18} aria-hidden="true" className="hub-go"/></Link>
   :<div className={`hub-card ${tone} locked`} aria-disabled="true"><span className="hub-icon"><Icon size={22} aria-hidden="true"/></span><span className="hub-text"><strong>{title}</strong><small>{sub}</small></span><Lock size={16} aria-hidden="true" className="hub-go"/></div>}</li>)}</ul></>;
}
