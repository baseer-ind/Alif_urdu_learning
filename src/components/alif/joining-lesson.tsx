// Joining and word building (Phase 2, slice 3 prototype).
// 1. Watch one letter change shape in real curriculum words. 2. Meet the letters that stop joining,
// then sort some. 3. Build curriculum words letter by letter; each tap reshapes the whole word in the
// font, so the learner sees the join happen. Difficulty follows the learner: a clean build skips ahead
// and adds look-alike tiles; a build with mistakes stays at the level and keeps the hints on.
import {Link} from '@tanstack/react-router';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,Pause,Play} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {ActionBar,Guide,autoKey,lessonCopy,readAuto,useAutoAdvance} from '@/components/alif/letter-lesson';
import {useProgress} from '@/lib/progress';
import {letters,localDate,text,type Text} from '@/lib/learning';
import {explainMistake,familyOf} from '@/lib/letter-marks';
import {levelOf,recordAttempt} from '@/lib/mastery';
import {buildWords,checkNext,formOf,joinsForward,nonJoining,piecesOf,positionIn,positionText,type BuildWord,type Position} from '@/lib/joining';

const fill=(s:string,v:Record<string,string>)=>s.replace(/\{(\w+)\}/g,(_,k:string)=>v[k]??'');
const T={
 watchTitle:text('One letter, four shapes','एक अक्षर, चार रूप','حرف واحد، أربعة أشكال','একটি অক্ষর, চারটি রূপ','Una letra, cuatro formas','ایک حرف، چار شکلیں'),
 watchText:text('ت changes shape when it joins the letters around it. Tap a shape to see it in a word.','ت आसपास के अक्षरों से जुड़कर रूप बदलता है। किसी रूप पर टैप करके उसे शब्द में देखें।','يتغيّر شكل ت عندما يتّصل بما حوله. اضغط شكلًا لتراه في كلمة.','ت পাশের অক্ষরের সাথে জুড়লে রূপ বদলায়। একটি রূপে চাপ দিয়ে শব্দে দেখো।','ت cambia de forma al unirse a las letras de alrededor. Toca una forma para verla en una palabra.','ت آس پاس کے حروف سے جڑ کر شکل بدلتا ہے۔ کسی شکل پر ٹیپ کر کے اسے لفظ میں دیکھیں۔'),
 aloneNote:text('On its own: nothing to join.','अकेले: जोड़ने को कुछ नहीं।','وحده: لا شيء يتّصل به.','একা: জোড়ার কিছু নেই।','Sola: nada que unir.','اکیلا: جوڑنے کو کچھ نہیں۔'),
 toStops:text('Now the letters that stop','अब रुकने वाले अक्षर','الآن الحروف التي تتوقّف','এবার থেমে যাওয়া অক্ষর','Ahora, las letras que se detienen','اب رکنے والے حروف'),
 apartTitle:text('Ten letters never join the next one','दस अक्षर अगले से कभी नहीं जुड़ते','عشرة حروف لا تتّصل بما بعدها','দশটি অক্ষর পরেরটির সাথে কখনো জোড়ে না','Diez letras nunca se unen a la siguiente','دس حروف اگلے حرف سے کبھی نہیں جڑتے'),
 apartText:text('They join the letter before them, then stop. The next letter starts a new piece, like in {w}.','ये पिछले अक्षर से जुड़ते हैं, फिर रुक जाते हैं। अगला अक्षर नया टुकड़ा शुरू करता है, जैसे {w} में।','تتّصل بما قبلها ثم تتوقّف، فيبدأ الحرف التالي قطعة جديدة، كما في {w}.','এরা আগের অক্ষরের সাথে জোড়ে, তারপর থামে। পরের অক্ষর নতুন অংশ শুরু করে, যেমন {w}-এ।','Se unen a la letra anterior y se detienen. La siguiente empieza una pieza nueva, como en {w}.','یہ پچھلے حرف سے جڑتے ہیں، پھر رک جاتے ہیں۔ اگلا حرف نیا ٹکڑا شروع کرتا ہے، جیسے {w} میں۔'),
 sortTitle:text('Sort them: tap a letter, then a box. You can also drag.','छाँटें: अक्षर, फिर डिब्बा टैप करें। खींच भी सकते हैं।','صنّفها: اضغط حرفًا ثم صندوقًا، أو اسحبه.','সাজাও: একটি অক্ষর, তারপর একটি বাক্সে চাপো। টেনেও আনতে পারো।','Ordénalas: toca una letra y luego una caja. También puedes arrastrar.','ترتیب دیں: پہلے حرف، پھر خانہ ٹیپ کریں۔ گھسیٹ بھی سکتے ہیں۔'),
 joins:text('Joins the next letter','अगले से जुड़ता है','يتّصل بما بعده','পরেরটির সাথে জোড়ে','Se une a la siguiente','اگلے سے جڑتا ہے'),
 stops:text('Stops after itself','खुद के बाद रुकता है','يتوقّف بعده','নিজের পরে থামে','Se detiene después','اپنے بعد رک جاتا ہے'),
 wrongStops:text('{g} never joins the next letter: see {w}, where the next letter starts fresh.','{g} अगले अक्षर से नहीं जुड़ता: {w} देखें, वहाँ अगला अक्षर अलग शुरू होता है।','{g} لا يتّصل بما بعده: انظر {w}، حيث يبدأ الحرف التالي منفصلًا.','{g} পরের অক্ষরের সাথে জোড়ে না: {w} দেখো, সেখানে পরের অক্ষর আলাদা শুরু হয়।','{g} nunca se une a la siguiente: mira {w}, donde la siguiente empieza aparte.','{g} اگلے حرف سے نہیں جڑتا: {w} دیکھیں، وہاں اگلا حرف الگ شروع ہوتا ہے۔'),
 wrongJoins:text('{g} does join the next letter: see {w}.','{g} अगले अक्षर से जुड़ता है: {w} देखें।','{g} يتّصل بما بعده: انظر {w}.','{g} পরের অক্ষরের সাথে জোড়ে: {w} দেখো।','{g} sí se une a la siguiente: mira {w}.','{g} اگلے حرف سے جڑتا ہے: {w} دیکھیں۔'),
 sorted:text('All sorted. Only these ten letters stop; every other letter joins.','सब छँट गए। सिर्फ़ ये दस अक्षर रुकते हैं; बाकी सब जुड़ते हैं।','تمّ التصنيف. هذه الحروف العشرة فقط تتوقّف، وسائر الحروف تتّصل.','সব সাজানো হলো। শুধু এই দশটি থামে; বাকি সব জোড়ে।','Todo ordenado. Solo estas diez se detienen; las demás se unen.','سب ترتیب ہو گئے۔ صرف یہ دس حروف رکتے ہیں؛ باقی سب جڑتے ہیں۔'),
 buildChild:text('Build {w}! Tap the letters in order, starting on the right.','{w} बनाओ! दाईं ओर से शुरू करके अक्षर क्रम से टैप करो।','ابنِ {w}! اضغط الحروف بالترتيب من اليمين.','{w} বানাও! ডান দিক থেকে ক্রমে অক্ষরে চাপো।','¡Construye {w}! Toca las letras en orden, desde la derecha.','{w} بنائیں! دائیں سے شروع کر کے حروف ترتیب سے ٹیپ کریں۔'),
 buildAdult:text('Build {w}. Tap or drag the letters in order, right to left.','{w} बनाएँ। अक्षर क्रम से टैप करें या खींचें, दाएँ से बाएँ।','ابنِ {w}. اضغط الحروف أو اسحبها بالترتيب من اليمين إلى اليسار.','{w} বানান। অক্ষরগুলো ক্রমে চাপুন বা টানুন, ডান থেকে বাঁয়ে।','Construye {w}. Toca o arrastra las letras en orden, de derecha a izquierda.','{w} بنائیں۔ حروف ترتیب سے ٹیپ کریں یا گھسیٹیں، دائیں سے بائیں۔'),
 startsHere:text('The word starts here, on the right','शब्द यहाँ दाईं ओर से शुरू होता है','تبدأ الكلمة هنا، على اليمين','শব্দ এখানে, ডান দিক থেকে শুরু','La palabra empieza aquí, a la derecha','لفظ یہاں دائیں طرف سے شروع ہوتا ہے'),
 first:text('{g} starts the word.','{g} से शब्द शुरू होता है।','تبدأ الكلمة بـ{g}.','{g} দিয়ে শব্দ শুরু।','{g} empieza la palabra.','لفظ {g} سے شروع ہوتا ہے۔'),
 joined:text('{p} joined {g} and took its {pos} shape.','{p} {g} से जुड़ा और अपना "{pos}" रूप ले लिया।','اتّصل {p} بـ{g} وأخذ شكل "{pos}".','{p} {g}-এর সাথে জুড়ে "{pos}" রূপ নিল।','{p} se unió a {g} y tomó su forma de "{pos}".','{p} {g} سے جڑا اور اپنی "{pos}" شکل لے لی۔'),
 fresh:text('{p} never joins the next letter, so {g} starts a new piece.','{p} अगले अक्षर से नहीं जुड़ता, इसलिए {g} नया टुकड़ा शुरू करता है।','{p} لا يتّصل بما بعده، فيبدأ {g} قطعة جديدة.','{p} পরের অক্ষরের সাথে জোড়ে না, তাই {g} নতুন অংশ শুরু করে।','{p} no se une a la siguiente, así que {g} empieza una pieza nueva.','{p} اگلے حرف سے نہیں جڑتا، اس لیے {g} نیا ٹکڑا شروع کرتا ہے۔'),
 built:text('You built {w}: {m}.','आपने {w} बनाया: {m}।','بنيت {w}: {m}.','তুমি {w} বানালে: {m}।','Construiste {w}: {m}.','آپ نے {w} بنایا: {m}۔'),
 pieces:text('pieces','टुकड़े','قطع','অংশ','piezas','ٹکڑے'),
 doneTitle:text('Words built','शब्द बन गए','بُنيت الكلمات','শব্দ বানানো হলো','Palabras construidas','الفاظ بن گئے'),
 cleanBuild:text('built right first time','पहली बार में सही बना','بُنيت صحيحة من أول مرة','প্রথমবারেই ঠিক','bien a la primera','پہلی بار میں درست بنا'),
 helpedBuild:text('built after a mistake','गलती के बाद बना','بُنيت بعد خطأ','ভুলের পরে বানানো','construida tras un error','غلطی کے بعد بنا'),
 prototype:text('Prototype lesson for review: no XP is awarded.','समीक्षा के लिए प्रोटोटाइप पाठ: कोई XP नहीं मिलता।','درس تجريبي للمراجعة: لا تُمنح نقاط XP.','পর্যালোচনার জন্য নমুনা পাঠ: কোনো XP দেওয়া হয় না।','Lección prototipo para revisión: no da XP.','جائزے کے لیے نمونہ سبق: کوئی XP نہیں ملتا۔'),
 back:text('Back to Practise','अभ्यास पर वापस','العودة إلى التدريب','অনুশীলনে ফেরো','Volver a Práctica','مشق پر واپس'),
};
// Curriculum example words for ت in each position (from the letters' own example words).
const demo:{pos:Position;word:string}[] = [{pos:'alone',word:'ت'},{pos:'start',word:'تارا'},{pos:'middle',word:'کتاب'},{pos:'end',word:'وقت'}];
const exampleFor=(g:string)=>letters.find(l=>l.glyph===g)?.word??g;
const reduced=()=>typeof window!=='undefined'&&Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// The word with one letter (by index) coloured; inline colour keeps the font's joins intact.
function Marked({word,at,className=''}:{word:string;at:number;className?:string}){const c=[...word];
 if(at<0||at>=c.length)return <span lang="ur" dir="rtl" className={`urdu ${className}`}>{word}</span>;
 return <span lang="ur" dir="rtl" className={`urdu ${className}`}>{c.slice(0,at).join('')}<span className="jl-mark">{c[at]}</span>{c.slice(at+1).join('')}</span>;}

