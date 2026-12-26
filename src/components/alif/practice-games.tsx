import {useMemo,useState} from 'react';
import {Button} from '@/components/ui/button';
import {PageTitle} from '@/components/alif/shell';
import {FeedbackPanel} from '@/components/alif/learning-ui';
import {ListenButton} from '@/components/alif/listen-button';
import {Finished,Top,useQueue} from '@/components/alif/review-session';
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
const finishedScreen=(t:(x:ReturnType<typeof text>)=>string,title:ReturnType<typeof text>,first:number,n:number,exit:Exit)=>
 <Finished title={`${t(title)} ✓`} detail={`${first} / ${n}`} action={t(copy.continue)} onDone={()=>exit(true)}/>;

// Spot the shape: evidence that the learner recognises a letter inside real words, recorded on the letter.
export function FormsGame({words,seed,exit}:{words:string[];seed:number;exit:Exit}){
 const{t,setProgress,progress}=useProgress();
 const qs=useMemo(()=>formQuestions(buildPool.filter(w=>words.includes(w.glyph)).length>=6?buildPool.filter(w=>words.includes(w.glyph)):buildPool.slice(0,40),personaOf(progress.learner).child?4:5,seed),[words,seed,progress.learner]);
 const q=useQueue(qs);const[picked,setPicked]=useState<string|null>(null);const[first,setFirst]=useState(0);const[missed]=useState(()=>new Set<FormQuestion>());
 const item=q.current;if(!item)return finishedScreen(t,gamesCopy.forms,first,qs.length,exit);
 const ok=picked===item.answer;
 const pick=(o:string)=>{setPicked(o);const right=o===item.answer;haptic(right);if(!missed.has(item)){if(right)setFirst(v=>v+1);setProgress(p=>({...p,skills:recordAttempt(p.skills,`letter:${item.glyph}`,{kind:'find',wrong:right?0:1,hints:0},localDate())}));}if(!right)missed.add(item);
  if(right)setTimeout(()=>{q.answer(true);setPicked(null);},personaOf(progress.learner).pace);};
 return <div className="lesson-container review-session"><Top step={q.right} total={q.total} onBack={()=>exit(false)}/><PageTitle title={t(gamesCopy.forms)} subtitle={t(gamesCopy.formsSub)}/>
  <div className="question-card" key={`${item.glyph}${item.position}`}><div lang="ur" className="item-quiz-main urdu form-glyph">{item.form}</div><p className="form-position">{t(positionText[item.position])}</p>
   <div className="answers">{item.options.map(o=><Button key={o} variant="outline" lang="ur" disabled={ok} className={`answer-button urdu ${picked===o?(ok?'answer-correct':'answer-wrong'):''}`} onClick={()=>pick(o)}>{o}</Button>)}</div>
   {picked&&!ok&&<FeedbackPanel good={false}>{t(gamesCopy.notThis)}</FeedbackPanel>}</div>
  <div className="lesson-actions"><span/>{picked&&!ok&&<Button variant="learn" onClick={()=>{q.answer(false);setPicked(null);}}>{t(copy.next)}</Button>}</div></div>;
}

// Build the sentence: the meaning is given; tap the Urdu words in reading order. A wrong word shakes and is not placed.
export function ComposeGame({items,seed,exit}:{items:Item[];seed:number;exit:Exit}){
 const{t,progress}=useProgress();const[k,setK]=useState(0);const[placed,setPlaced]=useState<number[]>([]);const[miss,setMiss]=useState<number|null>(null);const[clean,setClean]=useState(0);const[slip,setSlip]=useState(false);
 const item=items[k];const words=useMemo(()=>item?item.main.trim().split(/\s+/):[],[item]);const tiles=useMemo(()=>(o=>o.every((x,i)=>x===i)?o.reverse():o)(shuffled(words.map((_,i)=>i),seed+k)),[words,seed,k]);
 if(!item)return finishedScreen(t,gamesCopy.compose,clean,items.length,exit);
 const done=placed.length===words.length;
 const tap=(i:number)=>{haptic(words[i]===words[placed.length]);if(words[i]===words[placed.length]){const next=[...placed,i];setPlaced(next);setMiss(null);if(next.length===words.length){if(!slip)setClean(v=>v+1);setTimeout(()=>{setK(v=>v+1);setPlaced([]);setSlip(false);},personaOf(progress.learner).pace+500);}}else{setMiss(i);setSlip(true);}};
 return <div className="lesson-container review-session"><Top step={k} total={items.length} onBack={()=>exit(false)}/><PageTitle title={t(gamesCopy.compose)} subtitle={t(gamesCopy.composeSub)}/>
  <div className="question-card" key={k}><p className="compose-meaning">“{t(item.gloss)}”</p>
   <div lang="ur" dir="rtl" className={`compose-line urdu ${done?'done':''}`} aria-live="polite">{placed.map(i=><span key={i}>{words[i]}</span>)}{!done&&<span className="compose-gap" aria-hidden="true"/>}</div>
   {done&&<ListenButton text={item.main} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>}
   <div className="compose-tiles" dir="rtl">{tiles.map(i=><Button key={i} variant="outline" lang="ur" className={`urdu compose-tile ${miss===i?'il-shake':''}`} disabled={placed.includes(i)||done} onClick={()=>tap(i)}>{words[i]}</Button>)}</div>
   {miss!==null&&<FeedbackPanel good={false}>{t(gamesCopy.wrongWord)}</FeedbackPanel>}</div></div>;
}
