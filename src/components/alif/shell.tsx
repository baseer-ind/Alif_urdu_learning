import {Link,useNavigate,useRouterState} from '@tanstack/react-router';
import {needsOnboarding,firstOpenStep} from '@/lib/onboarding';
import {BookOpen,BookOpenText,UserRound,Flame,Zap,ChevronRight,Heart,WifiOff,Star,Globe,TriangleAlert,Settings2,Check,Dumbbell} from 'lucide-react';
import {practiceCopy} from '@/routes/practice';
import {useEffect,useState,type ReactNode} from 'react';
import {useProgress} from '@/lib/progress';
import {copy,text,streak,levelFor,languages} from '@/lib/learning';
import {profileInfo} from '@/lib/placement';
import {storyCopy} from '@/lib/stories';
import mascot from '@/assets/alif-mascot.webp'; // 400 px WebP of alif-mascot.png (the master): shown at 190 px at most
import {Sheet} from './learning-ui';
import type {Learner} from '@/lib/learning';
import {CharacterAvatar} from './character-avatar';
import {rewardsCopy,starsFor} from '@/lib/rewards';
const shellCopy={
 guideLanguage:text('Guide language','निर्देशों की भाषा','لغة الإرشاد','নির্দেশনার ভাষা','Idioma de las instrucciones','ہدایات کی زبان'),
 storageBlocked:text('This browser isn’t letting Alif save, so progress will be lost when the page closes. Turn off private browsing or allow site storage to keep it.','यह ब्राउज़र Alif को सहेजने नहीं दे रहा, इसलिए पेज बंद होते ही प्रगति खो जाएगी। इसे रखने के लिए प्राइवेट ब्राउज़िंग बंद करें या साइट स्टोरेज की अनुमति दें।','هذا المتصفح لا يسمح لـ Alif بالحفظ، لذا سيضيع تقدّمك عند إغلاق الصفحة. أوقف التصفح الخاص أو اسمح بتخزين الموقع للاحتفاظ به.','এই ব্রাউজার Alif-কে সংরক্ষণ করতে দিচ্ছে না, তাই পেজ বন্ধ হলে অগ্রগতি হারিয়ে যাবে। রাখতে চাইলে প্রাইভেট ব্রাউজিং বন্ধ করো বা সাইট স্টোরেজের অনুমতি দাও।','Este navegador no deja que Alif guarde, así que el progreso se perderá al cerrar la página. Desactiva la navegación privada o permite el almacenamiento del sitio para conservarlo.','یہ براؤزر Alif کو محفوظ کرنے نہیں دے رہا، اس لیے صفحہ بند ہوتے ہی پیش رفت ختم ہو جائے گی۔ اسے رکھنے کے لیے پرائیویٹ براؤزنگ بند کریں یا سائٹ اسٹوریج کی اجازت دیں۔'),
settings:text('Settings','सेटिंग्स','الإعدادات','সেটিংস','Ajustes','ترتیبات'),
 close:text('Close','बंद करें','إغلاق','বন্ধ করুন','Cerrar','بند کریں'),
 skip:text('Skip to content','सामग्री पर जाएँ','انتقل إلى المحتوى','মূল অংশে যাও','Ir al contenido','مواد پر جائیں'),
 main:text('Main','मुख्य','الرئيسية','প্রধান','Principal','مرکزی'),
 who:text('Who is learning?','कौन सीख रहा है?','من يتعلّم؟','কে শিখছে?','¿Quién aprende?','کون سیکھ رہا ہے؟'),
 whoHint:text('You can change this any time. Lessons and progress stay the same.','इसे कभी भी बदल सकते हैं। पाठ और प्रगति वही रहेंगे।','يمكنك تغيير هذا في أي وقت. تبقى الدروس والتقدّم كما هي.','এটা যেকোনো সময় বদলাতে পারো। পাঠ আর অগ্রগতি একই থাকবে।','Puedes cambiarlo cuando quieras. Las lecciones y el progreso no cambian.','آپ اسے کبھی بھی بدل سکتے ہیں۔ سبق اور پیش رفت وہی رہیں گے۔'),
};
export const learnerCopy:Record<Learner,{name:ReturnType<typeof text>;sub:ReturnType<typeof text>}>={
 child:{name:text('A child','एक बच्चा','طفل','একটি শিশু','Un niño o una niña','ایک بچہ'),sub:text('Playful, with Alif the bulbul cheering along','खेल-खेल में, Alif बुलबुल के साथ','بأسلوب مرح، مع البلبل Alif','খেলার ছলে, বুলবুল Alif-এর সঙ্গে','Con juegos y con Alif, el bulbul','کھیل کھیل میں، Alif بلبل کے ساتھ')},
 teen:{name:text('A teenager','एक किशोर','مراهق','একজন কিশোর','Un adolescente','ایک نوجوان'),sub:text('Faster pace, streaks and tougher challenges','तेज़ रफ़्तार, लगातार सही जवाब और कठिन चुनौतियाँ','وتيرة أسرع وسلاسل إجابات وتحديات أصعب','দ্রুত গতি, টানা সঠিক উত্তর আর কঠিন চ্যালেঞ্জ','Ritmo rápido, rachas y retos más difíciles','تیز رفتار، لگاتار درست جواب اور مشکل چیلنج')},
 adult:{name:text('An adult','एक वयस्क','شخص بالغ','একজন প্রাপ্তবয়স্ক','Una persona adulta','ایک بالغ'),sub:text('Calmer screens with fewer decorations','कम सजावट वाली शांत स्क्रीन','شاشات أهدأ بزخارف أقل','কম সাজসজ্জার শান্ত স্ক্রিন','Pantallas más tranquilas, con menos adornos','کم سجاوٹ والی پرسکون اسکرین')},
};
// Choice of learner type, used in onboarding and in Settings.
export function LearnerChoice({value,onChange}:{value:Learner|undefined;onChange:(v:Learner)=>void}){const{t}=useProgress();
 return <div className="choice-list" role="radiogroup" aria-label={t(shellCopy.who)}>{(['child','teen','adult'] as const).map(id=><button key={id} type="button" role="radio" aria-checked={value===id} className={`choice-card ${value===id?'selected':''}`} onClick={()=>onChange(id)}><span className={`choice-art ${id}`} aria-hidden="true">{id==='child'?<img className="mascot" src={mascot} alt="" width={768} height={768}/>:<BookOpen size={24}/>}</span><span className="choice-text"><strong>{t(learnerCopy[id].name)}</strong><small>{t(learnerCopy[id].sub)}</small></span><span className="choice-tick" aria-hidden="true">{value===id&&<Check size={16}/>}</span></button>)}</div>;}