type Step={type:'watch'}|{type:'apart'}|{type:'build';word:number;distractors:number}|{type:'done'};
type Result={word:number;clean:boolean};

export function JoiningLesson(){
 const{progress,t}=useProgress();const child=progress.learner!=='adult';
 // Start past the words this learner already builds reliably.
 const startAt=useMemo(()=>{const i=buildWords.findIndex(w=>levelOf(progress.skills?.[`word:${w.glyph}`])<2);return i<0?0:Math.min(i,buildWords.length-3);},[]);// eslint-disable-line react-hooks/exhaustive-deps
 const[step,setStep]=useState<Step>({type:'watch'});const[results,setResults]=useState<Result[]>([]);const[auto,setAuto]=useState(readAuto);
 const stepRef=useRef<HTMLDivElement>(null);const moved=useRef(false);
 useEffect(()=>{if(moved.current)stepRef.current?.querySelector<HTMLElement>('.il-prompt, h1')?.focus();moved.current=true;},[step]);
 const toggleAuto=()=>setAuto(v=>{try{localStorage.setItem(autoKey,v?'0':'1');}catch{/* storage optional */}return !v;});
 const afterBuild=(r:Result,distractors:number)=>{const all=[...results,r];setResults(all);
  // Adaptive: three words per lesson; a clean build skips a level and adds look-alike tiles.
  if(all.length>=3){setStep({type:'done'});return;}
  const built=new Set(all.map(x=>x.word));const want=Math.min(r.word+(r.clean?2:1),buildWords.length-1);
  const next=[...buildWords.keys()].filter(i=>!built.has(i)).sort((a,b)=>Math.abs(a-want)-Math.abs(b-want))[0]??want;
  setStep({type:'build',word:next,distractors:r.clean?Math.min(distractors+1,3):distractors});};
 const total=5,done=step.type==='watch'?0:step.type==='apart'?1:step.type==='build'?2+results.length:total;
 if(step.type==='done')return <JoinSummary results={results}/>;
 return <div className={`lesson-container il jl ${child?'il-child':'il-adult'}`}>
  <div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(T.back)}><Link to="/practice"><ArrowLeft/></Link></Button>
   <div className="progress-track" role="progressbar" aria-label={t(lessonCopy.progress)} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}><span className="lesson-progress" style={{width:`${Math.round(done/total*100)}%`}}/></div>
   <button type="button" className="auto-toggle" aria-pressed={auto} onClick={toggleAuto} aria-label={t(lessonCopy.auto)} title={t(lessonCopy.auto)}>{auto?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}<span>{t(lessonCopy.auto)}</span></button></div>
  <div ref={stepRef} key={step.type==='build'?`b${results.length}`:step.type} className="il-step">
   {step.type==='watch'?<Watch child={child} onNext={()=>setStep({type:'apart'})}/>
   :step.type==='apart'?<Apart child={child} auto={auto} onNext={()=>setStep({type:'build',word:startAt,distractors:0})}/>
   :<Build child={child} auto={auto} word={buildWords[step.word]!} index={step.word} distractors={step.distractors} onDone={clean=>afterBuild({word:step.word,clean},step.distractors)}/>}
  </div>
 </div>;
}

