import {useMemo,useState} from 'react';
import {Button} from '@/components/ui/button';
import {PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {ListenButton} from '@/components/alif/listen-button';
import {Finished,Guide,Top,useQueue} from '@/components/alif/review-session';
import {clozeOf,mistakeOf} from '@/lib/puzzles';
import {planCopy as planGames} from '@/lib/plan';
import {useProgress,haptic} from '@/lib/progress';
import {copy,localDate,personaOf,text} from '@/lib/learning';
import {recordAttempt} from '@/lib/mastery';
import {buildPool,formQuestions,positionText,type FormQuestion} from '@/lib/joining';
import {shuffled} from '@/lib/reading';
import type {Item} from '@/lib/curriculum';

export const gamesCopy={
 forms:text('Spot the shape','आकार पहचानें','اكتشف الشكل','আকার চেনো','Encuentra la forma','شکل پہچانیں'),
 formsSub:text('Letters change shape when they join. Find the word with this shape in it.','जुड़ने पर अक्षर का आकार बदलता है। वह शब्द चुनें जिसमें यह आकार है।','تتغيّر أشكال الحروف عند وصلها. اختر الكلمة التي فيها هذا الشكل.','জুড়লে অক্ষরের আকার বদলায়। যে শব্দে এই আকার আছে সেটা বেছে নাও।','Las letras cambian de forma al unirse. Elige la palabra que tiene esta forma.','جڑنے پر حروف کی شکل بدلتی ہے۔ وہ لفظ چنیں جس میں یہ شکل ہے۔'),
 compose:text('Build the sentence','वाक्य बनाएँ','ركّب الجملة','বাক্য গড়ো','Forma la frase','جملہ بنائیں'),
 composeSub:text('Tap the words in order to say this.','यह कहने के लिए शब्दों को क्रम से छुएँ।','اضغط الكلمات بالترتيب لتقول هذا.','এটা বলতে শব্দগুলো ক্রমে ছোঁও।','Toca las palabras en orden para decir esto.','یہ کہنے کے لیے الفاظ ترتیب سے چھوئیں۔'),
 notThis:text('Not here: look at how the letter joins in each word.','यहाँ नहीं: हर शब्द में देखें अक्षर कैसे जुड़ता है।','ليس هنا: انظر كيف يتصل الحرف في كل كلمة.','এখানে নয়: প্রতিটি শব্দে অক্ষর কীভাবে জোড়ে দেখো।','Aquí no: mira cómo se une la letra en cada palabra.','یہاں نہیں: دیکھیں ہر لفظ میں حرف کیسے جڑتا ہے۔'),
 wrongWord:text('Not yet: which word comes next? Urdu reads from right to left.','अभी नहीं: अगला शब्द कौन-सा है? उर्दू दाएँ से बाएँ पढ़ी जाती है।','ليس بعد: ما الكلمة التالية؟ تُقرأ الأردية من اليمين إلى اليسار.','এখনও না: পরের শব্দ কোনটা? উর্দু ডান থেকে বাঁয়ে পড়া হয়।','Todavía no: ¿qué palabra sigue? El urdu se lee de derecha a izquierda.','ابھی نہیں: اگلا لفظ کون سا ہے؟ اردو دائیں سے بائیں پڑھی جاتی ہے۔'),
 position:text('position','स्थिति','الموضع','অবস্থান','posición','مقام'),
};

type Exit=(finished:boolean)=>void;
const finishedScreen=(t:(x:ReturnType<typeof text>)=>string,title:ReturnType<typeof text>,first:number,n:number,exit:Exit,complete?:()=>void)=>
 <Finished title={`${t(title)} ✓`} detail={`${first} / ${n}`} action={t(copy.continue)} earn={complete} onDone={()=>exit(true)}/>;

// Spot the shape: evidence that the learner recognises a letter inside real words, recorded on the letter.
export function FormsGame({words,seed,exit,complete}:{words:string[];seed:number;exit:Exit;complete?:()=>void}){
 const{t,setProgress,progress}=useProgress();
 const qs=useMemo(()=>formQuestions(buildPool.filter(w=>words.includes(w.glyph)).length>=6?buildPool.filter(w=>words.includes(w.glyph)):buildPool.slice(0,40),personaOf(progress.learner).child?4:5,seed),[words,seed,progress.learner]);
 const q=useQueue(qs);const[picked,setPicked]=useState<string|null>(null);const[first,setFirst]=useState(0);const[missed]=useState(()=>new Set<FormQuestion>());
 const item=q.current;if(!item)return finishedScreen(t,gamesCopy.forms,first,qs.length,exit,complete);
 const ok=picked===item.answer;
 const pick=(o:string)=>{setPicked(o);const right=o===item.answer;haptic(right);if(!missed.has(item)){if(right)setFirst(v=>v+1);setProgress(p=>({...p,skills:recordAttempt(p.skills,`letter:${item.glyph}`,{kind:'find',wrong:right?0:1,hints:0},localDate())}));}if(!right)missed.add(item);
  if(right)setTimeout(()=>{q.answer(true);setPicked(null);},personaOf(progress.learner).pace);};
 return <div className="lesson-container review-session"><Top step={q.right} total={q.total} onBack={()=>exit(false)}/><PageTitle title={t(gamesCopy.forms)}/><Guide text={gamesCopy.formsSub}/>
  <div className="question-card" key={`${item.glyph}${item.position}`}><div lang="ur" className="item-quiz-main urdu form-glyph">{item.form}</div><p className="form-position">{t(positionText[item.position])}</p>
   <div className="answers">{item.options.map(o=><Button key={o} variant="outline" lang="ur" disabled={ok} className={`answer-button urdu ${picked===o?(ok?'answer-correct':'answer-wrong'):''}`} onClick={()=>pick(o)}>{o}</Button>)}</div>
   {picked&&!ok&&<FeedbackPanel good={false}>{t(gamesCopy.notThis)}</FeedbackPanel>}</div>
  <div className="lesson-actions"><span/>{picked&&!ok&&<Button variant="learn" onClick={()=>{q.answer(false);setPicked(null);}}>{t(copy.next)}</Button>}</div></div>;
}

// Build the sentence: the meaning is given; tap the Urdu words in reading order. A wrong word shakes and is not placed.
export function ComposeGame({items,seed,exit,complete}:{items:Item[];seed:number;exit:Exit;complete?:()=>void}){
 const{t,progress}=useProgress();const[k,setK]=useState(0);const[placed,setPlaced]=useState<number[]>([]);const[miss,setMiss]=useState<number|null>(null);const[clean,setClean]=useState(0);const[slip,setSlip]=useState(false);
 const item=items[k];const words=useMemo(()=>item?item.main.trim().split(/\s+/):[],[item]);const tiles=useMemo(()=>(o=>o.every((x,i)=>x===i)?o.reverse():o)(shuffled(words.map((_,i)=>i),seed+k)),[words,seed,k]);
 if(!item)return finishedScreen(t,gamesCopy.compose,clean,items.length,exit,complete);
 const done=placed.length===words.length;
 const tap=(i:number)=>{haptic(words[i]===words[placed.length]);if(words[i]===words[placed.length]){const next=[...placed,i];setPlaced(next);setMiss(null);if(next.length===words.length){if(!slip)setClean(v=>v+1);setTimeout(()=>{setK(v=>v+1);setPlaced([]);setSlip(false);},personaOf(progress.learner).pace+500);}}else{setMiss(i);setSlip(true);}};
 return <div className="lesson-container review-session"><Top step={k} total={items.length} onBack={()=>exit(false)}/><PageTitle title={t(gamesCopy.compose)}/><Guide text={gamesCopy.composeSub}/>
  <div className="question-card" key={k}><p className="compose-meaning">“{t(item.gloss)}”</p>
   <div lang="ur" dir="rtl" className={`compose-line urdu ${done?'done':''}`} aria-live="polite">{placed.map(i=><span key={i}>{words[i]}</span>)}{!done&&<span className="compose-gap" aria-hidden="true"/>}</div>
   {done&&<ListenButton text={item.main} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>}
   <div className="compose-tiles" dir="rtl">{tiles.map(i=><Button key={i} variant="outline" lang="ur" className={`urdu compose-tile ${miss===i?'il-shake':''}`} disabled={placed.includes(i)||done} onClick={()=>tap(i)}>{words[i]}</Button>)}</div>
   {miss!==null&&<FeedbackPanel good={false}>{t(gamesCopy.wrongWord)}</FeedbackPanel>}</div></div>;
}

export const moreCopy={
 pairsSub:text('Tap a word, then its meaning.','एक शब्द छुएँ, फिर उसका अर्थ।','اضغط كلمة ثم معناها.','একটি শব্দ ছোঁও, তারপর তার অর্থ।','Toca una palabra y luego su significado.','ایک لفظ چھوئیں، پھر اس کا مطلب۔'),
 clozeSub:text('One word is missing. Pick it from the meaning.','एक शब्द गायब है। अर्थ देखकर चुनें।','كلمة ناقصة. اخترها من المعنى.','একটি শব্দ নেই। অর্থ দেখে বেছে নাও।','Falta una palabra. Elígela por el significado.','ایک لفظ غائب ہے۔ مطلب دیکھ کر چنیں۔'),
 mistakeSub:text('One word does not belong. Tap it.','एक शब्द गलत है। उसे छुएँ।','كلمة واحدة ليست في مكانها. اضغطها.','একটি শব্দ ভুল। সেটা ছোঁও।','Una palabra no encaja. Tócala.','ایک لفظ غلط ہے۔ اسے چھوئیں۔'),
 notPair:text('Not a pair. Try another meaning.','यह जोड़ा नहीं। दूसरा अर्थ आज़माएँ।','ليسا زوجًا. جرّب معنى آخر.','জোড়া নয়। অন্য অর্থ দেখো।','No es pareja. Prueba otro significado.','یہ جوڑا نہیں۔ دوسرا مطلب آزمائیں۔'),
 notWord:text('That word does not fit here. Read the meaning again.','यह शब्द यहाँ नहीं बैठता। अर्थ फिर पढ़ें।','هذه الكلمة لا تناسب هنا. اقرأ المعنى مجددًا.','এই শব্দ এখানে মানায় না। অর্থটা আবার পড়ো।','Esa palabra no encaja aquí. Vuelve a leer el significado.','یہ لفظ یہاں نہیں بیٹھتا۔ مطلب دوبارہ پڑھیں۔'),
 fits:text('That word is right. Which one changes the meaning?','यह शब्द सही है। कौन-सा अर्थ बदलता है?','هذه الكلمة صحيحة. أيّها يغيّر المعنى؟','এই শব্দটা ঠিক। কোনটা অর্থ বদলায়?','Esa palabra está bien. ¿Cuál cambia el sentido?','یہ لفظ درست ہے۔ کون سا مطلب بدلتا ہے؟'),
};
const shorter=<T,>(xs:T[],child:boolean)=>child?xs.slice(0,Math.max(3,xs.length-1)):xs;

// Match the pairs: connect Urdu words to meanings. Each word's first try is recorded, so a confused word comes back in revision.
export function PairsGame({items:all,seed,exit,complete}:{items:Item[];seed:number;exit:Exit;complete?:()=>void}){
 const{t,progress,setProgress}=useProgress();const persona=personaOf(progress.learner);const items=useMemo(()=>shorter(all,persona.child),[all,persona.child]);
 const right=useMemo(()=>shuffled(items.map((_,i)=>i),seed),[items,seed]);
 const[sel,setSel]=useState<number|null>(null);const[done,setDone]=useState<number[]>([]);const[bad,setBad]=useState<number|null>(null);const[tried]=useState(()=>new Set<number>());const[clean,setClean]=useState(0);
 if(done.length===items.length)return finishedScreen(t,planGames.pairs,clean,items.length,exit,complete);
 const pick=(i:number)=>{if(sel===null)return;const ok=i===sel;haptic(ok);
  if(!tried.has(sel)){tried.add(sel);if(ok)setClean(v=>v+1);const w=items[sel]!;setProgress(p=>({...p,skills:recordAttempt(p.skills,`word:${w.main}`.slice(0,40),{kind:'match',wrong:ok?0:1,hints:0},localDate())}));}
  if(ok){setDone(d=>[...d,i]);setSel(null);setBad(null);}else setBad(i);};
 return <div className="lesson-container review-session"><Top step={done.length} total={items.length} onBack={()=>exit(false)}/><PageTitle title={t(planGames.pairs)}/><Guide text={moreCopy.pairsSub}/>
  <div className="pairs-board">
   <div className="pairs-col" dir="rtl">{items.map((it,i)=><Button key={i} variant="outline" lang="ur" className={`urdu pair-tile ${sel===i?'selected':''} ${done.includes(i)?'answer-correct':''}`} disabled={done.includes(i)} aria-pressed={sel===i} onClick={()=>{setSel(i);setBad(null);}}>{it.main}</Button>)}</div>
   <div className="pairs-col">{right.map(i=><Button key={i} variant="outline" className={`pair-tile ${done.includes(i)?'answer-correct':''} ${bad===i?'answer-wrong il-shake':''}`} disabled={done.includes(i)||sel===null} onClick={()=>pick(i)}>{t(items[i]!.gloss)}</Button>)}</div>
  </div>{bad!==null&&<FeedbackPanel good={false}>{t(moreCopy.notPair)}</FeedbackPanel>}</div>;
}

// Complete the sentence and Find the mistake share one screen: the meaning on top, the sentence as tiles, one tap to answer.
function SentenceGame({mode,items:all,seed,exit,complete}:{mode:'cloze'|'mistake';items:Item[];seed:number;exit:Exit;complete?:()=>void}){
 const{t,progress}=useProgress();const persona=personaOf(progress.learner);
 const qs=useMemo(()=>shorter(all,persona.child).flatMap((it,k)=>{const q=mode==='cloze'?clozeOf(it,all,seed+k):mistakeOf(it,all,seed+k);return q?[q]:[];}),[all,mode,seed,persona.child]);
 const[k,setK]=useState(0);const[bad,setBad]=useState<string|null>(null);const[solved,setSolved]=useState(false);const[clean,setClean]=useState(0);const[slip,setSlip]=useState(false);
 const q=qs[k];if(!q)return finishedScreen(t,mode==='cloze'?planGames.cloze:planGames.mistake,clean,qs.length,exit,complete);
 const answer=(ok:boolean,key:string)=>{haptic(ok);if(!ok){setBad(key);setSlip(true);return;}setBad(null);setSolved(true);if(!slip)setClean(v=>v+1);
  setTimeout(()=>{setK(v=>v+1);setSolved(false);setSlip(false);},persona.pace+600);};
 const words=q.words;
 return <div className="lesson-container review-session"><Top step={k} total={qs.length} onBack={()=>exit(false)}/><PageTitle title={t(mode==='cloze'?planGames.cloze:planGames.mistake)}/><Guide text={mode==='cloze'?moreCopy.clozeSub:moreCopy.mistakeSub}/>
  <div className="question-card" key={k}><p className="compose-meaning">“{t(q.item.gloss)}”</p>
   <div lang="ur" dir="rtl" className={`compose-line urdu ${solved?'done':''}`}>{words.map((w,i)=>'blank' in q&&i===q.blank?<span key={i} className={solved?'filled':'compose-gap'}>{solved?w:''}</span>
    :'wrong' in q?<button key={i} type="button" className={`sentence-word ${solved&&i===q.wrong?'fixed':''} ${bad===String(i)?'il-shake':''}`} disabled={solved} onClick={()=>answer(i===q.wrong,String(i))}>{solved&&i===q.wrong?q.right:w}</button>:<span key={i}>{w}</span>)}</div>
   {'options' in q&&<div className="compose-tiles" dir="rtl">{q.options.map(o=><Button key={o} variant="outline" lang="ur" className={`urdu compose-tile ${bad===o?'answer-wrong il-shake':''} ${solved&&o===words[q.blank]?'answer-correct':''}`} disabled={solved} onClick={()=>answer(o===words[q.blank],o)}>{o}</Button>)}</div>}
   {solved&&<ListenButton text={q.item.main} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>}
   {bad!==null&&<FeedbackPanel good={false}>{t('wrong' in q?moreCopy.fits:moreCopy.notWord)}</FeedbackPanel>}</div></div>;
}
export const ClozeGame=(p:Omit<Parameters<typeof SentenceGame>[0],'mode'>)=><SentenceGame mode="cloze" {...p}/>;
export const MistakeGame=(p:Omit<Parameters<typeof SentenceGame>[0],'mode'>)=><SentenceGame mode="mistake" {...p}/>;
