// Handwriting prototype: watch a demonstration, trace with a guide that fades as the learner improves,
// then write freely and compare by eye. The engine (src/lib/handwriting.ts) checks only that ink follows
// the given path in order; it never claims the handwriting is correct. Stroke paths are labelled
// demonstration placeholders until a teacher approves real stroke data.
import {Link} from '@tanstack/react-router';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,Eraser,Eye,EyeOff,Play,Undo2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {getLetter,letters,text,type Text} from '@/lib/learning';
import {demoStrokes,feedSegment,formText,formsOf,inkPath,nextAssist,penDown,placeholderNote,replay,startTrace,traced,type Assist,type Form,type LetterModel,type Pt,type Trace} from '@/lib/handwriting';

const fill=(s:string,v:Record<string,string>)=>s.replace(/\{(\w+)\}/g,(_,k:string)=>v[k]??'');
const T={
 title:text('Write','लिखें','اكتب','লেখো','Escribe','لکھیں'),
 back:text('Back to practice','अभ्यास पर लौटें','العودة إلى التدريب','অনুশীলনে ফিরুন','Volver a practicar','مشق پر واپس'),
 letter:text('Letter','अक्षर','الحرف','অক্ষর','Letra','حرف'),
 word:text('Word','शब्द','الكلمة','শব্দ','Palabra','لفظ'),
 alone:text('Alone','अकेला','منفصل','একা','Sola','الگ'),start:text('Start','शुरू','بداية','শুরু','Inicio','شروع'),middle:text('Middle','बीच','وسط','মাঝ','Medio','درمیان'),end:text('End','आखिर','نهاية','শেষ','Final','آخر'),
 watch:text('Watch','देखें','شاهد','দেখো','Mira','دیکھیں'),trace:text('Trace','ऊपर लिखें','تتبّع','ওপরে লেখো','Repasa','اوپر لکھیں'),write:text('Write','लिखें','اكتب','লেখো','Escribe','لکھیں'),
 what:text('What to write','क्या लिखें','ماذا تكتب','কী লিখবে','Qué escribir','کیا لکھیں'),
 watchChild:text('Watch how it is written. The body goes first, from the right. Then the dots.','देखो कैसे लिखते हैं। पहले शरीर, दाईं ओर से। फिर बिंदु।','شاهد كيف يُكتب. الجسم أولًا من اليمين، ثم النقاط.','দেখো কীভাবে লেখে। আগে শরীর, ডান দিক থেকে। তারপর বিন্দু।','Mira cómo se escribe. Primero el cuerpo, desde la derecha. Luego los puntos.','دیکھیں کیسے لکھتے ہیں۔ پہلے جسم، دائیں سے۔ پھر نقطے۔'),
 watchAdult:text('Demonstration: body first, right to left, then any dots.','प्रदर्शन: पहले शरीर, दाएँ से बाएँ, फिर बिंदु।','عرض: الجسم أولًا من اليمين إلى اليسار، ثم النقاط.','প্রদর্শন: আগে শরীর, ডান থেকে বাঁয়ে, তারপর বিন্দু।','Demostración: primero el cuerpo, de derecha a izquierda; luego los puntos.','نمونہ: پہلے جسم، دائیں سے بائیں، پھر نقطے۔'),
 traceLetter:text('Start on the green dot and follow the path. Then add the dots.','हरे बिंदु से शुरू करके रास्ते पर चलो। फिर बिंदु लगाओ।','ابدأ من النقطة الخضراء واتبع المسار، ثم أضف النقاط.','সবুজ বিন্দু থেকে শুরু করে পথ ধরে চলো। তারপর বিন্দু দাও।','Empieza en el punto verde y sigue el camino. Luego añade los puntos.','سبز نقطے سے شروع کر کے راستے پر چلیں۔ پھر نقطے لگائیں۔'),
 traceFree:text('Write over the printed shape. Alif does not check this one: compare it yourself.','छपे आकार के ऊपर लिखो। इसे Alif नहीं जाँचता: खुद मिलाओ।','اكتب فوق الشكل المطبوع. لا يتحقق Alif من هذا؛ قارنه بنفسك.','ছাপা আকারের ওপর লেখো। এটা Alif যাচাই করে না: নিজে মিলিয়ে দেখো।','Escribe sobre la forma impresa. Alif no lo comprueba: compáralo tú.','چھپی شکل کے اوپر لکھیں۔ اسے Alif نہیں جانچتا: خود ملائیں۔'),
 writeIt:text('Your turn: write it with no guide, then compare.','अब तुम: बिना सहारे लिखो, फिर मिलाओ।','دورك: اكتب بلا دليل ثم قارن.','এবার তুমি: সাহায্য ছাড়া লেখো, তারপর মেলাও।','Tu turno: escríbelo sin guía y luego compara.','اب آپ: بغیر مدد لکھیں، پھر ملائیں۔'),
 noDemo:text('No writing demonstration for this form yet: only the printed shape is shown.','इस रूप का लिखने का प्रदर्शन अभी नहीं है: सिर्फ़ छपा आकार दिखता है।','لا يوجد عرض كتابة لهذا الشكل بعد: يظهر الشكل المطبوع فقط.','এই রূপের লেখার প্রদর্শন এখনো নেই: শুধু ছাপা আকার দেখানো হয়।','Aún no hay demostración de escritura para esta forma: solo se muestra la forma impresa.','اس شکل کا لکھنے کا نمونہ ابھی نہیں: صرف چھپی شکل دکھائی جاتی ہے۔'),
 replay:text('Watch again','फिर देखें','شاهد مرة أخرى','আবার দেখো','Ver otra vez','دوبارہ دیکھیں'),
 undo:text('Undo','वापस','تراجع','ফেরাও','Deshacer','واپس'),clear:text('Clear','मिटाएँ','امسح','মোছো','Borrar','مٹائیں'),
 compare:text('Compare','मिलाएँ','قارن','মেলাও','Comparar','ملائیں'),hide:text('Hide model','नमूना छिपाएँ','أخفِ النموذج','নমুনা লুকাও','Ocultar modelo','نمونہ چھپائیں'),
 again:text('Trace again','फिर से','تتبّع مجددًا','আবার','Repasar otra vez','دوبارہ'),toWrite:text('Now write it yourself','अब खुद लिखो','اكتبه بنفسك الآن','এবার নিজে লেখো','Ahora escríbelo tú','اب خود لکھیں'),
 progress:text('{n}% of the guide followed','{n}% रास्ता पूरा','اتُّبع {n}% من الدليل','{n}% পথ শেষ','{n}% de la guía seguida','{n}% راستہ مکمل'),
 wrongStart:text('Other end! Urdu is written from the right: begin at the green dot.','दूसरा सिरा! उर्दू दाईं ओर से लिखते हैं: हरे बिंदु से शुरू करो।','الطرف الآخر! تُكتب الأردية من اليمين: ابدأ من النقطة الخضراء.','অন্য দিক! উর্দু ডান দিক থেকে লেখে: সবুজ বিন্দু থেকে শুরু করো।','¡Al otro lado! El urdu se escribe desde la derecha: empieza en el punto verde.','دوسرا سرا! اردو دائیں سے لکھی جاتی ہے: سبز نقطے سے شروع کریں۔'),
 offPath:text('A little off the path. Carry on from where you left it.','रास्ते से थोड़ा हटे। जहाँ छोड़ा वहीं से आगे बढ़ो।','خرجت قليلًا عن المسار. تابع من حيث توقفت.','পথ থেকে একটু সরে গেছ। যেখানে ছেড়েছ সেখান থেকে চালাও।','Un poco fuera del camino. Sigue desde donde lo dejaste.','راستے سے تھوڑا ہٹے۔ جہاں چھوڑا وہیں سے آگے بڑھیں۔'),
 dotsNext:text('Body done. Now the dots, where the circles show.','शरीर पूरा। अब बिंदु, जहाँ घेरे हैं।','انتهى الجسم. الآن النقاط حيث تظهر الدوائر.','শরীর শেষ। এবার বিন্দু, যেখানে বৃত্ত আছে।','Cuerpo hecho. Ahora los puntos, donde están los círculos.','جسم مکمل۔ اب نقطے، جہاں دائرے ہیں۔'),
 traceDone:text('You followed the guide in order and direction.','तुमने रास्ता सही क्रम और दिशा में पूरा किया।','اتبعت الدليل بالترتيب والاتجاه.','তুমি পথ ক্রম আর দিক মেনে শেষ করেছ।','Seguiste la guía en orden y dirección.','آپ نے راستہ ترتیب اور سمت کے ساتھ مکمل کیا۔'),
 lighter:text('Next time the guide gets lighter.','अगली बार सहारा हल्का होगा।','في المرة القادمة يصبح الدليل أخف.','পরের বার সাহায্য হালকা হবে।','La próxima vez la guía será más ligera.','اگلی بار مدد ہلکی ہوگی۔'),
 same:text('Once more with the same guide, a little smoother.','एक बार और, उसी सहारे से, थोड़ा आराम से।','مرة أخرى بالدليل نفسه، بانسيابية أكثر.','আরেকবার, একই সাহায্যে, একটু মসৃণ করে।','Otra vez con la misma guía, un poco más suave.','ایک بار اور، اسی مدد کے ساتھ، ذرا آرام سے۔'),
 more:text('The guide comes back a little to help.','मदद के लिए सहारा थोड़ा लौटेगा।','يعود الدليل قليلًا للمساعدة.','সাহায্যের জন্য একটু নির্দেশ ফিরবে।','La guía vuelve un poco para ayudar.','مدد کے لیے رہنمائی تھوڑی واپس آئے گی۔'),
 guide:text('Guide','सहारा','الدليل','সাহায্য','Guía','رہنمائی'),
 levels:[text('full','पूरा','كامل','পুরো','completa','پوری'),text('light','हल्का','خفيف','হালকা','ligera','ہلکی'),text('start point','शुरुआती बिंदु','نقطة البداية','শুরুর বিন্দু','punto de inicio','شروع کا نقطہ'),text('none','कोई नहीं','بلا','নেই','ninguna','کوئی نہیں')],
 how:text('How close is yours?','तुम्हारा कितना मिलता है?','ما مدى قرب كتابتك؟','তোমারটা কতটা মেলে?','¿Cuánto se parece el tuyo?','آپ کا کتنا ملتا ہے؟'),
 rates:[text('Looks the same','एक जैसा','متطابق','একই রকম','Igual','ایک جیسا'),text('Close','करीब','قريب','কাছাকাছি','Parecido','قریب'),text('Not yet','अभी नहीं','ليس بعد','এখনো না','Todavía no','ابھی نہیں')],
 rated:text('Your own check. Alif does not score handwriting.','यह तुम्हारी अपनी जाँच है। Alif लिखावट को अंक नहीं देता।','هذا تقييمك الخاص. لا يمنح Alif درجات للخط.','এটা তোমার নিজের যাচাই। Alif হাতের লেখায় নম্বর দেয় না।','Es tu propia valoración. Alif no puntúa la letra.','یہ آپ کی اپنی جانچ ہے۔ Alif لکھائی کو نمبر نہیں دیتا۔'),
 notYet:text('The guide comes back next time.','अगली बार सहारा लौटेगा।','يعود الدليل في المرة القادمة.','পরের বার সাহায্য ফিরবে।','La guía volverá la próxima vez.','اگلی بار رہنمائی واپس آئے گی۔'),
 grownUp:text('Ask a grown-up to check','किसी बड़े से जँचवाओ','اطلب من شخص كبير أن يتحقق','বড় কাউকে দেখাও','Pide a un adulto que lo revise','کسی بڑے سے جانچ کروائیں'),
 grownUpDone:text('Checked by a grown-up','बड़े ने जाँच लिया','تحقق منه شخص كبير','বড়রা দেখে নিয়েছে','Revisado por un adulto','بڑے نے جانچ لیا'),
 pad:text('Writing area for {g}. Draw with a finger, pen or mouse.','{g} के लिए लिखने की जगह। उँगली, पेन या माउस से लिखें।','مساحة كتابة {g}. ارسم بإصبعك أو بالقلم أو بالفأرة.','{g} লেখার জায়গা। আঙুল, কলম বা মাউস দিয়ে লেখো।','Zona de escritura para {g}. Dibuja con el dedo, un lápiz o el ratón.','{g} کے لیے لکھنے کی جگہ۔ انگلی، قلم یا ماؤس سے لکھیں۔'),
 prototype:text('Prototype: stroke paths are demonstrations, awaiting teacher review.','प्रोटोटाइप: लिखने की रेखाएँ प्रदर्शन हैं, शिक्षक की जाँच बाकी है।','نموذج أولي: مسارات الكتابة توضيحية وتنتظر مراجعة معلّم.','প্রোটোটাইপ: লেখার রেখাগুলো প্রদর্শনী, শিক্ষকের যাচাই বাকি।','Prototipo: los trazos son demostraciones, pendientes de revisión docente.','پروٹوٹائپ: لکھنے کی لکیریں نمونہ ہیں، استاد کی جانچ باقی ہے۔'),
};
const formLabel:Record<Form,Text>={alone:T.alone,start:T.start,middle:T.middle,end:T.end};
type Target='letter'|Exclude<Form,'alone'>|'word';
type Mode='watch'|'trace'|'write';
const storeKey='alif-writing-v1';
const readAssist=():Record<string,Assist>=>{try{const v=JSON.parse(localStorage.getItem(storeKey)??'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
const reduced=()=>typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function WritingLesson(){
 const{progress,t}=useProgress();const child=progress.learner!=='adult';
 const[li,setLi]=useState(1);const[target,setTarget]=useState<Target>('letter');const[mode,setMode]=useState<Mode>('watch');
 const[assist,setAssist]=useState<Record<string,Assist>>({});const[run,setRun]=useState(0);
 useEffect(()=>setAssist(readAssist()),[]);
 const model=demoStrokes[li]!;const g=model.glyph;const info=letters.find(l=>l.glyph===g)!;
 const key=`${g}:${target}`;const level=assist[key]??0;
 const saveAssist=(a:Assist)=>setAssist(s=>{const n={...s,[key]:a};try{localStorage.setItem(storeKey,JSON.stringify(n));}catch{/* optional */}return n;});
 // Only the isolated letter has (demonstration) stroke data; other forms and the word are written over the font's own shape.
 const shape=target==='letter'?g:target==='word'?info.word:formText(g,target);
 const hasStrokes=target==='letter';
 const pick=(i:number,tg:Target=target)=>{setLi(i);setTarget(tg);setMode(tg==='letter'?'watch':'trace');setRun(r=>r+1);};
 const go=(m:Mode)=>{setMode(m);setRun(r=>r+1);};
 const targets:Target[]=['letter',...formsOf(g).filter((f):f is Exclude<Form,'alone'>=>f!=='alone'),'word'];
 return <div className={`lesson-container hw ${child?'hw-child':'hw-adult'}`}>
  <div className="lesson-top"><Button asChild variant="ghost" size="icon" aria-label={t(T.back)}><Link to="/practice"><ArrowLeft/></Link></Button>
   <h1 className="hw-title">{t(T.title)}</h1>
   <div role="group" aria-label={t(T.letter)} className="hw-letters">{demoStrokes.map((m,i)=><button key={m.glyph} type="button" lang="ur" className="hw-letter urdu" aria-pressed={i===li} aria-label={getLetter(letters.findIndex(l=>l.glyph===m.glyph)).name} onClick={()=>pick(i,'letter')}>{m.glyph}</button>)}</div></div>
  <div role="group" aria-label={t(T.what)} className="hw-targets">{targets.map(tg=><button key={tg} type="button" aria-pressed={tg===target} onClick={()=>pick(li,tg)}>
   <span lang="ur" className="urdu">{tg==='letter'?g:tg==='word'?info.word:formText(g,tg)}</span><small>{t(tg==='letter'?T.letter:tg==='word'?T.word:formLabel[tg])}</small></button>)}</div>
  <div role="tablist" aria-label={t(T.title)} className="hw-modes">{(['watch','trace','write'] as Mode[]).map(m=><button key={m} role="tab" type="button" aria-selected={m===mode} disabled={m==='watch'&&!hasStrokes} onClick={()=>go(m)}>{t(T[m])}</button>)}</div>
  <Practice key={`${key}:${mode}:${run}`} child={child} model={hasStrokes?model:null} shape={shape} word={target==='word'} mode={mode} level={level}
   onTraced={tr=>saveAssist(nextAssist(level,tr))} onNotYet={()=>saveAssist(Math.max(0,level-1) as Assist)} onNext={m=>go(m)}/>
  <p className="hw-note">{t(T.prototype)}</p>
 </div>;
}

function Practice({child,model,shape,word,mode,level:startLevel,onTraced,onNotYet,onNext}:{child:boolean;model:LetterModel|null;shape:string;word:boolean;mode:Mode;level:Assist;onTraced:(t:Trace)=>void;onNotYet:()=>void;onNext:(m:Mode)=>void}){
 const{t}=useProgress();const[level]=useState(startLevel);// fixed for this attempt; the next attempt uses the updated level
 const[strokes,setStrokes]=useState<Pt[][]>([]);const[tr,setTr]=useState<Trace>(startTrace);const[comparing,setComparing]=useState(false);
 const[rate,setRate]=useState<number|null>(null);const[grown,setGrown]=useState(false);const[after,setAfter]=useState<Assist|null>(null);
 const live=useRef<Pt[]|null>(null);const trRef=useRef(tr);const frame=useRef(0);const[,tick]=useState(0);const svg=useRef<SVGSVGElement>(null);
 const checking=mode==='trace'&&!!model;const done=checking&&tr.done;
 useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
 useEffect(()=>{if(done&&after===null){const a=nextAssist(level,tr);setAfter(a);onTraced(tr);}},[done]);// eslint-disable-line react-hooks/exhaustive-deps
 const at=(e:React.PointerEvent|PointerEvent):Pt=>{const r=svg.current!.getBoundingClientRect();return [(e.clientX-r.left)/r.width*320,(e.clientY-r.top)/r.height*220];};
 const redraw=()=>{if(!frame.current)frame.current=requestAnimationFrame(()=>{frame.current=0;tick(n=>n+1);});};
 const down=(e:React.PointerEvent<SVGSVGElement>)=>{if(mode==='watch'||done||comparing)return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId);}catch{/* optional */}
  const p=at(e);live.current=[p];if(model&&checking){trRef.current=penDown(trRef.current);trRef.current=feedSegment(model,trRef.current,p,p);}redraw();};
 const move=(e:React.PointerEvent<SVGSVGElement>)=>{const pts=live.current;if(!pts)return;
  const evs=(e.nativeEvent.getCoalescedEvents?.()??[]);for(const ev of evs.length?evs:[e.nativeEvent]){const p=at(ev);const last=pts.at(-1)!;if(Math.hypot(p[0]-last[0],p[1]-last[1])<1.2)continue;
   if(model&&checking)trRef.current=feedSegment(model,trRef.current,last,p);pts.push(p);}redraw();};
 const up=()=>{const pts=live.current;if(!pts)return;live.current=null;setStrokes(s=>[...s,pts]);setTr(trRef.current);setRate(null);};
 const undo=()=>{const s=strokes.slice(0,-1);setStrokes(s);const r=model&&checking?replay(model,s):startTrace();trRef.current=r;setTr(r);setComparing(false);};
 const clear=()=>{setStrokes([]);trRef.current=startTrace();setTr(trRef.current);setComparing(false);setRate(null);};
 const cur=live.current?trRef.current:tr;const bodyDone=!!model&&cur.stroke>0;
 const frac=model?traced(model,cur):0;
 // Guidance fades with the level: full path and dots, a light path, the start point only, then nothing.
 const showPath=checking&&level<=1,showDots=checking&&level<=1,showStart=checking&&level<=2&&cur.stroke===0&&cur.cp===0;
 const ghost=!model&&mode==='trace'?[.34,.2,.1,.05][level]!:0;
 const status=mode==='watch'?t(child?T.watchChild:T.watchAdult)
  :done?`${t(T.traceDone)} ${t(after===null?T.same:after>level?T.lighter:after<level?T.more:T.same)}`
  :checking?(cur.wrongStart?t(T.wrongStart):cur.off&&!bodyDone?t(T.offPath):bodyDone?t(T.dotsNext):fill(t(T.progress),{n:String(Math.round(frac*100))}))
  :mode==='trace'?t(T.traceFree):rate!==null?`${t(T.rated)}${rate===2?' '+t(T.notYet):''}`:t(T.writeIt);
 const tone=checking&&cur.wrongStart?'warn':checking&&cur.off&&!bodyDone?'soft':done?'good':'plain';
 const anyInk=strokes.length>0||!!live.current;
 return <>
  <div className="lesson-guide hw-guide">{child&&<Mascot/>}<p className="speech-bubble il-prompt" tabIndex={-1}>{mode==='watch'?t(child?T.watchChild:T.watchAdult):checking?t(T.traceLetter):mode==='trace'?t(model?T.traceLetter:T.traceFree):t(T.writeIt)}</p></div>
  <div className={`hw-pad ${done?'done':''} ${word?'word':''}`}>
   {checking&&<span className="hw-assist" aria-label={`${t(T.guide)}: ${t(T.levels[level]!)}`}>{t(T.guide)} <i>{[0,1,2,3].map(i=><b key={i} className={i>=level?'on':''}/>)}</i> {t(T.levels[level]!)}</span>}
   {model&&mode!=='write'&&<span className="hw-placeholder">{t(placeholderNote)}</span>}
   <svg ref={svg} viewBox="0 0 320 220" role="img" aria-label={fill(t(T.pad),{g:shape})} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={mode==='watch'?'watching':''}>
    <path d="M 14 150 L 306 150" className="hw-baseline"/>
    {(ghost>0||(comparing&&!model))&&<text x="160" y={word?140:shape.length>1?132:150} textAnchor="middle" lang="ur" className={`hw-ghost urdu ${comparing?'model':''}`} style={{opacity:comparing?.38:ghost}} fontSize={word?78:shape.length>1?120:112}>{shape}</text>}
    {model&&mode==='watch'&&<Demo model={model}/>}
    {showPath&&model.strokes.filter(s=>s.kind==='body').map((s,i)=><g key={i}><path d={s.path} className={`hw-guide-path ${level===1?'light':''}`}/>
     <path d={s.path} pathLength={1} className="hw-filled" style={{strokeDasharray:`${i<cur.stroke?1:i===cur.stroke?cur.cp/(s.cps.length-1):0} 1`}}/></g>)}
    {checking&&model.strokes.map((s,i)=>s.kind==='dot'&&(showDots||i<cur.stroke)?<circle key={i} cx={s.cps[0]![0]} cy={s.cps[0]![1]} r={11} className={`hw-dot ${i<cur.stroke||done?'hit':bodyDone&&i===cur.stroke?'next':''}`}/>:null)}
    {showStart&&<g className="hw-start" transform={`translate(${model.strokes[0]!.cps[0]![0]} ${model.strokes[0]!.cps[0]![1]})`}><circle r={9} className="ping"/><circle r={9}/>{level===0&&<path d="M -6 22 l -12 0 m 5 -5 l -5 5 l 5 5" className="hw-arrow"/>}</g>}
    {comparing&&model&&model.strokes.map((s,i)=>s.kind==='body'?<path key={i} d={s.path} className="hw-model"/>:<circle key={i} cx={s.cps[0]![0]} cy={s.cps[0]![1]} r={10} className="hw-model"/>)}
    {strokes.map((s,i)=><path key={i} d={inkPath(s)} className="hw-ink"/>)}
    {live.current&&<path d={inkPath(live.current)} className="hw-ink live"/>}
    {done&&<g className="hw-burst" aria-hidden="true">{[0,1,2,3,4,5,6,7].map(i=><circle key={i} cx={160} cy={120} r={5} style={{'--a':`${i*45}deg`} as React.CSSProperties}/>)}</g>}
   </svg>
  </div>
  <div role="status" className={`hw-status ${tone}`} hidden={mode==='watch'}>{status}</div>
  {mode==='watch'?<div className="hw-actions"><Button variant="outline" onClick={()=>onNext('watch')}><Play/>{t(T.replay)}</Button><Button variant="learn" onClick={()=>onNext('trace')}>{t(T.trace)}</Button></div>
  :<div className="hw-actions">
   <Button variant="outline" onClick={undo} disabled={!strokes.length||done}><Undo2/>{t(T.undo)}</Button>
   <Button variant="outline" onClick={clear} disabled={!strokes.length}><Eraser/>{t(T.clear)}</Button>
   {done?<><Button variant="outline" onClick={()=>onNext('trace')}>{t(T.again)}</Button><Button variant="learn" onClick={()=>onNext('write')}>{t(T.toWrite)}</Button></>
   :mode==='write'||!model?<Button variant="learn" onClick={()=>setComparing(c=>!c)} disabled={!anyInk}>{comparing?<EyeOff/>:<Eye/>}{t(comparing?T.hide:T.compare)}</Button>:null}
  </div>}
  {comparing&&<div className="hw-rate"><p>{t(T.how)}</p><div role="radiogroup" aria-label={t(T.how)}>{T.rates.map((r,i)=><button key={i} type="button" role="radio" aria-checked={rate===i} onClick={()=>{setRate(i);if(i===2&&rate!==2)onNotYet();}}>{t(r)}</button>)}</div>
   {child&&<button type="button" className="hw-grownup" aria-pressed={grown} onClick={()=>setGrown(v=>!v)}>{t(grown?T.grownUpDone:T.grownUp)}</button>}</div>}
 </>;
}

// The demonstration draws each stroke in order with a moving pen; with reduced motion it shows the finished strokes, numbered.
function Demo({model}:{model:LetterModel}){
 const still=reduced();let delay=0;
 return <>{model.strokes.map((s,i)=>{const d=s.kind==='body'?1.6:.35;const at=delay;delay+=d+.25;
  return <g key={i}>{s.kind==='body'?<path d={s.path} pathLength={1} className={`hw-demo ${still?'still':''}`} style={{animationDelay:`${at}s`,animationDuration:`${d}s`}}/>
   :<circle cx={s.cps[0]![0]} cy={s.cps[0]![1]} r={10} className={`hw-demo-dot ${still?'still':''}`} style={{animationDelay:`${at}s`}}/>}
   {!still&&s.kind==='body'&&<circle r={7} className="hw-pen" style={{offsetPath:`path('${s.path}')`,animationDelay:`${at}s`,animationDuration:`${d}s`}}/>}
   <text x={s.cps[0]![0]+(s.kind==='dot'?14:10)} y={s.cps[0]![1]-12} className="hw-num">{i+1}</text></g>;})}</>;
}