function Watch({child,onNext}:{child:boolean;onNext:()=>void}){
 const{t}=useProgress();const[at,setAt]=useState(0);const[playing,setPlaying]=useState(()=>!reduced());
 // Plays through the four shapes once, then stops; any tap takes over.
 useEffect(()=>{if(!playing)return;if(at>=demo.length-1){setPlaying(false);return;}const id=setTimeout(()=>setAt(a=>a+1),1700);return()=>clearTimeout(id);},[playing,at]);
 const d=demo[at]!;const idx=[...d.word].indexOf('ت');
 return <>
  <Guide child={child}><strong>{t(T.watchTitle)}.</strong> {t(T.watchText)}</Guide>
  <div className="jl-stage">
   <div className="jl-form" aria-hidden="true"><span key={d.pos} lang="ur" className="urdu jl-morph">{formOf('ت',d.pos)}</span></div>
   <p className="jl-word" key={`w${at}`}>{d.pos==='alone'?<span className="jl-note">{t(T.aloneNote)}</span>:<Marked word={d.word} at={idx} className="jl-morph"/>}</p>
   <div className="jl-positions" role="group" aria-label={t(T.watchTitle)}>{demo.map((x,i)=><button key={x.pos} type="button" aria-pressed={i===at} className={`jl-pos ${i===at?'on':''}`} onClick={()=>{setPlaying(false);setAt(i);}}>
    <span lang="ur" className="urdu" aria-hidden="true">{formOf('ت',x.pos)}</span><small>{t(positionText[x.pos])}</small></button>)}</div>
  </div>
  <div className="lesson-actions il-actions"><span/><Button variant="learn" onClick={onNext}>{t(T.toStops)}</Button></div>
 </>;
}

