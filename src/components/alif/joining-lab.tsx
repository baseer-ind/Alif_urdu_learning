import {useEffect,useState} from 'react';
import {Link2,Unlink,RotateCcw,Delete} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {PageTitle} from '@/components/alif/shell';
import {Guide} from '@/components/alif/review-session';
import {ListenButton} from '@/components/alif/listen-button';
import {useProgress} from '@/lib/progress';
import {letters,text,copy} from '@/lib/learning';
import {buildPool,formOf,joinsForward,piecesOf,positionIn,positionText} from '@/lib/joining';

const T={
 title:text('How letters join','अक्षर कैसे जुड़ते हैं','كيف تتصل الحروف','অক্ষর কীভাবে জোড়ে','Cómo se unen las letras','حروف کیسے جڑتے ہیں'),
 sub:text('Pick a word or tap letters to make your own, then join them and watch each letter change shape.','कोई शब्द चुनें या अक्षर छूकर अपना बनाएँ, फिर जोड़ें और देखें हर अक्षर का आकार कैसे बदलता है।','اختر كلمة أو اضغط الحروف لتكوّن كلمتك، ثم صِلها وشاهد كيف يتغيّر شكل كل حرف.','একটি শব্দ বাছো বা অক্ষর ছুঁয়ে নিজের বানাও, তারপর জোড়ো আর দেখো প্রতিটি অক্ষরের আকার কীভাবে বদলায়।','Elige una palabra o toca letras para formar la tuya; luego únelas y mira cómo cambia cada letra.','کوئی لفظ چنیں یا حروف چھو کر اپنا بنائیں، پھر جوڑیں اور دیکھیں ہر حرف کی شکل کیسے بدلتی ہے۔'),
 join:text('Join','जोड़ें','صِل','জোড়ো','Unir','جوڑیں'),
 apart:text('Take apart','अलग करें','افصل','আলাদা করো','Separar','الگ کریں'),
 words:text('Words from your lessons','आपके पाठों के शब्द','كلمات من دروسك','তোমার পাঠের শব্দ','Palabras de tus lecciones','آپ کے اسباق کے الفاظ'),
 own:text('Or make your own','या अपना बनाएँ','أو كوّن كلمتك','অথবা নিজে বানাও','O crea la tuya','یا اپنا بنائیں'),
 joins:text('joins on both sides','दोनों ओर जुड़ता है','يتصل من الجهتين','দুই দিকে জোড়ে','se une por ambos lados','دونوں طرف جڑتا ہے'),
 stops:text('never joins to the next letter','अगले अक्षर से नहीं जुड़ता','لا يتصل بالحرف التالي','পরের অক্ষরের সাথে জোড়ে না','nunca se une a la siguiente','اگلے حرف سے نہیں جڑتا'),
 pieces:(n:number)=>text(`${n} connected piece${n>1?'s':''}`,`${n} जुड़ा हुआ हिस्सा`,`${n} جزء متصل`,`${n}টি জোড়া অংশ`,`${n} parte${n>1?'s':''} unida${n>1?'s':''}`,`${n} جڑا ہوا حصہ`),
 clear:text('Clear','साफ़ करें','امسح','মুছে ফেলো','Borrar','صاف کریں'),
 tapLetter:text('Tap a letter to see its shape and why.','अक्षर छूकर उसका आकार और कारण देखें।','اضغط حرفًا لترى شكله ولماذا.','একটি অক্ষর ছুঁয়ে তার আকার ও কারণ দেখো।','Toca una letra para ver su forma y por qué.','حرف چھو کر اس کی شکل اور وجہ دیکھیں۔'),
};
const glyphOf=(g:string)=>letters.find(l=>l.glyph===g);