export function Mascot({className=''}:{className?:string}){return <img className={`mascot ${className}`} src={mascot} alt="Alif" width={400} height={400}/>;}
export function Logo(){return <Link to="/learn" className="brand" dir="ltr"><span lang="ur" className="brand-mark urdu">ا</span><span>alif<span className="brand-dot">.</span></span></Link>;}
export function Shell({children}:{children:ReactNode}){
 const {progress,t,language,setProgress,ready,storageOk}=useProgress();const path=useRouterState({select:s=>s.location.pathname});
 // Until onboarding is finished, every page but the welcome steps (and privacy, feedback, review tools) leads back to them;
 // the level check opens only once the earlier steps are answered.
 const navigate=useNavigate();
 useEffect(()=>{if(!ready||!needsOnboarding(progress))return;const open=path==='/'||path==='/try'||path==='/welcome'||path==='/privacy'||path==='/terms'||path==='/admin'||path==='/account'||path==='/feedback'||path.startsWith('/review')||(path==='/placement'&&firstOpenStep(progress)===3);if(!open)void navigate({to:'/welcome',replace:true});},[ready,progress,path,navigate]);
const [offline,setOffline]=useState(false);const [settings,setSettings]=useState(false);
 useEffect(()=>{const update=()=>setOffline(!navigator.onLine);update();window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};},[]);
 // The public website at / has its own header and footer; the app's navigation starts at /learn.
 if(path==='/')return <>{children}</>;
 // The approved four destinations, the same on every screen size. Read aloud, writing and revision live in
 // Practise; progress, rewards, certificate and settings live in Me. Nothing is more than two taps away.
 const nav=[{to:'/learn' as const,label:copy.learn,icon:BookOpen},{to:'/practice' as const,label:practiceCopy.tab,icon:Dumbbell},{to:'/stories' as const,label:storyCopy.stories,icon:BookOpenText},{to:'/profile' as const,label:copy.profile,icon:UserRound}];
 const tabs=nav;
 const section=(p:string)=>p==='/practice'||p==='/read'||p==='/writing'?'/practice':p==='/stories'||p.startsWith('/story/')?'/stories':p==='/profile'||p==='/rewards'||p==='/certificate'?'/profile':p==='/privacy'?'':'/learn';
 const isActive=(to:string)=>section(path)===to;
 const target=(to:(typeof nav)[number]['to'])=>!progress.language&&to!=='/learn'?'/welcome' as const:to;
 // Focus mode: inside a lesson the tab bar steps aside; the lesson has its own exit.
 const focus=path.startsWith('/lesson/')||path==='/try'||path==='/welcome'||path==='/placement';
 const learner:Learner=progress.learner??'child';const current=languages.find(l=>l.id===language);
 return <div className="app-shell" lang={language} dir={language==='ar'||language==='ur'?'rtl':'ltr'} data-learner={learner} data-focus={focus?'':undefined}>
  <a href="#main" className="skip-link">{t(shellCopy.skip)}</a>
  <aside className="sidebar"><Logo/><div className="brand-caption">{t(text('LEARN URDU, ONE DAY AT A TIME','हर दिन थोड़ी उर्दू सीखें','تعلّم الأردية يومًا بيوم','প্রতিদিন একটু উর্দু শিখুন','APRENDE URDU, DÍA A DÍA'))}</div>
   <nav className="side-nav" aria-label={t(shellCopy.main)}>{nav.map(({to,label,icon:Icon})=>{const on=isActive(to);return <Link key={to} to={target(to)} className={`nav-item ${on?'active':''}`} aria-current={on?'page':undefined}><Icon size={21} aria-hidden="true"/><span>{t(label)}</span></Link>;})}</nav>
   <div className="sidebar-friend"><Mascot/><span className="friend-name">Alif</span><p>{t(copy.friend)}</p><div className="friend-bubble">{t(copy.alifSays)}</div></div><div className="sidebar-footer"><Heart size={14} aria-hidden="true"/><span>{t(copy.goal)}</span></div></aside>
  <div className="main-shell"><header className="topbar"><div className="mobile-brand"><Logo/></div><nav className="breadcrumbs" aria-label="Breadcrumb">{(()=>{const sec=nav.find(n=>n.to===section(path));const page=path==='/read'?copy.read:path==='/writing'?copy.writing:path==='/rewards'?rewardsCopy.rewards:path==='/certificate'?copy.certificate:path==='/privacy'?copy.privacy:path.startsWith('/day/')?text(`Day ${path.split('/')[2]}`,`दिन ${path.split('/')[2]}`,`اليوم ${path.split('/')[2]}`,`দিন ${path.split('/')[2]}`,`Día ${path.split('/')[2]}`,`دن ${path.split('/')[2]}`):null;return <>{sec&&(page?<Link to={sec.to}>{t(sec.label)}</Link>:<strong aria-current="page">{t(sec.label)}</strong>)}{sec&&page&&<ChevronRight size={14} aria-hidden="true"/>}{page&&<strong aria-current="page">{t(page)}</strong>}</>;})()}</nav>
   <div className="top-stats"><span className="top-chip top-streak" title={t(copy.streak)}><Flame size={17} aria-hidden="true"/><span className="sr-only">{t(copy.streak)}: </span>{streak(progress.dates)}</span><Link to="/rewards" className="top-chip top-stars" aria-label={`${t(rewardsCopy.stars)}: ${starsFor(progress.xp)}`}><Star size={17} aria-hidden="true"/>{starsFor(progress.xp)}</Link><span className="top-chip top-xp"><Zap size={17} aria-hidden="true"/>{progress.xp} XP</span>
    <button type="button" className="top-chip settings-button" aria-haspopup="dialog" aria-label={`${t(shellCopy.settings)} · ${current?.native??''}`} onClick={()=>setSettings(true)}><Globe size={17} aria-hidden="true"/><span className="settings-lang">{current?.native}</span><Settings2 size={16} aria-hidden="true" className="settings-cog"/></button>
    <Link to="/profile" className="avatar" aria-label={t(copy.profile)}><CharacterAvatar id={progress.avatar??'fox'}/></Link></div></header>
   {ready&&!storageOk&&<div className="storage-warning" role="alert"><TriangleAlert size={16} aria-hidden="true"/>{t(shellCopy.storageBlocked)}</div>}{offline&&<div className="offline-note" role="status"><WifiOff size={16} aria-hidden="true"/>{t(copy.offlineNote)}</div>}
   <main id="main" tabIndex={-1} className="page-content"><div key={path} className="page-enter">{children}</div></main>
   <footer className="page-footer"><span>alif. <span lang="ur" className="urdu">اردو</span></span><span><Link to="/privacy" className="footer-link">{t(copy.privacy)}</Link><Link to="/terms" className="footer-link">{t(copy.terms)}</Link></span><span>{t(copy.goal)} <Heart size={12} aria-hidden="true"/></span></footer></div>
  <nav className="bottom-nav" aria-label={t(shellCopy.main)}>{tabs.map(({to,label,icon:Icon})=>{const on=isActive(to);return <Link key={to} to={target(to)} className={on?'active':''} aria-current={on?'page':undefined}><span className="tab-icon"><Icon size={22} aria-hidden="true"/></span><span className="tab-label">{t(label)}</span></Link>;})}</nav>
  <Sheet open={settings} onClose={()=>setSettings(false)} title={t(shellCopy.settings)} closeLabel={t(shellCopy.close)}>
   <label className="field language-select"><span className="field-label"><Globe size={16} aria-hidden="true"/>{t(shellCopy.guideLanguage)}</span><select value={language} onChange={e=>{const id=languages.find(l=>l.id===e.target.value)?.id;if(id)setProgress(p=>({...p,language:id}));}}>{languages.map(l=><option key={l.id} value={l.id} lang={l.id}>{l.native}</option>)}</select></label>
   <div className="field"><span className="field-label">{t(shellCopy.who)}</span><LearnerChoice value={learner} onChange={v=>setProgress(p=>({...p,learner:v}))}/><p className="field-hint">{t(shellCopy.whoHint)}</p></div>
  </Sheet>
 </div>;
}
export function PageTitle({title,subtitle}:{title:string;subtitle?:string}){return <div className="page-title"><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>;}
export function Stats(){const{progress,t}=useProgress();return <div className="stats-grid"><div className="stat-card coral"><span className="stat-icon"><Flame size={25}/></span><div><strong>{streak(progress.dates)} <small>{t(copy.dayUnit)}</small></strong><p>{t(copy.streak)}</p></div><span className="stat-decoration">✦</span></div><div className="stat-card yellow"><span className="stat-icon"><Zap size={25}/></span><div><strong>{progress.xp} <small>XP</small></strong><p>{t(copy.xp)}</p></div><span className="stat-decoration">✧</span></div><div className="stat-card purple"><span className="stat-icon"><BookOpen size={25}/></span><div><strong>{t(copy.level)} {levelFor(progress.xp)}</strong><p>{t(progress.placement?profileInfo[progress.placement].name:copy.beginner)}</p></div><span className="stat-decoration">✦</span></div></div>;}