// Shared tap-or-drag: the tile picked up follows the pointer; dropping on a [data-drop] target places it.
function useDrag(onDrop:(item:string,target:string)=>void){
 type Drag={g:string;x:number;y:number;sx:number;sy:number;moved:boolean};
 const[drag,setDrag]=useState<Drag|null>(null);const live=useRef<Drag|null>(null);const drop=useRef(onDrop);drop.current=onDrop;const justDropped=useRef({g:'',t:0});
 const active=drag!==null;
 useEffect(()=>{if(!active)return;
  const move=(e:PointerEvent)=>{const d=live.current;if(!d)return;live.current={...d,x:e.clientX,y:e.clientY,moved:d.moved||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>8};setDrag(live.current);};
  const up=(e:PointerEvent)=>{const d=live.current;live.current=null;setDrag(null);if(!d?.moved)return;justDropped.current={g:d.g,t:Date.now()};
   const hit=document.elementsFromPoint(e.clientX,e.clientY).map(el=>(el as HTMLElement).closest?.('[data-drop]') as HTMLElement|null).find(Boolean);if(hit)drop.current(d.g,hit.dataset['drop']!);};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  return()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);};},[active]);
 const start=(g:string)=>(e:React.PointerEvent)=>{if(e.pointerType==='mouse'&&e.button!==0)return;live.current={g,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};setDrag(live.current);};
 const wasDrag=(g:string)=>justDropped.current.g===g&&Date.now()-justDropped.current.t<400;// the click that ends a drag is not a tap
 const ghost=drag?.moved?<span className="jl-ghost urdu" lang="ur" aria-hidden="true" style={{left:drag.x,top:drag.y}}>{drag.g}</span>:null;
 return{start,wasDrag,ghost,dragging:drag?.moved?drag.g:null};
}

