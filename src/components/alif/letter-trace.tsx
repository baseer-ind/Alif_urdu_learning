import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Eraser,Check} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot,PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {Finished} from '@/components/alif/review-session';
import {useProgress,celebrate} from '@/lib/progress';
import {text} from '@/lib/learning';
import {fill,shapeScore,traceGood,type Pt} from '@/lib/handwriting';

const T={
 title:text('Trace the letters','अक्षरों पर लिखें','تتبّع الحروف','অক্ষরের ওপর লেখো','Repasa las letras','حروف پر لکھیں'),
 titleWords:text('Trace the words','शब्दों पर लिखें','تتبّع الكلمات','শব্দের ওপর লেখো','Repasa las palabras','الفاظ پر لکھیں'),
 sub:text('Write over the grey shape with your finger, dots too. Then tap Check.','उंगली से धूसर अक्षर के ऊपर लिखें, बिंदु भी। फिर जाँचें दबाएँ।','اكتب فوق الحرف الرمادي بإصبعك، مع النقاط. ثم اضغط تحقّق.','আঙুল দিয়ে ধূসর অক্ষরের ওপর লেখো, বিন্দুও। তারপর যাচাই করো চাপো।','Escribe sobre la letra gris con el dedo, también los puntos. Luego pulsa Comprobar.','انگلی سے سرمئی حرف کے اوپر لکھیں، نقطے بھی۔ پھر جانچیں دبائیں۔'),
 check:text('Check','जाँचें','تحقّق','যাচাই করো','Comprobar','جانچیں'),
 clear:text('Start again','फिर से','من جديد','আবার শুরু','Otra vez','دوبارہ'),
 next:text('Next letter','अगला अक्षर','الحرف التالي','পরের অক্ষর','Siguiente letra','اگلا حرف'),
 good:text('Neat! You traced the whole letter.','बढ़िया! आपने पूरा अक्षर लिखा।','أحسنت! تتبّعت الحرف كله.','চমৎকার! পুরো অক্ষরটা লিখেছ।','¡Muy bien! Repasaste toda la letra.','شاباش! آپ نے پورا حرف لکھا۔'),
 off:text('Keep your line on the grey letter.','अपनी रेखा धूसर अक्षर पर ही रखें।','أبقِ خطّك على الحرف الرمادي.','তোমার রেখা ধূসর অক্ষরের ওপরেই রাখো।','Mantén tu línea sobre la letra gris.','اپنی لکیر سرمئی حرف پر ہی رکھیں۔'),
 part:text('Almost: trace all of the letter, dots too.','लगभग: पूरा अक्षर लिखें, बिंदु भी।','تقريبًا: تتبّع الحرف كله، والنقاط أيضًا.','প্রায়: পুরো অক্ষরটা লেখো, বিন্দুও।','Casi: repasa toda la letra, también los puntos.','تقریباً: پورا حرف لکھیں، نقطے بھی۔'),
 done:text('All letters traced','सब अक्षर लिख लिए','تتبّعت كل الحروف','সব অক্ষর লেখা হলো','Todas las letras repasadas','سب حروف لکھ لیے'),
 back:text('Back to the day','दिन पर लौटें','العودة إلى اليوم','দিনে ফিরে যাও','Volver al día','دن پر واپس'),
 canvas:text('Tracing area for the letter','अक्षर पर लिखने की जगह','مساحة تتبّع الحرف','অক্ষর লেখার জায়গা','Zona para repasar la letra','حرف پر لکھنے کی جگہ'),
};
const W=320,H=260,face=`'Noto Nastaliq Urdu'`;
// Letters at full size; a word shrinks until it fits the box with a margin.
const fontFor=(glyph:string)=>{const x=document.createElement('canvas').getContext('2d')!;x.font=`170px ${face}`;const w=x.measureText(glyph).width;return `${Math.floor(170*Math.min(1,(W-40)/Math.max(w,1)))}px ${face}`;};