// Letters apart in their alone shapes; joined, each takes the shape for its position and the gaps close, then the
// font draws the real word. Non-joining letters are marked: the word breaks after them into separate pieces.
export function JoiningLab(){
 const{t}=useProgress();const examples=buildPool.slice(0,14);
 const[word,setWord]=useState<string[]>(examples[3]?.letters??['ب','ا','ت']);const[joined,setJoined]=useState(false);const[focus,setFocus]=useState<number|null>(null);const[settled,setSettled]=useState(false);
 useEffect(()=>{setSettled(false);if(!joined)return;const id=setTimeout(()=>setSettled(true),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:700);return ()=>clearTimeout(id);},[joined,word]);
 const choose=(ls:string[])=>{setWord(ls);setJoined(false);setFocus(null);};
 const add=(g:string)=>{if(word.length<6){setWord(w=>[...w,g]);setJoined(false);setFocus(null);}};
 const text_=word.join('');const pieces=piecesOf(word);const f=focus!==null?word[focus]:undefined;
 return <div className="lesson-container joining-lab"><PageTitle title={t(T.title)}/><Guide text={T.sub}/>
  <section className={`lab-stage ${joined?'joined':''} ${settled?'settled':''}`} aria-live="polite">
   <div className="lab-letters" dir="rtl" lang="ur">{word.map((g,i)=>{const pos=joined?positionIn(word,i):'alone';const breaks=!joinsForward(g)&&i<word.length-1;
    return <button key={`${i}${g}`} type="button" lang="ur" className={`lab-letter urdu ${breaks?'breaks':''} ${focus===i?'focused':''}`} style={{'--i':i} as React.CSSProperties} onClick={()=>setFocus(i)} aria-label={`${glyphOf(g)?.name??g}, ${t(positionText[pos])}`}>
     <span className="lab-glyph">{formOf(g,pos)}</span>{!settled&&<small>{t(positionText[pos])}</small>}</button>;})}</div>
   {settled&&<p className="lab-word urdu" dir="rtl" lang="ur">{pieces.map((p,i)=><span key={i} className="lab-piece">{p}</span>)}</p>}
  </section>
  <div className="lab-controls"><Button variant="learn" size="lg" onClick={()=>setJoined(j=>!j)} disabled={word.length<2}>{joined?<><Unlink/>{t(T.apart)}</>:<><Link2/>{t(T.join)}</>}</Button>
   {settled&&<ListenButton text={text_} variant="outline" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>}</div>
  {joined&&<p className="lab-note">{t(T.pieces(pieces.length))}</p>}
  <p className="lab-legend"><span className="dot join"/>{t(T.joins)} <span className="dot stop"/>{t(T.stops)}</p>
  {f?<p className="lab-explain"><bdi lang="ur" className="urdu">{f}</bdi> {glyphOf(f)?.name}: {t(joinsForward(f)?T.joins:T.stops)}{joined&&<> · <bdi lang="ur" className="urdu">{formOf(f,positionIn(word,focus!))}</bdi> = {t(positionText[positionIn(word,focus!)])}</>}</p>:<p className="lab-explain muted">{t(T.tapLetter)}</p>}
  <h2 className="section-label">{t(T.words)}</h2>
  <div className="lab-chips" dir="rtl">{examples.map(w=><button key={w.glyph} type="button" lang="ur" className={`lab-chip urdu ${w.glyph===text_?'on':''}`} onClick={()=>choose(w.letters)}>{w.glyph}</button>)}</div>
  <h2 className="section-label">{t(T.own)}</h2>
  <div className="lab-keys" dir="rtl">{letters.map(l=><button key={l.glyph} type="button" lang="ur" className={`lab-key urdu ${joinsForward(l.glyph)?'':'breaks'}`} onClick={()=>add(l.glyph)} aria-label={l.name}>{l.glyph}</button>)}
   <button type="button" className="lab-key tool" onClick={()=>choose(word.slice(0,-1))} aria-label={t(T.clear)} disabled={!word.length}><Delete size={18}/></button>
   <button type="button" className="lab-key tool" onClick={()=>choose([])} aria-label={t(T.clear)}><RotateCcw size={18}/></button></div>
 </div>;
}