const SORT=['ب','ر','ج','و','ک','ا'];
function Apart({child,auto,onNext}:{child:boolean;auto:boolean;onNext:()=>void}){
 const{t}=useProgress();const[sorted,setSorted]=useState<Record<string,'joins'|'stops'>>({});const[sel,setSel]=useState<string|null>(null);const[bad,setBad]=useState<{g:string;bin:'joins'|'stops'}|null>(null);const mistakes=useRef(0);
 const done=SORT.every(g=>sorted[g]);const counting=useAutoAdvance(auto&&done&&mistakes.current===0,onNext,child?1800:1200);
 const put=(g:string,bin:string)=>{if(sorted[g]||(bin!=='joins'&&bin!=='stops'))return;const right=joinsForward(g)?'joins':'stops';
  if(bin===right){setSorted(s=>({...s,[g]:right}));setBad(null);setSel(null);}else{mistakes.current++;setBad({g,bin});setSel(null);}};
 const{start,wasDrag,ghost,dragging}=useDrag(put);
 const pieces=piecesOf([...'انار']);
 return <>
  <Guide child={child}><strong>{t(T.apartTitle)}.</strong> {fill(t(T.apartText),{w:'انار'})}</Guide>
  <div className="jl-stage jl-apart">
   <p className="jl-pieces" dir="rtl" aria-label={`انار: ${pieces.length} ${t(T.pieces)}`}>{pieces.map((p,i)=><span key={i} lang="ur" className="urdu jl-piece" style={{animationDelay:`${i*.35}s`}}>{p}</span>)}</p>
   <p dir="rtl" className="jl-stoppers">{[...nonJoining].map(g=><span key={g} lang="ur" className="urdu">{g}</span>)}</p>
  </div>
  <p className="jl-sub">{t(T.sortTitle)}</p>
  <div className="jl-bins">{(['joins','stops'] as const).map(bin=><button key={bin} type="button" data-drop={bin} className={`jl-bin ${bin} ${sel||dragging?'ready':''} ${bad?.bin===bin?'il-shake':''}`} onClick={()=>sel&&put(sel,bin)}>
   <strong>{t(bin==='joins'?T.joins:T.stops)}</strong><span lang="ur" dir="rtl" className="urdu">{SORT.filter(g=>sorted[g]===bin).join(' ')}</span></button>)}</div>
  <div className="jl-bank sort" dir="rtl">{SORT.filter(g=>!sorted[g]).map(g=><button key={g} type="button" lang="ur" className={`il-tile urdu small jl-tile ${sel===g?'picked':''} ${dragging===g?'lifted':''}`} aria-pressed={sel===g} onPointerDown={start(g)} onClick={()=>{if(!wasDrag(g))setSel(sel===g?null:g);}}>{g}</button>)}</div>
  {done?<FeedbackPanel good>{t(T.sorted)}</FeedbackPanel>
  :bad?<FeedbackPanel good={false}>{fill(t(joinsForward(bad.g)?T.wrongJoins:T.wrongStops),{g:bad.g,w:exampleFor(bad.g)})}</FeedbackPanel>:null}
  <ActionBar ready={done} counting={counting} delay={child?1800:1200} onNext={onNext}/>
  {ghost}
 </>;
}