// The letter as the font draws it, as a mask the trace is scored against.
function maskOf(glyph:string):Uint8Array{
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d')!;
 x.font=fontFor(glyph);x.textAlign='center';x.textBaseline='middle';x.fillText(glyph,W/2,H*.42);
 const d=x.getImageData(0,0,W,H).data,m=new Uint8Array(W*H);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]!>96?1:0;return m;
}

export function LetterTrace({glyphs,exit,complete}:{glyphs:string[];exit:(finished:boolean)=>void;complete?:()=>void}){
 const{t}=useProgress();const[k,setK]=useState(0);const[result,setResult]=useState<'good'|'off'|'part'|null>(null);
 const canvas=useRef<HTMLCanvasElement>(null);const ink=useRef<Pt[]>([]);const last=useRef<Pt|null>(null);const[ready,setReady]=useState(false);
 const glyph=glyphs[k];
 const draw=()=>{const c=canvas.current;if(!c||!glyph)return;const x=c.getContext('2d')!;const s=c.width/W;x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,W,H);
  x.font=fontFor(glyph);x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(120,130,140,.28)';x.fillText(glyph,W/2,H*.42);
  x.fillStyle=getComputedStyle(c).color;for(const [px,py] of ink.current){x.beginPath();x.arc(px,py,6,0,7);x.fill();}};
 useEffect(()=>{const c=canvas.current;if(!c)return;c.width=W*Math.min(devicePixelRatio||1,2);c.height=H*Math.min(devicePixelRatio||1,2);
  let live=true;void document.fonts.load(`170px ${face}`,glyph).then(()=>{if(live){setReady(true);draw();}});return ()=>{live=false;};},[glyph]);// eslint-disable-line react-hooks/exhaustive-deps
 if(!glyph)return <Finished title={t(T.done)} action={t(T.back)} earn={complete} onDone={()=>exit(true)}/>;
 const at=(e:React.PointerEvent):Pt=>{const r=canvas.current!.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};
 const add=(p:Pt)=>{ink.current.push(...(last.current?fill(last.current,p):[p]));last.current=p;draw();};
 const clear=()=>{ink.current=[];last.current=null;setResult(null);draw();};
 const check=()=>{const s=shapeScore(maskOf(glyph),W,H,ink.current);const r=traceGood(s)?'good':s.inside<.75?'off':'part';setResult(r);if(r==='good'&&k===glyphs.length-1)void celebrate();};
 const next=()=>{ink.current=[];last.current=null;setResult(null);setK(v=>v+1);};
 return <div className="lesson-container trace">
  <div className="lesson-top"><Button variant="ghost" size="icon" aria-label={t(T.back)} onClick={()=>exit(false)}><ArrowLeft/></Button>
   <div className="progress-track"><span style={{width:`${Math.round(k/glyphs.length*100)}%`}}/></div><strong>{k+1} / {glyphs.length}</strong></div>
  <PageTitle title={t(glyphs.some(g=>[...g].length>1)?T.titleWords:T.title)} subtitle={t(T.sub)}/>
  <canvas ref={canvas} className={`trace-canvas ${result==='good'?'good':''}`} role="img" aria-label={`${t(T.canvas)}: ${glyph}`} style={{touchAction:'none',opacity:ready?1:.4}}
   onPointerDown={e=>{if(result==='good')return;e.currentTarget.setPointerCapture(e.pointerId);last.current=null;add(at(e));}}
   onPointerMove={e=>{if(e.buttons&&last.current&&result!=='good')add(at(e));}} onPointerUp={()=>{last.current=null;}}/>
  {result&&<FeedbackPanel good={result==='good'}>{t(T[result])}</FeedbackPanel>}
  <div className="lesson-actions">{result==='good'?<><span/><Button variant="learn" onClick={next}>{t(T.next)}<ArrowRight/></Button></>
   :<><Button variant="outline" onClick={clear}><Eraser/>{t(T.clear)}</Button><Button variant="learn" disabled={!ready} onClick={check}><Check/>{t(T.check)}</Button></>}</div>
  {result&&result!=='good'&&<Button variant="ghost" className="trace-skip" onClick={next}>{t(T.next)}</Button>}
 </div>;
}
