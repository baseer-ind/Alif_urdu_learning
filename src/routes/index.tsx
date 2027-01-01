import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,Menu,Globe,PenLine,Play,RefreshCw,ShieldCheck,Smartphone,Sparkles,WifiOff,X} from 'lucide-react';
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

import {site,siteLang,rtl,type SiteLang} from '@/lib/site-copy';
import type {Language,Text} from '@/lib/learning';

// The public website. The app itself starts at /learn; this page is for people deciding whether to start.
// Every claim here is checked against the app and the privacy page: no ratings, testimonials or invented numbers.
// Each language has its own address (/?lang=ur) so search engines index it; English is plain /.
const origin='https://alif.arusa.app/';
const urlFor=(l:Language)=>l==='en'?origin:`${origin}?lang=${l}`;
const fill=(s:string,v:Record<string,string|number>)=>s.replace(/\{(\w+)\}/g,(m,k:string)=>k in v?String(v[k]):m);
const pick=(l:Language)=>(x:Text)=>x[l]??x.en;
export const Route=createFileRoute('/')({
 validateSearch:(s:Record<string,unknown>):{lang?:SiteLang}=>{const l=siteLang(s['lang']);return l==='en'?{}:{lang:l};},
 loaderDeps:({search})=>({lang:search.lang}),
 loader:({deps})=>siteLang(deps.lang),
 head:({loaderData})=>{const l=siteLang(loaderData);const t=pick(l);const title=t(site.title),description=fill(t(site.description),{n:totalLessons});
  return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:url',content:urlFor(l)},{property:'og:locale',content:l}],
   links:[{rel:'canonical',href:urlFor(l)},...languages.map(x=>({rel:'alternate',hrefLang:x.id,href:urlFor(x.id)})),{rel:'alternate',hrefLang:'x-default',href:origin}]};},
 component:Landing});

const stageCount=stages.length;
// The showcase tabs: the four ways of learning, then the daily plan. Every picture is a real app screen.
const shows=[...site.methods.map((m,i)=>({...m,shot:[shotFind,shotStory,shotRead,shotPractice][i]!})),{title:site.planTitle,body:site.planBody,alt:site.planAlt,shot:shotLearn}];
// What you'll be able to do: stage groups with an Urdu sample from the curriculum (letters, گھر home, کہانی story).
const outcomeStages=[[0,0],[1,2],[3,5]] as const;const outcomeSamples=['ب ت ث','گھر','کہانی'];

function useReturning(){
 const{progress,ready}=useProgress();const navigate=useNavigate();
 const returning=ready&&!needsOnboarding(progress);
 // An installed app opens straight into learning; the website is for the browser.
 useEffect(()=>{if(!ready)return;const standalone=window.matchMedia?.('(display-mode: standalone)').matches||(navigator as Navigator&{standalone?:boolean}).standalone===true;
  if(standalone)void navigate({to:returning?'/learn':'/welcome',replace:true});},[ready,returning,navigate]);
 return returning;
}

// The website, onboarding, the sample lesson and the app share one language: the address wins when it names one,
// otherwise a language already chosen in the app brings the visitor to that version of the site.
function useSiteLanguage(){
 const{lang}=Route.useSearch();const l=siteLang(lang);const{progress,setProgress,ready}=useProgress();const navigate=useNavigate();
 useEffect(()=>{if(!ready)return;
  if(lang){if(progress.language!==lang)setProgress(p=>({...p,language:lang}));}
  else{const saved=siteLang(progress.language);if(saved!=='en')void navigate({to:'/',search:{lang:saved as SiteLang},replace:true,hash:true});}
 },[ready,lang]);// eslint-disable-line react-hooks/exhaustive-deps
 const choose=(id:Language)=>{setProgress(p=>({...p,language:id}));void navigate({to:'/',search:id==='en'?{}:{lang:id as SiteLang},replace:true});};
 return {l,choose};
}

function LanguagePicker({l,choose,t}:{l:Language;choose:(l:Language)=>void;t:(x:Text)=>string}){
 return <label className="ld-lang"><Globe size={17} aria-hidden="true"/><span className="sr-only">{t(site.language)}</span>
  <select value={l} onChange={e=>choose(siteLang(e.target.value))}>{languages.map(x=><option key={x.id} value={x.id} lang={x.id}>{x.native}</option>)}</select></label>;
}

