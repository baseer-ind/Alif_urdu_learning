import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {warmPages} from '@/lib/pwa';
import {RotateCcw,ArrowRight,Award,BookOpen,Check,ChevronDown,ChevronUp,Mic,PenLine,Sparkles,Star,Target,Trophy,Zap,ShieldCheck} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,Stats} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {copy,challengeComplete,totalLessons,text,localDate} from '@/lib/learning';
import {masterySummary} from '@/lib/mastery';
import {profileInfo,profileWindow,placementCopy,testedOut} from '@/lib/placement';
import {plan,planDays,partDays,partInfo,partOf,planCopy,currentDay,daysDone,dayComplete,dayUnlocked,dayTitle,dayGlyph,partComplete,nextActivity,weaknesses,planDay,activityTitle} from '@/lib/plan';
import {todayPlan,planProgress,goalPractice,type TodayItem} from '@/lib/today';
import {goalCopy} from '@/lib/onboarding';
import {useAccount} from '@/lib/account';
import {plusCopy} from '@/lib/plus-copy';
import {accountCopy} from '@/lib/account-copy';
import {storyCopy} from '@/lib/stories';
import {practiceCopy} from '@/routes/practice';
export const Route=createFileRoute('/learn')({head:()=>({meta:[{title:'Alif — Learn Urdu, one lesson at a time'},{name:'description',content:'A playful 3-month Urdu reading and writing course with Alif.'},{property:'og:title',content:'Alif — Your Urdu learning journey'},{property:'og:description',content:'Learn Urdu letters, read aloud, and practice writing with your friendly buddy Alif.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:Home});
// What the learner can do, from their own answers: mastered items and items due for revision.
const masteryCopy=(m:number,d:number)=>text(`${m} letters and words mastered · ${d} due for revision`,`${m} अक्षर और शब्द पक्के · ${d} दोहराने हैं`,`أتقنت ${m} من الحروف والكلمات · ${d} للمراجعة`,`${m}টি অক্ষর ও শব্দ আয়ত্ত · ${d}টি ঝালাই বাকি`,`${m} letras y palabras dominadas · ${d} por repasar`);
// Revision recommendation: how many things are due or shaky, and the learner's weakest items, one tap from a session.
const reviseCopy={due:(n:number)=>text(`Revise ${n} · about ${Math.max(1,Math.round(n/3))} min`,`${n} दोहराएँ · लगभग ${Math.max(1,Math.round(n/3))} मिनट`,`راجع ${n} · نحو ${Math.max(1,Math.round(n/3))} دقيقة`,`${n}টি ঝালাই · প্রায় ${Math.max(1,Math.round(n/3))} মিনিট`,`Repasa ${n} · unos ${Math.max(1,Math.round(n/3))} min`,`${n} دہرائیں · تقریباً ${Math.max(1,Math.round(n/3))} منٹ`),
 goal:text('Today’s goal','आज का लक्ष्य','هدف اليوم','আজকের লক্ষ্য','Meta de hoy','آج کا ہدف'),
 focus:text('Your focus','आपका ध्यान','تركيزك','তোমার মনোযোগ','Tu enfoque','آپ کی توجہ')};
// Today's plan: fitted to the learner's daily minutes, revision first when due, one clear next step.
const todayCopy={title:text('Today’s plan','आज की योजना','خطة اليوم','আজকের পরিকল্পনা','Plan de hoy','آج کا منصوبہ'),
 left:text('min left','मिनट बाकी','دقيقة متبقية','মিনিট বাকি','min restantes','منٹ باقی'),
 met:text('Today’s goal is done. Extra practice makes it stick.','आज का लक्ष्य पूरा हुआ। थोड़ा और अभ्यास इसे पक्का करता है।','أنجزت هدف اليوم. تدريب إضافي يثبّت ما تعلّمته.','আজকের লক্ষ্য পূর্ণ। একটু বাড়তি অনুশীলন শেখাকে পাকা করে।','Meta de hoy cumplida. Practicar un poco más lo afianza.','آج کا ہدف پورا ہوا۔ تھوڑی اور مشق اسے پکا کرتی ہے۔'),
 keepGoing:text('Keep going','आगे बढ़ें','تابع','এগিয়ে যান','Sigue','آگے بڑھیں'),
 revise:text('Revision','दोहराना','مراجعة','ঝালাই','Repaso','دہرائی'),
 setGoal:text('Set a daily goal to fit today’s plan to your time','अपने समय के हिसाब से योजना के लिए रोज़ का लक्ष्य चुनें','حدّد هدفًا يوميًا لتناسب الخطة وقتك','আপনার সময় অনুযায়ী পরিকল্পনার জন্য দৈনিক লক্ষ্য ঠিক করুন','Elige una meta diaria para ajustar el plan a tu tiempo','اپنے وقت کے مطابق منصوبے کے لیے روزانہ کا ہدف چنیں'),
 forGoal:text('For your goal','आपके लक्ष्य के लिए','من أجل هدفك','আপনার লক্ষ্যের জন্য','Para tu meta','آپ کے ہدف کے لیے'),
 focus:text('Your focus','आपका ध्यान','تركيزك','তোমার মনোযোগ','Tu enfoque','آپ کی توجہ')};
const practiceTitle={'/stories':storyCopy.stories,'/read':copy.read,'/writing':copy.writing,'/practice':practiceCopy.tab};
function TodayCard(){const{progress,t}=useProgress();const date=localDate();const {day,items,budget}=todayPlan(progress,date);const g=planProgress(items);const acts=planDay(day)?.activities??[];const weak=weaknesses(progress.skills);
 const next=items.find(i=>!i.done);const label=(i:TodayItem)=>i.kind==='revise'?t(todayCopy.revise):t(activityTitle(acts[i.index]!)??planCopy.review);
 return <section className="today-card" aria-labelledby="today-h"><div className="today-head"><h2 id="today-h">{t(todayCopy.title)}</h2><span className="today-meta">{next?`~${g.minutes} ${t(todayCopy.left)}`:<><Check size={14} aria-hidden="true"/> {g.done}/{g.total}</>}</span></div>
  <meter className="today-meter" min={0} max={g.total} value={g.done} aria-label={`${t(todayCopy.title)}: ${g.done}/${g.total}`}/>
  <ol className="today-list">{items.map((i,k)=><li key={k} className={i.done?'done':i===next?'next':''}>{i.done?<Check size={16} aria-hidden="true"/>:i.kind==='revise'?<RotateCcw size={16} aria-hidden="true"/>:<span className="today-dot" aria-hidden="true"/>}<span className="today-label">{label(i)}</span><small>{i.minutes} min</small></li>)}</ol>
  {next?<Button asChild variant="learn" size="lg" className="today-go">{next.kind==='revise'?<Link to="/revise">{t(copy.continue)}: {label(next)}<ArrowRight/></Link>:<Link to="/day/$n" params={{n:String(day)}}>{t(copy.continue)}: {label(next)}<ArrowRight/></Link>}</Button>
   :<><p className="today-met">{t(todayCopy.met)}</p>{nextActivity(day,progress)&&<Button asChild variant="outline"><Link to="/day/$n" params={{n:String(day)}}>{t(todayCopy.keepGoing)}: {t(nextActivity(day,progress)!)}<ArrowRight/></Link></Button>}</>}
  {weak.length>0&&<p className="today-focus">{t(todayCopy.focus)}: <bdi lang="ur" className="urdu">{weak.map(w=>w.item.main.split(' ')[0]).join(' · ')}</bdi></p>}
  {!budget&&<Link to="/profile" hash="goal" className="today-set">{t(todayCopy.setGoal)}<ArrowRight size={14} aria-hidden="true"/></Link>}
  {progress.goal&&<Link to={goalPractice[progress.goal]} className="today-goal"><Target size={16} aria-hidden="true"/><span><small>{t(todayCopy.forGoal)} · {t(goalCopy[progress.goal])}</small><strong>{t(practiceTitle[goalPractice[progress.goal]])}</strong></span><ArrowRight size={16} aria-hidden="true"/></Link>}
 </section>;}
// The path shows the days around today; the full 90-day plan is one tap away.
const pathCopy={all:text('Show the full 90-day plan','पूरी 90 दिन की योजना दिखाएँ','اعرض خطة الأيام التسعين كاملة','পুরো ৯০ দিনের পরিকল্পনা দেখাও','Ver el plan completo de 90 días','پورا 90 دن کا منصوبہ دکھائیں'),less:text('Show fewer days','कम दिन दिखाएँ','اعرض أيامًا أقل','কম দিন দেখাও','Ver menos días','کم دن دکھائیں')};
function Home(){const{progress,t}=useProgress();const today=currentDay(progress);
 // Keep today's and tomorrow's day pages available offline.
 useEffect(()=>{if(progress.language)void warmPages([`/day/${today}`,`/day/${Math.min(planDays,today+1)}`]);},[today,progress.language]);
const[showAll,setShowAll]=useState(false);const windowStart=Math.max(1,today-2),windowEnd=Math.min(planDays,windowStart+6);const cert=challengeComplete(progress);const destination=progress.language?(progress.placement?'/day/$n':'/placement'):'/welcome';const done=daysDone(progress);return <>
 <div className="hero-welcome"><div className="hero-text"><div className="eyebrow"><Sparkles size={13}/>{t(planCopy.course)}</div><h1>{t(copy.greeting)}</h1>{progress.language&&<p className="hero-day">{t(planCopy.dayOf(today))} · {t(partInfo[partOf(today)].title)}</p>}{progress.placement&&progress.planStart&&(()=>{const [a,b]=profileWindow(progress.planStart);return <p className="hero-profile">{t(profileInfo[progress.placement].name)}{today>=a&&today<=b?` · ${t(placementCopy.dayOfWindow(today-a+1))}`:''}</p>;})()}<p>{t(copy.intro)}</p>{!progress.language&&<Button asChild variant="learn" size="lg">{destination==='/day/$n'?<Link to="/day/$n" params={{n:String(today)}}>{(n=>n?`${t(copy.continue)}: ${t(n)}`:t(copy.continue))(nextActivity(today,progress))}<ArrowRight/></Link>:<Link to={destination}>{t(progress.language?copy.continue:copy.start)}<ArrowRight/></Link>}</Button>}</div><span className="hero-spark">✦</span><span className="hero-spark second">✧</span><Mascot/></div>
 {progress.language&&<TodayCard/>}<SavePrompt/><PlusPrompt/><Stats/><div className="dashboard-grid"><section><div className="section-heading"><div><h2>{t(copy.journey)}</h2><p>{t(planCopy.journeySub)}</p></div><span className="section-label">{done} / {planDays} {t(planCopy.days)} · {progress.completed.length} / {totalLessons} {t(copy.lessons)}</span>{(()=>{const m=masterySummary(progress.skills,localDate());return m.seen>0&&<p className="mastery-line">{t(masteryCopy(m.mastered,m.due))}</p>;})()}</div>
 <div className="learning-path" id="learning-path">{plan.filter(d=>showAll||(d.day>=windowStart&&d.day<=windowEnd)).map(d=>{const isDone=dayComplete(d.day,progress);const known=testedOut(d.day,progress);const available=Boolean(progress.language)&&dayUnlocked(d.day,progress);const current=available&&!isDone;const kind=d.activities.some(a=>a.kind==='check')?'check':d.activities[0]?.kind==='review'?'practice':d.activities[0]?.kind==='story'?'story':'lesson';const part=partInfo[d.part];const lessonsToday=d.activities.filter(a=>a.kind==='lesson').length;
  return <div key={d.day} className="contents">{(d.day===partDays[d.part][0]||(!showAll&&d.day===windowStart))&&<div className="week-banner plan-part-banner"><span className="week-icon">{d.part===1?<BookOpen size={21}/>:d.part===2?<Mic size={21}/>:<PenLine size={21}/>}</span><div><h3>{t(part.title)} · {t(planCopy.dayRange(...partDays[d.part]))}</h3><p>{t(part.summary)}</p></div>{partComplete(d.part,progress)&&<Award size={22}/>}</div>}
  <div className={`path-row plan-${kind}`}><Button asChild={available} variant="ghost" className={`day-node ${current?'current':known?'known':isDone?'done':''}`} disabled={!available} aria-label={`${t(copy.calendarDay)} ${d.day}: ${t(isDone?copy.complete:available?dayTitle(d):copy.locked)}`}>{available?<Link to="/day/$n" params={{n:String(d.day)}}>{isDone?<Check size={30}/>:kind==='check'?<Trophy size={27}/>:kind==='practice'?<PenLine size={26}/>:kind==='story'?<BookOpen size={26}/>:<Star size={29} fill="currentColor"/>}</Link>:<span lang="ur" className="urdu">{dayGlyph(d)}</span>}</Button><div className="node-info"><strong>{t(copy.calendarDay)} {d.day}{lessonsToday>1&&<small> · {lessonsToday} {t(copy.lessons)}</small>}</strong><p>{t(dayTitle(d))}</p>{current?<div className="current-tag">{t(copy.start)}</div>:known?<div className="current-tag known">{t(placementCopy.testedOut)}</div>:isDone?<div className="current-tag">{t(copy.complete)}</div>:null}</div></div></div>;})}</div><button type="button" className="path-toggle" aria-expanded={showAll} aria-controls="learning-path" onClick={()=>setShowAll(v=>!v)}>{showAll?<ChevronUp size={18} aria-hidden="true"/>:<ChevronDown size={18} aria-hidden="true"/>}{t(showAll?pathCopy.less:pathCopy.all)}</button></section><aside className="right-rail"><h2 className="rail-title">{t(copy.daily)}</h2>{cert&&<Link to="/certificate" className="cert-cta"><span className="cert-cta-icon"><Award size={20}/></span><div><strong>{t(copy.challengeDone)}</strong><p>{t(copy.viewCertificate)}</p></div><ArrowRight size={17}/></Link>}<Link to={progress.language?'/read':'/welcome'} className="practice-card read-card"><span className="practice-icon"><Mic size={21}/></span><span className="tiny-tag"><Zap size={12}/> +20 XP</span><h3>{t(copy.read)}</h3><p>{t(copy.readSub)}</p><ArrowRight className="practice-arrow" size={17}/></Link><Link to={progress.language?'/writing':'/welcome'} className="practice-card write-card"><span className="practice-icon"><PenLine size={21}/></span><h3>{t(copy.writing)}</h3><p>{t(copy.writeSub)}</p><ArrowRight className="practice-arrow" size={17}/></Link><div className="goal-section"><div className="rail-heading"><Target size={18}/>{t(copy.weekly)}</div><p>{t(copy.weeklySub)}</p><div className="progress-track"><span className={`goal-progress goal-${Math.min(progress.completed.length,5)}`}/></div><div className="goal-count"><span>{Math.min(progress.completed.length,5)} / 5 {t(copy.lessons)}</span><span>+150 XP</span></div></div><div className="badge-preview"><span className="badge-shape"><Trophy size={30}/></span><h3>{t(copy.firstBadge)}</h3><p>{t(progress.completed.length?copy.complete:copy.badgeHint)}</p></div></aside></div>
 </>;}

// After a first lesson, an adult learner without an account is offered one, once; it can be dismissed for good.
const saveKey='alif-save-dismissed';
// One gentle invitation, only for a signed-in adult after five lessons, only while Alif Plus is on sale; never for children.
function PlusPrompt(){const{progress,t}=useProgress();const acc=useAccount();const[show,setShow]=useState(false);
 const eligible=progress.learner==='adult'&&progress.completed.length>=5&&!!acc.user;
 useEffect(()=>{let gone=false;try{gone=localStorage.getItem('alif-plus-dismissed')==='1';}catch{/* storage optional */}
  if(eligible&&!gone)void fetch('/api/billing',{cache:'no-store'}).then(r=>r.json()).then((b:{open?:boolean;tier?:string})=>setShow(!!b.open&&b.tier!=='premium')).catch(()=>{});},[eligible]);
 if(!show)return null;
 return <div className="save-prompt"><Link to="/premium"><Sparkles size={18} aria-hidden="true"/><span>{t(plusCopy.nudge)}</span><ArrowRight size={16} aria-hidden="true"/></Link><button type="button" aria-label={t(plusCopy.notNow)} onClick={()=>{setShow(false);try{localStorage.setItem('alif-plus-dismissed','1');}catch{/* storage optional */}}}>×</button></div>;
}
function SavePrompt(){const{progress,t}=useProgress();const acc=useAccount();const[hidden,setHidden]=useState(true);
 const eligible=progress.learner==='adult'&&progress.completed.length>0&&acc.loaded&&!acc.user;
 useEffect(()=>{try{setHidden(localStorage.getItem(saveKey)==='1');}catch{/* storage optional */}},[]);
 useEffect(()=>{if(eligible&&!hidden&&!acc.status)void acc.refresh();},[eligible,hidden,acc.status,acc.refresh]);
 if(!eligible||hidden||!acc.status?.ready||!(acc.status.email||acc.status.google))return null;
 return <div className="save-prompt"><Link to="/account"><ShieldCheck size={18} aria-hidden="true"/><span>{t(accountCopy.save)}</span><ArrowRight size={16} aria-hidden="true"/></Link><button type="button" aria-label={t(accountCopy.cancel)} onClick={()=>{setHidden(true);try{localStorage.setItem(saveKey,'1');}catch{/* storage optional */}}}>×</button></div>;}
