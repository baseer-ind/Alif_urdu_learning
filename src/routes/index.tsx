import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowRight,BookOpenText,Check,Ear,Globe,Mic,PenLine,Play,RefreshCw,ShieldCheck,Smartphone,Sparkles,WifiOff,X} from 'lucide-react';
import {useProgress} from '@/lib/progress';
import {needsOnboarding} from '@/lib/onboarding';
import {languages,totalLessons} from '@/lib/learning';
import {stages} from '@/lib/curriculum';
import {planDays} from '@/lib/plan';
import {nameOf} from '@/lib/plus';
import mascot from '@/assets/alif-mascot.webp';
import shotLearn from '@/assets/landing/learn.webp';
import shotLesson from '@/assets/landing/lesson.webp';
import shotFind from '@/assets/landing/lesson-find.webp';
import shotStory from '@/assets/landing/story.webp';
import shotRead from '@/assets/landing/read.webp';
import shotPractice from '@/assets/landing/practice.webp';

// The public website. The app itself starts at /learn; this page is for people deciding whether to start.
// Every claim here is checked against the app and the privacy page: no ratings, testimonials or invented numbers.
const title='Alif — Learn to read and write Urdu, free';
const description=`A free Urdu reading and writing course: ${totalLessons} short lessons, complete stories, writing practice and revision. No account needed. Guidance in six languages.`;
export const Route=createFileRoute('/')({head:()=>({meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:url',content:'https://alif.arusa.app/'}],links:[{rel:'canonical',href:'https://alif.arusa.app/'}]}),component:Landing});

const stageCount=stages.length;
const methods:{icon:typeof Ear;title:string;body:string;shot:string;alt:string}[]=[
 {icon:Ear,title:'Meet each letter, then find it',body:'Tap a letter to hear it, then pick it out from letters that look almost the same. A mistake shows you why, and you try again.',shot:shotFind,alt:'Alif lesson asking the learner to find the letter Alif among four similar letters'},
 {icon:BookOpenText,title:'Read real stories',body:'Complete stories from the course books, line by line, with roman letters and meanings you can turn on or off.',shot:shotStory,alt:'The story reader showing The thirsty crow in Urdu with transliteration and meaning'},
 {icon:Mic,title:'Read aloud, if you want to',body:'Read a short line aloud and see which words were recognised. The microphone is optional, and for children it needs a grown-up’s check first.',shot:shotRead,alt:'The read aloud screen with an Urdu sentence and a microphone button'},
 {icon:RefreshCw,title:'Revise what is due',body:'Alif remembers what you found easy and what needed a clue, and brings the shaky ones back before you forget them.',shot:shotPractice,alt:'The practice hub with today’s plan, revision, how letters join, read aloud and writing'},
];
const audiences:{who:string;title:string;points:string[]}[]=[
 {who:'Adults',title:'Finally read the script',points:['Calmer screens, fewer decorations','Go at your own pace, a few minutes a day','Optional free account to sync your devices']},
 {who:'Parents',title:'Learn alongside your child',points:['No ads, no tracking cookies','Accounts and the microphone sit behind a grown-up check','Children never need an account or an email address']},
 {who:'Children',title:'Learn with a friend',points:['Alif the bulbul cheers along','Stars, streaks and badges for steady effort','Short activities with a clear next step']},
];
const faqs:[string,ReactNode][]=[
 ['Is Alif really free?',<>Yes. All {totalLessons} lessons, the stories, writing practice, revision and offline downloads are free, with no account needed.</>],
 ['Do I need to create an account?',<>No. Progress is saved on your device. Adults (18 and over) can create a free account with an email code or Google to keep progress safe and use it on other devices. You can export or delete it at any time.</>],
 ['Who is Alif for?',<>Complete beginners and people who already know some letters. A short level check at the start finds the right place. Screens adapt for children, teenagers and adults.</>],
 ['Which languages are the instructions in?',<>{languages.map(l=>l.name).join(', ')}. You can switch at any time. The course itself teaches Urdu in Nastaliq script.</>],
 ['Does Alif work offline?',<>Lessons and pages you have opened keep working without a connection, and you can download parts of the course with their recordings. Speech recognition and account sync need the internet, and the very first visit needs a connection.</>],
 ['Is it suitable for children?',<>Alif is made for learners of every age. It shows no advertising, children cannot buy anything, and no children’s names, emails or voice recordings are collected. Details are in the <Link to="/privacy">privacy policy</Link>.</>],
 ['Where do the lessons come from?',<>Lessons, stories and recordings are quoted from the Urdu course books of Nazarat Nashr-o-Isha’at, with permission, for learning.</>],
 ['Will I learn to speak Urdu?',<>Alif focuses on reading and writing the script, with listening and reading aloud along the way. It is not a conversation course.</>],
];

function useReturning(){
 const{progress,ready}=useProgress();const navigate=useNavigate();
 const returning=ready&&!needsOnboarding(progress);
 // An installed app opens straight into learning; the website is for the browser.
 useEffect(()=>{if(!ready)return;const standalone=window.matchMedia?.('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true;
  if(standalone)void navigate({to:returning?'/learn':'/welcome',replace:true});},[ready,returning,navigate]);
 return returning;
}

function Landing(){
 const returning=useReturning();const root=useRef<HTMLDivElement>(null);
 // Sections rise in as they scroll into view; with reduced motion (or no script) they are simply there.
 useEffect(()=>{const el=root.current;if(!el||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  el.classList.add('ld-anim');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
  el.querySelectorAll('[data-reveal]').forEach(n=>io.observe(n));return()=>io.disconnect();},[]);
 const primary=returning?<Link to="/learn" className="ld-btn ld-primary">Continue learning<ArrowRight size={18} aria-hidden="true"/></Link>:<Link to="/welcome" className="ld-btn ld-primary">Start learning free<ArrowRight size={18} aria-hidden="true"/></Link>;
 return <div className="landing" ref={root}>
  <a href="#ld-main" className="skip-link">Skip to content</a>
  <header className="ld-header"><div className="ld-wrap ld-header-row">
   <Link to="/" className="brand" dir="ltr" aria-label="Alif home"><span lang="ur" className="brand-mark urdu">ا</span><span>alif<span className="brand-dot">.</span></span></Link>
   <nav className="ld-nav" aria-label="Website"><a href="#how">How it works</a><a href="#course">Course</a><a href="#families">Families</a><a href="#faq">FAQ</a></nav>
   <div className="ld-header-actions">{returning?<Link to="/learn" className="ld-btn ld-small ld-primary">Continue learning</Link>:<><Link to="/account" className="ld-link">Sign in</Link><Link to="/welcome" className="ld-btn ld-small ld-primary">Start free</Link></>}</div>
  </div></header>

  <main id="ld-main">
   <section className="ld-hero"><div className="ld-wrap ld-hero-grid">
    <div className="ld-hero-copy">
     <p className="ld-eyebrow"><Sparkles size={15} aria-hidden="true"/>Free Urdu course · no account needed</p>
     <h1>Read and write Urdu, <span className="ld-ink">one small step a day.</span></h1>
     <p className="ld-lead">Alif takes you from the first letter, <span lang="ur" className="urdu">ا</span>, to reading complete stories: {totalLessons} short lessons with recordings, writing practice and revision that remembers what you found hard.</p>
     <div className="ld-ctas">{primary}<Link to="/try" className="ld-btn ld-ghost"><Play size={17} aria-hidden="true"/>Try a sample lesson</Link></div>
     <p className="ld-fine">{returning?<>Welcome back. Your progress is on this device.</>:<>Already learning on another device? <Link to="/account">Sign in</Link></>}</p>
    </div>
    <div className="ld-hero-art" aria-hidden="true">
     <span lang="ur" className="ld-glyph g1 urdu">ب</span><span lang="ur" className="ld-glyph g2 urdu">ج</span><span lang="ur" className="ld-glyph g3 urdu">س</span>
     <figure className="ld-phone ld-phone-main"><img src={shotLesson} alt="" width={540} height={1169} fetchPriority="high"/></figure>
     <figure className="ld-phone ld-phone-back"><img src={shotLearn} alt="" width={540} height={1169}/></figure>
     <img className="ld-mascot" src={mascot} alt="" width={400} height={400}/>
    </div>
   </div></section>

   <section className="ld-facts" aria-label="At a glance"><div className="ld-wrap ld-facts-row">
    <div><strong>{totalLessons}</strong><span>lessons</span></div><div><strong>{stageCount}</strong><span>stages, letters to stories</span></div><div><strong>{languages.length}</strong><span>guide languages</span></div><div><strong>₹0</strong><span>the whole course</span></div>
   </div></section>

   <section id="how" className="ld-section"><div className="ld-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">How you learn</p><h2>Short activities that teach, not just test</h2><p>Every screen below is the real app.</p></div>
    <div className="ld-methods">{methods.map((m,i)=>{const Icon=m.icon;return <article key={m.title} className={`ld-method ${i%2?'flip':''}`} data-reveal>
     <figure className="ld-phone"><img src={m.shot} alt={m.alt} width={540} height={1169} loading="lazy" decoding="async"/></figure>
     <div><span className="ld-icon"><Icon size={22} aria-hidden="true"/></span><h3>{m.title}</h3><p>{m.body}</p></div></article>;})}
    </div>
   </div></section>

   <section className="ld-section ld-tinted" aria-labelledby="ld-demo-title"><div className="ld-wrap ld-demo-grid">
    <div data-reveal><p className="ld-kicker">Try it here</p><h2 id="ld-demo-title">Can you tell them apart?</h2><p>Many Urdu letters share a shape and differ only by their dots. This is the kind of practice Alif builds on. For the full experience, with sound, try the first lesson.</p>
     <Link to="/try" className="ld-btn ld-primary">Try the first lesson<ArrowRight size={18} aria-hidden="true"/></Link></div>
    <LetterDemo/>
   </div></section>

   <section id="course" className="ld-section"><div className="ld-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">The course</p><h2>From your first letter to complete stories</h2><p>A {planDays}-day plan keeps each day short. Take it faster or slower: nothing expires.</p></div>
    <ol className="ld-path">{stages.map((s,i)=><li key={s.id} data-reveal><span className="ld-node">{i+1}</span><div><h3>{s.title.en}</h3><p>{s.summary.en}</p><small>Lessons {s.first}–{s.last}</small></div></li>)}</ol>
    <div className="ld-langs" data-reveal><Globe size={20} aria-hidden="true"/><span>Instructions in</span><ul>{languages.map(l=><li key={l.id} lang={l.id} dir={l.id==='ar'||l.id==='ur'?'rtl':undefined}>{l.native}</li>)}</ul></div>
   </div></section>

   <section id="families" className="ld-section ld-tinted"><div className="ld-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">For every learner</p><h2>One course, three ways to see it</h2><p>Choose who is learning and the screens adapt. The lessons and progress stay the same.</p></div>
    <div className="ld-audiences">{audiences.map(a=><article key={a.who} className="ld-card" data-reveal><p className="ld-who">{a.who}</p><h3>{a.title}</h3><ul>{a.points.map(p=><li key={p}><Check size={17} aria-hidden="true"/>{p}</li>)}</ul></article>)}</div>
   </div></section>

   <section className="ld-section ld-tight"><div className="ld-wrap ld-two">
    <article className="ld-card ld-feature" data-reveal><span className="ld-icon"><Smartphone size={22} aria-hidden="true"/></span><h2>Free, with an optional account</h2>
     <ul><li><Check size={17} aria-hidden="true"/>Start straight away: no sign-up, no email</li><li><Check size={17} aria-hidden="true"/>Progress is saved on your device</li><li><Check size={17} aria-hidden="true"/>Adults can add a free account to sync across devices</li><li><Check size={17} aria-hidden="true"/>Export or delete your account whenever you like</li></ul></article>
    <article className="ld-card ld-feature" data-reveal><span className="ld-icon"><WifiOff size={22} aria-hidden="true"/></span><h2>Works offline, with limits</h2>
     <ul><li><Check size={17} aria-hidden="true"/>Lessons and pages you have opened keep working</li><li><Check size={17} aria-hidden="true"/>Download parts of the course with their recordings</li><li className="ld-limit"><X size={17} aria-hidden="true"/>Reading aloud needs the internet for speech recognition</li><li className="ld-limit"><X size={17} aria-hidden="true"/>Syncing needs the internet; the first visit needs a connection</li></ul></article>
   </div></section>

   <section className="ld-section ld-safe"><div className="ld-wrap ld-safe-row" data-reveal>
    <ShieldCheck size={34} aria-hidden="true"/><div><h2>Made with families in mind</h2><p>No advertising and no tracking cookies. Children learn without an account, cannot buy anything, and a grown-up must pass a quick check before the microphone or account settings can be used. <Link to="/privacy">Read the privacy policy</Link></p></div>
   </div></section>

   <section id="faq" className="ld-section"><div className="ld-wrap ld-faq-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">Questions</p><h2>Frequently asked</h2></div>
    <div className="ld-faq">{faqs.map(([q,a])=><details key={q} data-reveal><summary>{q}</summary><div>{a}</div></details>)}</div>
   </div></section>

   <section className="ld-final"><div className="ld-wrap ld-final-row" data-reveal>
    <img src={mascot} alt="" width={400} height={400} loading="lazy"/><div><h2>Your first letter is one tap away</h2><p>Free, no sign-up, and your progress stays on your device.</p>
     <div className="ld-ctas">{primary}<Link to="/try" className="ld-btn ld-ghost on-dark"><PenLine size={17} aria-hidden="true"/>Try a sample lesson</Link></div></div>
   </div></section>
  </main>

  <footer className="ld-footer"><div className="ld-wrap ld-footer-row">
   <div><span className="brand" dir="ltr"><span lang="ur" className="brand-mark urdu">ا</span><span>alif<span className="brand-dot">.</span></span></span><p>An ARUSA product. Small steps, real progress.</p></div>
   <nav aria-label="Legal and contact"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><a href="mailto:alif@arusa.app">alif@arusa.app</a><Link to="/account">Sign in</Link></nav>
  </div></footer>
 </div>;
}

// A three-question look-alike drill built from the alphabet alone: the same idea as the lessons, no licensed content.
const rounds:{g:string;opts:string[]}[]=[{g:'ت',opts:['ث','ب','ت','پ']},{g:'خ',opts:['ج','خ','ح','چ']},{g:'ش',opts:['س','ص','ض','ش']}];
function LetterDemo(){
 const[i,setI]=useState(0);const[picked,setPicked]=useState<string|null>(null);const[score,setScore]=useState(0);
 if(i>=rounds.length)return <div className="ld-demo" data-reveal><p className="ld-demo-q">You got {score} of {rounds.length}.</p><p>The lessons add sound, words and mistakes that teach.</p>
  <button type="button" className="ld-btn ld-ghost" onClick={()=>{setI(0);setScore(0);setPicked(null);}}><RefreshCw size={16} aria-hidden="true"/>Play again</button></div>;
 const{g,opts}=rounds[i]!;
 return <div className="ld-demo" data-reveal>
  <p className="ld-demo-count">{i+1} / {rounds.length}</p><p className="ld-demo-q">Which one is <strong>{nameOf(g)}</strong>?</p>
  <div className="ld-demo-opts">{opts.map((o,n)=>{const state=picked?(o===g?'right':o===picked?'wrong':''):'';return <button key={o} type="button" lang="ur" aria-label={`Option ${n+1}`} className={`urdu ${state}`} disabled={!!picked} onClick={()=>{setPicked(o);if(o===g)setScore(s=>s+1);}}>{o}</button>;})}</div>
  <p className="ld-demo-feedback" role="status">{picked?(picked===g?`Right: ${nameOf(g)}.`:`That one is ${nameOf(picked)}. ${nameOf(g)} is highlighted.`):'\u00a0'}</p>
  <button type="button" className="ld-btn ld-small ld-primary" disabled={!picked} onClick={()=>{setI(i+1);setPicked(null);}}>Next</button>
 </div>;
}