function Landing(){
 const returning=useReturning();const{l,choose}=useSiteLanguage();const t=pick(l);const root=useRef<HTMLDivElement>(null);
 // Sections rise in as they scroll into view; with reduced motion (or no script) they are simply there.
 useEffect(()=>{const el=root.current;if(!el||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  el.classList.add('ld-anim');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
  el.querySelectorAll('[data-reveal]:not(.in)').forEach(n=>io.observe(n));return()=>io.disconnect();},[l]);
 const arrow=<ArrowRight size={18} aria-hidden="true" className="ld-arrow"/>;
 const primary=returning?<Link to="/learn" className="ld-btn ld-primary">{t(site.continue)}{arrow}</Link>:<Link to="/welcome" className="ld-btn ld-primary">{t(site.startLearning)}{arrow}</Link>;
 const [leadA,leadB]=fill(t(site.lead),{n:totalLessons}).split('{alif}');
 const links=<><a href="#how">{t(site.navHow)}</a><a href="#course">{t(site.navCourse)}</a><a href="#families">{t(site.navFamilies)}</a><a href="#faq">{t(site.navFaq)}</a></>;
 const privacyLink=<Link to="/privacy">{t(site.privacyPolicy)}</Link>;
 return <div className="landing" ref={root} lang={l} dir={rtl(l)?'rtl':'ltr'}>
  <a href="#ld-main" className="skip-link">{t(site.skip)}</a>
  <header className="ld-header"><div className="ld-wrap ld-header-row">
   <Link to="/" search={l==='en'?{}:{lang:l as SiteLang}} className="brand" dir="ltr" aria-label={t(site.home)}><span lang="ur" className="brand-mark urdu">ا</span><span>alif<span className="brand-dot">.</span></span></Link>
   <nav className="ld-nav" aria-label={t(site.websiteNav)}>{links}</nav>
   <div className="ld-header-actions"><LanguagePicker l={l} choose={choose} t={t}/><details className="ld-menu"><summary aria-label={t(site.websiteNav)}><Menu size={22} aria-hidden="true"/></summary><nav aria-label={t(site.websiteNav)} onClick={e=>{(e.currentTarget.parentElement as HTMLDetailsElement).open=false;}}>{links}{!returning&&<Link to="/account" className="ld-menu-only">{t(site.signIn)}</Link>}</nav></details>{returning?<Link to="/learn" className="ld-btn ld-small ld-primary">{t(site.continue)}</Link>:<><Link to="/account" className="ld-link">{t(site.signIn)}</Link><Link to="/welcome" className="ld-btn ld-small ld-primary">{t(site.startFree)}</Link></>}</div>
  </div></header>

  <main id="ld-main">
   <section className="ld-hero"><div className="ld-wrap ld-hero-grid">
    <div className="ld-hero-copy">
     <p className="ld-eyebrow"><Sparkles size={15} aria-hidden="true"/>{t(site.eyebrow)}</p>
     <h1>{t(site.h1a)} <span className="ld-ink">{t(site.h1b)}</span></h1>
     <p className="ld-support">{t(site.support)}</p>
     <p className="ld-lead">{leadA}<span lang="ur" className="urdu">ا</span>{leadB}</p>
     <ul className="ld-chips" aria-label={t(site.chipsLabel)}>{site.chips.map((c,i)=><li key={i}>{t(c)}</li>)}</ul>
     <div className="ld-ctas">{primary}<Link to="/try" className="ld-btn ld-ghost"><Play size={17} aria-hidden="true"/>{t(site.trySample)}</Link></div>
     <p className="ld-fine">{returning?t(site.welcomeBack):<>{t(site.otherDevice)} <Link to="/account">{t(site.signIn)}</Link></>}</p>
    </div>
    <div className="ld-hero-art">
     <div className="ld-word-card">
      <p className="ld-word-kicker">{t(site.cardKicker)}</p>
      <div className="ld-word-stage"><span className="ld-letters urdu" lang="ur" aria-hidden="true"><span>ا</span><span>ن</span><span>ا</span><span>ر</span></span><p className="ld-word urdu" lang="ur">انار</p></div>
      <p className="ld-word-gloss"><span lang="ur-Latn">anār</span> · {t(site.cardGloss)}</p>
      <p className="ld-word-body">{t(site.cardBody)}</p>
     </div>
     <img className="ld-mascot" src={mascot} alt="" width={400} height={400}/>
     <figure className="ld-phone ld-float" aria-hidden="true"><img src={shotLesson} alt="" width={540} height={1169} fetchPriority="high"/></figure>
    </div>
   </div></section>

   <section className="ld-facts" aria-label={t(site.glance)}><div className="ld-wrap ld-facts-row">
    <div><strong>{totalLessons}</strong><span>{t(site.factLessons)}</span></div><div><strong>{stageCount}</strong><span>{t(site.factStages)}</span></div><div><strong>{languages.length}</strong><span>{t(site.factLanguages)}</span></div><div><strong>₹0</strong><span>{t(site.factFree)}</span></div>
   </div></section>

   <section id="course" className="ld-outcomes"><div className="ld-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">{t(site.outKicker)}</p><h2>{t(site.outTitle)}</h2></div>
    <ol className="ld-outcome-list">{site.outcomes.map((o,i)=>{const[a,b]=outcomeStages[i]!;return <li key={i} data-reveal><p lang="ur" className="urdu ld-sample">{outcomeSamples[i]}</p><h3>{t(o.title)}</h3><p>{t(o.body)}</p><small>{fill(t(site.lessonsRange),{a:'\u2066'+stages[a]!.first,b:stages[b]!.last+'\u2069'})}</small></li>;})}</ol>
    <p className="ld-outcome-note" data-reveal>{fill(t(site.courseSub),{n:planDays})} {t(site.instructionsIn)}: {languages.map((x,k)=><span key={x.id}>{k?', ':''}<span lang={x.id}>{x.native}</span></span>)}.</p>
   </div></section>

   <section id="how" className="ld-section"><div className="ld-wrap ld-show">
    <div data-reveal><p className="ld-kicker">{t(site.howKicker)}</p><h2>{t(site.howTitle)}</h2><p>{t(site.howSub)}</p><Showcase t={t}/></div>
   </div></section>

   <section className="ld-section ld-tinted" aria-labelledby="ld-demo-title"><div className="ld-wrap ld-demo-grid">
    <div data-reveal><p className="ld-kicker">{t(site.demoKicker)}</p><h2 id="ld-demo-title">{t(site.demoTitle)}</h2><p>{t(site.demoBody)}</p>
     <Link to="/try" className="ld-btn ld-primary">{t(site.demoTry)}{arrow}</Link></div>
    <LetterDemo t={t}/>
   </div></section>

   <section id="families" className="ld-section ld-tinted"><div className="ld-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">{t(site.famKicker)}</p><h2>{t(site.famTitle)}</h2><p>{t(site.famSub)}</p></div>
    <div className="ld-audiences">{site.audiences.map((a,i)=><article key={i} className={`ld-card ${i===2?'ld-kids':''}`} data-reveal><p className="ld-who">{t(a.who)}</p><h3>{t(a.title)}</h3><ul>{a.points.map((p,j)=><li key={j}><Check size={17} aria-hidden="true"/>{t(p)}</li>)}</ul>{i===2&&<img src={mascot} alt="" width={400} height={400} loading="lazy" className="ld-kids-mascot"/>}</article>)}</div>
   </div></section>

   <section className="ld-section ld-honest"><div className="ld-wrap">
    <h2 data-reveal>{t(site.honestTitle)}</h2>
    <div className="ld-honest-grid">
     <div data-reveal><span className="ld-icon"><Smartphone size={22} aria-hidden="true"/></span><h3>{t(site.freeTitle)}</h3><ul>{site.free.map((x,i)=><li key={i}><Check size={17} aria-hidden="true"/>{t(x)}</li>)}</ul></div>
     <div data-reveal><span className="ld-icon"><WifiOff size={22} aria-hidden="true"/></span><h3>{t(site.offlineTitle)}</h3><ul>{site.offlineYes.map((x,i)=><li key={i}><Check size={17} aria-hidden="true"/>{t(x)}</li>)}{site.offlineNo.map((x,i)=><li key={'n'+i} className="ld-limit"><X size={17} aria-hidden="true"/>{t(x)}</li>)}</ul></div>
     <div data-reveal><span className="ld-icon"><ShieldCheck size={22} aria-hidden="true"/></span><h3>{t(site.safeTitle)}</h3><p>{t(site.safeBody)} <Link to="/privacy">{t(site.readPrivacy)}</Link></p></div>
    </div>
   </div></section>

   <section id="faq" className="ld-section"><div className="ld-wrap ld-faq-wrap">
    <div className="ld-head" data-reveal><p className="ld-kicker">{t(site.faqKicker)}</p><h2>{t(site.faqTitle)}</h2></div>
    <div className="ld-faq">{site.faqs.map(([q,a],i)=>{const[before,after]=fill(t(a),{n:totalLessons,langs:languages.map(x=>x.native).join(', ')}).split('{privacy}');
     return <details key={i} data-reveal><summary>{t(q)}</summary><div>{before}{after!==undefined&&<>{privacyLink}{after}</>}</div></details>;})}</div>
   </div></section>

   <section className="ld-final"><div className="ld-wrap ld-final-row" data-reveal>
    <img src={mascot} alt="" width={400} height={400} loading="lazy" className="ld-bob"/><div><h2>{t(site.finalTitle)}</h2><p>{t(site.finalBody)}</p>
     <div className="ld-ctas">{primary}<Link to="/try" className="ld-btn ld-ghost on-dark"><PenLine size={17} aria-hidden="true"/>{t(site.trySample)}</Link></div></div>
   </div></section>
  </main>

  <footer className="ld-footer"><div className="ld-wrap ld-footer-row">
   <div><span className="brand" dir="ltr"><span lang="ur" className="brand-mark urdu">ا</span><span>alif<span className="brand-dot">.</span></span></span><p>{t(site.tagline)}</p></div>
   <nav aria-label={t(site.legalNav)}><Link to="/privacy">{t(site.privacy)}</Link><Link to="/terms">{t(site.terms)}</Link><a href="mailto:alif@arusa.app">alif@arusa.app</a><Link to="/account">{t(site.signIn)}</Link></nav>
  </div></footer>
 </div>;
}

// Tabs down the side, the chosen real screen in one phone. Arrow keys move between tabs (WAI-ARIA tabs pattern).
function Showcase({t}:{t:(x:Text)=>string}){
 const[on,setOn]=useState(0);const tabs=useRef<(HTMLButtonElement|null)[]>([]);
 const go=(n:number)=>{const k=(n+shows.length)%shows.length;setOn(k);tabs.current[k]?.focus();};
 const key=(e:React.KeyboardEvent)=>{const m:Record<string,number>={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1};const at=tabs.current.findIndex(b=>b===document.activeElement);if(e.key in m){e.preventDefault();go((at<0?on:at)+m[e.key]!);}else if(e.key==='Home'){e.preventDefault();go(0);}else if(e.key==='End'){e.preventDefault();go(shows.length-1);}};
 const x=shows[on]!;
 return <div className="ld-show-grid">
  <div role="tablist" aria-orientation="vertical" aria-label={t(site.howKicker)} className="ld-tabs" onKeyDown={key}>{shows.map((m,i)=><button key={i} ref={el=>{tabs.current[i]=el;}} type="button" role="tab" id={`ld-tab-${i}`} aria-controls="ld-tabpanel" aria-selected={i===on} tabIndex={i===on?0:-1} className="ld-tab" onClick={()=>setOn(i)}><strong>{t(m.title)}</strong><span>{t(m.body)}</span></button>)}</div>
  <div role="tabpanel" id="ld-tabpanel" aria-labelledby={`ld-tab-${on}`} className="ld-show-phone"><figure className="ld-phone" key={on}><img src={x.shot} alt={t(x.alt)} width={540} height={1169} loading="lazy" decoding="async"/></figure></div>
 </div>;
}

// A three-question look-alike drill built from the alphabet alone: the same idea as the lessons, no licensed content.
const rounds:{g:string;opts:string[]}[]=[{g:'ت',opts:['ث','ب','ت','پ']},{g:'خ',opts:['ج','خ','ح','چ']},{g:'ش',opts:['س','ص','ض','ش']}];
function LetterDemo({t}:{t:(x:Text)=>string}){
 const[i,setI]=useState(0);const[picked,setPicked]=useState<string|null>(null);const[score,setScore]=useState(0);
 if(i>=rounds.length)return <div className="ld-demo" data-reveal><p className="ld-demo-q">{fill(t(site.demoScore),{s:score,n:rounds.length})}</p><p>{t(site.demoMore)}</p>
  <button type="button" className="ld-btn ld-ghost" onClick={()=>{setI(0);setScore(0);setPicked(null);}}><RefreshCw size={16} aria-hidden="true"/>{t(site.demoAgain)}</button></div>;
 const{g,opts}=rounds[i]!;
 return <div className="ld-demo" data-reveal>
  <p className="ld-demo-count" dir="ltr">{i+1} / {rounds.length}</p><p className="ld-demo-q">{fill(t(site.demoQ),{x:nameOf(g)})}</p>
  <div className="ld-demo-opts">{opts.map((o,n)=>{const state=picked?(o===g?'right':o===picked?'wrong':''):'';return <button key={o} type="button" lang="ur" aria-label={fill(t(site.demoOption),{n:n+1})} className={`urdu ${state}`} disabled={!!picked} onClick={()=>{setPicked(o);if(o===g)setScore(s=>s+1);}}>{o}</button>;})}</div>
  <p className="ld-demo-feedback" role="status">{picked?(picked===g?fill(t(site.demoRight),{x:nameOf(g)}):fill(t(site.demoWrong),{a:nameOf(picked),b:nameOf(g)})):'\u00a0'}</p>
  <button type="button" className="ld-btn ld-small ld-primary" disabled={!picked} onClick={()=>{setI(i+1);setPicked(null);}}>{t(site.demoNext)}</button>
 </div>;
}