// Tiles: the word's letters plus look-alikes from the same shape family, in a fixed shuffled order.
function bankFor(word:BuildWord,index:number,distractors:number):string[]{
 const extra:string[]=[];for(const g of word.letters)for(const f of familyOf(g))if(extra.length<distractors&&!word.letters.includes(f)&&!extra.includes(f))extra.push(f);
 const all=[...word.letters,...extra];return all.map((g,i)=>({g,k:(i*7+index*3+5)%all.length+i/100})).sort((a,b)=>a.k-b.k).map(x=>x.g);
}

function Build({child,auto,word,index,distractors,onDone}:{child:boolean;auto:boolean;word:BuildWord;index:number;distractors:number;onDone:(clean:boolean)=>void}){
 const{t,setProgress}=useProgress();
 const bank=useMemo(()=>bankFor(word,index,distractors),[word,index,distractors]);
 const[used,setUsed]=useState<number[]>([]);const[miss,setMiss]=useState<{g:string;msg:Text}|null>(null);const[shake,setShake]=useState<number|null>(null);const wrong=useRef(0);
 const placed=used.map(i=>bank[i]!);const complete=placed.length===word.letters.length;const clean=complete&&wrong.current===0;
 const delay=child?2200:1500;const counting=useAutoAdvance(auto&&clean,()=>onDone(true),delay);
 const place=(i:number)=>{if(complete||used.includes(i))return;const g=bank[i]!;const r=checkNext(word,placed.length,g);
  if(r.kind==='ok'){const next=[...used,i];setUsed(next);setMiss(null);
   if(next.length===word.letters.length)setProgress(p=>({...p,skills:recordAttempt(p.skills,`word:${word.glyph}`,{kind:'build',wrong:wrong.current,hints:0},localDate())}));return;}
  wrong.current++;setShake(i);setTimeout(()=>setShake(s=>s===i?null:s),400);
  const expected=word.letters[placed.length]!;
  // A look-alike gets the dots explanation; anything else gets the reading-order one.
  const look=r.kind==='notInWord'&&familyOf(expected).includes(g);
  const ei=letters.findIndex(l=>l.glyph===expected),gi=letters.findIndex(l=>l.glyph===g);
  setMiss({g,msg:look&&ei>=0&&gi>=0?explainMistake(ei,gi,'look').text:r.text});};
 const{start,wasDrag,ghost}=useDrag((g,target)=>{if(target!=='word')return;const i=bank.findIndex((b,j)=>b===g&&!used.includes(j));if(i>=0)place(i);});
 const last=placed.length-1;
 let status:string|null=null;
 if(placed.length===1)status=fill(t(T.first),{g:placed[0]!});
 else if(placed.length>1){const p=placed[last-1]!,g=placed[last]!;status=joinsForward(p)?fill(t(T.joined),{p,g,pos:t(positionText[positionIn(placed,last-1)])}):fill(t(T.fresh),{p,g});}
 // After a mistake the next tile glows, so the learner is never stuck.
 const hintAt=miss?bank.findIndex((b,j)=>b===word.letters[placed.length]&&!used.includes(j)):-1;
 return <>
  <Guide child={child}>{t(child?T.buildChild:T.buildAdult).split('{w}').map((part,i)=><span key={i}>{i>0&&<span lang="ur" className="urdu jl-target">{word.glyph}</span>}{part}</span>)} <span className="il-sound">{t(word.meaning)}</span></Guide>
  <div className={`jl-stage jl-build ${complete?'complete':''}`} data-drop="word">
   {placed.length?<p className="jl-built" key={placed.length}><Marked word={placed.join('')} at={complete?-1:last} className="jl-fuse"/></p>
   :<p className="jl-empty">{t(T.startsHere)}</p>}
   <ol className="jl-strip" dir="rtl" aria-label={t(T.watchTitle)}>{placed.map((g,i)=>{const pos=positionIn(placed,i);
    return <li key={i} className={i===last?'new':''}><span lang="ur" className="urdu">{formOf(g,pos)}</span><small>{t(positionText[pos])}</small>{i<last&&<i className={joinsForward(g)?'link':'gap'} aria-hidden="true"/>}</li>;})}</ol>
  </div>
  {complete?<FeedbackPanel good>{fill(t(T.built),{w:word.glyph,m:`${word.roman} · ${t(word.meaning)}`})}</FeedbackPanel>
  :miss?<FeedbackPanel good={false}>{t(miss.msg)}</FeedbackPanel>
  :status?<FeedbackPanel good>{status}</FeedbackPanel>:null}
  <div className="jl-bank" dir="rtl">{bank.map((g,i)=><button key={i} type="button" lang="ur" className={`il-tile urdu small jl-tile ${used.includes(i)?'used':''} ${i===hintAt?'hint':''} ${shake===i?'il-shake':''}`} aria-disabled={used.includes(i)||complete||undefined} onPointerDown={used.includes(i)||complete?undefined:start(g)} onClick={()=>{if(!wasDrag(g))place(i);}}>{g}</button>)}</div>
  <ActionBar ready={complete} counting={counting} delay={delay} onNext={()=>onDone(clean)}/>
  {ghost}
 </>;
}

function JoinSummary({results}:{results:Result[]}){
 const{progress,t}=useProgress();
 useEffect(()=>{const h=document.querySelector<HTMLElement>('.il-done h1');if(h){h.tabIndex=-1;h.focus();}},[]);
 return <div className="onboarding il-done"><Mascot/><PageTitle title={t(T.doneTitle)} subtitle={t(T.prototype)}/>
  <section className="il-summary"><ul>{results.map((r,i)=>{const w=buildWords[r.word]!;const level=levelOf(progress.skills?.[`word:${w.glyph}`]);
   return <li key={i}><span lang="ur" className="urdu">{w.glyph}</span><span><strong>{w.roman} · {t(w.meaning)}</strong><small>{t(r.clean?T.cleanBuild:T.helpedBuild)}</small></span><span className={`il-level l${level}`}>{t(lessonCopy.levels[level]!)}</span></li>;})}</ul></section>
  <Button asChild variant="learn" size="lg"><Link to="/practice">{t(T.back)}</Link></Button></div>;
}
