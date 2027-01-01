import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from '@tanstack/react-router';
import {ArrowLeft,ArrowRight,Play,Square,Trophy,Volume2,Maximize2,Minimize2,Languages,Type} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot} from '@/components/alif/shell';
import {StoryArt} from '@/lib/story-art';
import {useProgress,useSpeech,celebrate} from '@/lib/progress';
import {spokenWords} from '@/lib/urdu-tts-content';
import {inContext} from '@/lib/pronunciation';
import {noteSpoken} from '@/lib/pronunciation-report';
import {requestUrduAudio,cloudAudioReason,prewarmUrduAudio} from '@/lib/urdu-tts-client';
import {toast} from 'sonner';
import {award,localDate,text,personaOf,followReading} from '@/lib/learning';
import {curriculum} from '@/lib/curriculum';
import {recordAttempt} from '@/lib/mastery';
import {shuffled} from '@/lib/reading';
import {startVoiceWatch} from '@/lib/voice-activity';
import {followSupported,startFollow} from '@/lib/follow-speech';
import {sourceLabel} from '@/lib/curriculum';
import {stories,storyCopy,storyTask,bookPageTask,sentenceTask,type Story,type BookPage} from '@/lib/stories';

type ReadLang = 'ur' | 'en';
// Word meanings only where the course itself teaches the word; other words rely on the line's meaning.
const glossOf = new Map(curriculum.flatMap(d=>d.kind==='letters'?[]:d.items.filter(it=>!/\s/.test(it.main.trim())).map(it=>[it.main.trim(),it.gloss] as const)));
const R = {
  listen:text('Listen','सुनें','استمع','শুনুন','Escuchar','سنیں'),
  readAlong:text('Read along','साथ पढ़ें','اقرأ معنا','সাথে পড়ুন','Lee conmigo','ساتھ پڑھیں'),
  stop:text('Stop','रोकें','إيقاف','থামান','Detener','روکیں'),
  pace:text('Pace','गति','السرعة','গতি','Ritmo','رفتار'),
  slow:text('Slow','धीमी','بطيء','ধীর','Lenta','آہستہ'),
  normal:text('Normal','सामान्य','عادي','স্বাভাবিক','Normal','عام'),
  fast:text('Fast','तेज़','سريع','দ্রুত','Rápida','تیز'),
  hint:text('Tap any word to hear it. Tap Read along, then read aloud: the words light up as you read and wait when you pause.','किसी भी शब्द को सुनने के लिए उस पर टैप करें। "साथ पढ़ें" दबाकर ज़ोर से पढ़ें: आप पढ़ते हैं तो शब्द चमकते हैं और रुकते हैं तो रुक जाते हैं।','اضغط أي كلمة لتسمعها. اضغط «اقرأ معنا» ثم اقرأ بصوت عالٍ: تضيء الكلمات وأنت تقرأ وتنتظر حين تتوقف.','যেকোনো শব্দ শুনতে তাতে ট্যাপ করুন। "সাথে পড়ুন" চেপে জোরে পড়ুন: আপনি পড়লে শব্দ জ্বলে ওঠে, থামলে অপেক্ষা করে।','Toca cualquier palabra para oírla. Toca Lee conmigo y lee en voz alta: las palabras se iluminan mientras lees y esperan cuando paras.','کوئی بھی لفظ سننے کے لیے اسے ٹیپ کریں۔ "ساتھ پڑھیں" دبا کر بلند آواز سے پڑھیں: آپ پڑھیں تو الفاظ روشن ہوتے ہیں، رکیں تو رک جاتے ہیں۔'),
  waiting:text('Start reading aloud. The words move when you read.','ज़ोर से पढ़ना शुरू करें। आप पढ़ेंगे तो शब्द आगे बढ़ेंगे।','ابدأ القراءة بصوت عالٍ. تتحرك الكلمات عندما تقرأ.','জোরে পড়া শুরু করুন। আপনি পড়লে শব্দ এগোবে।','Empieza a leer en voz alta. Las palabras avanzan cuando lees.','بلند آواز سے پڑھنا شروع کریں۔ آپ پڑھیں گے تو الفاظ آگے بڑھیں گے۔'),
  noMic:text('The microphone is off, so the words can’t follow your voice. Press Next word as you read each word.','माइक्रोफ़ोन बंद है, इसलिए शब्द आपकी आवाज़ के साथ नहीं चल सकते। हर शब्द पढ़ते समय "अगला शब्द" दबाएँ।','الميكروفون مغلق، فلا تستطيع الكلمات متابعة صوتك. اضغط «الكلمة التالية» كلما قرأت كلمة.','মাইক্রোফোন বন্ধ, তাই শব্দ আপনার কণ্ঠ অনুসরণ করতে পারবে না। প্রতিটি শব্দ পড়ার সময় "পরের শব্দ" চাপুন।','El micrófono está apagado, así que las palabras no pueden seguir tu voz. Pulsa Siguiente palabra al leer cada una.','مائیکروفون بند ہے، اس لیے الفاظ آپ کی آواز کے ساتھ نہیں چل سکتے۔ ہر لفظ پڑھتے ہوئے "اگلا لفظ" دبائیں۔'),
  follow:text('Read aloud. The highlight follows the words you read. A red word wasn’t heard clearly: tap it to hear it.','ज़ोर से पढ़ें। आप जो शब्द पढ़ते हैं, निशान उनके साथ चलता है। लाल शब्द साफ़ नहीं सुना गया: उसे सुनने के लिए टैप करें।','اقرأ بصوت عالٍ. يتبع التظليل الكلمات التي تقرؤها. الكلمة الحمراء لم تُسمع بوضوح: اضغطها لتسمعها.','জোরে পড়ুন। আপনি যে শব্দ পড়েন, চিহ্ন তার সাথে চলে। লাল শব্দ স্পষ্ট শোনা যায়নি: শুনতে তাতে ট্যাপ করুন।','Lee en voz alta. El resaltado sigue las palabras que lees. Una palabra roja no se oyó con claridad: tócala para oírla.','بلند آواز سے پڑھیں۔ آپ جو لفظ پڑھتے ہیں، نشان ان کے ساتھ چلتا ہے۔ سرخ لفظ صاف نہیں سنا گیا: سننے کے لیے اسے ٹیپ کریں۔'),
  nextWord:text('Next word','अगला शब्द','الكلمة التالية','পরের শব্দ','Siguiente palabra','اگلا لفظ'),
  roman:text('Roman','रोमन','لاتيني','রোমান','Romano','رومن'),
  meaning:text('Meaning','अर्थ','المعنى','অর্থ','Significado','مطلب'),
  focus:text('Focus','फ़ोकस','تركيز','মনোযোগ','Enfoque','توجہ'),
  check:text('What does this line mean?','इस पंक्ति का क्या अर्थ है?','ما معنى هذا السطر؟','এই লাইনের অর্থ কী?','¿Qué significa esta línea?','اس سطر کا کیا مطلب ہے؟'),
  again:text('Not quite. Read the line again.','ठीक नहीं। पंक्ति फिर पढ़ें।','ليس تمامًا. اقرأ السطر مجددًا.','ঠিক নয়। লাইনটা আবার পড়ো।','No del todo. Vuelve a leer la línea.','ٹھیک نہیں۔ سطر دوبارہ پڑھیں۔'),
};

// Strip punctuation for speaking / loose matching.
function clean(word:string, lang:ReadLang) {
  if (lang==='en') return word.toLowerCase().replace(/[^a-z0-9’']/g,'').trim();
  return word.replace(/[۔،!؟?.:؛“”"']/g,'').replace(/[ً-ْٰـ‌]/g,'').trim();
}
function speakEnglish(text:string) {
  if (typeof window==='undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    const v=window.speechSynthesis.getVoices().find(x=>/^en/i.test(x.lang));
    if (v) {u.voice=v;u.lang=v.lang;} else u.lang='en-US';
    u.rate=.9; window.speechSynthesis.speak(u);
  } catch {/* speech is optional */}
}

// Stories without illustrated pages are read in the same reader: their sentences in pages of three, text first.
const pagesOf=(story:Story,t:(x:Story['sentences'][number]['meaning'])=>string):BookPage[]=>story.book??Array.from({length:Math.ceil(story.sentences.length/3)},(_,i)=>({art:'',lines:story.sentences.slice(i*3,i*3+3).map(s=>({ur:s.urdu,roman:s.roman,en:t(s.meaning)}))}));
export function BookReader({story}:{story:Story}) {
  const {progress,setProgress,t,ready}=useProgress();
  const book=useMemo(()=>pagesOf(story,t),[story,t]);
  const {speak}=useSpeech();
  const [lang,setLang]=useState<ReadLang>('ur');
  const [page,setPage]=useState(0);
  const [cur,setCur]=useState(0);
  const [finished,setFinished]=useState(false);
  const [playing,setPlaying]=useState(false); // Listen karaoke in progress
  const playingRef=useRef(false);
  // Reopening a half-read story starts at the first unread page (read after mount: saved progress is not known on the server).
  const reopened=useRef(false);
  useEffect(()=>{if(reopened.current||!ready)return;reopened.current=true;const i=book.findIndex((_,k)=>!progress.tasks.includes(bookPageTask(story.id,k)));if(i>0)setPage(i);},[ready]);// eslint-disable-line react-hooks/exhaustive-deps
  const earned=useRef(0); // the completion shows what this reading earned, not the book's full value
  const audioRef=useRef<HTMLAudioElement|null>(null);
  const [reading,setReading]=useState(false); // read-along walk in progress
  const [speed,setSpeed]=useState<'slow'|'normal'|'fast'>('normal');
  // Reading aids: on for children, off for adults (one tap away for everyone). Focus hides the app chrome.
  const persona=personaOf(progress.learner);
  // null = the learner type's default, read live so it is right once saved progress has loaded.
  const [romanSet,setShowRoman]=useState<boolean|null>(null);const [meaningSet,setShowMeaning]=useState<boolean|null>(null);
  // Assistance fades with reading experience, not age: on until a learner has finished a few stories
  // (more for children), then off by default and one tap away.
  const storiesRead=stories.filter(s=>progress.tasks.includes(storyTask(s.id))).length;const assisted=storiesRead<(persona.child?6:3);
  const showRoman=romanSet??assisted,showMeaning=meaningSet??assisted;
  const [focus,setFocus]=useState(false);const [gloss,setGloss]=useState<{i:number;text:string}|null>(null);
  const [ask,setAsk]=useState<null|{line:number;options:string[];wrong?:string}>(null);const [dir,setDir]=useState(1);
  useEffect(()=>{document.documentElement.toggleAttribute('data-focus-reading',focus);return ()=>document.documentElement.removeAttribute('data-focus-reading');},[focus]);
  useEffect(()=>{setGloss(null);setAsk(null);},[page,lang]);
  const readRef=useRef<ReturnType<typeof setInterval>|null>(null);
  const voiceRef=useRef<{stop:()=>void}|null>(null);const heard=useRef(0);const [mode,setMode]=useState<'follow'|'voice'|'manual'>('voice');const [wrong,setWrong]=useState<number[]>([]);const followRef=useRef<{stop:()=>void}|null>(null);const fol=useRef({base:0,from:0,heard:[] as string[],wrong:[] as number[]});const [voiced,setVoiced]=useState(false);
  const STEP={slow:950,normal:620,fast:300}; // ms per word

  const current=book[page]!;
  const words=useMemo(()=>current.lines.flatMap(l=>(lang==='ur'?l.ur:l.en).split(/\s+/).filter(Boolean)),[current,lang]);
  const stopKaraoke=()=>{playingRef.current=false;setPlaying(false);try{audioRef.current?.pause();window.speechSynthesis?.cancel();}catch{/* audio is optional */}};
  const stopReadAlong=()=>{if(readRef.current){clearInterval(readRef.current);readRef.current=null;}voiceRef.current?.stop();voiceRef.current=null;followRef.current?.stop();followRef.current=null;setReading(false);setVoiced(false);};
  useEffect(()=>{setCur(0);setWrong([]);stopKaraoke();stopReadAlong();},[page,lang]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>()=>{stopKaraoke();stopReadAlong();},[]); // stop on unmount
  // Fetch this page's line recordings ahead (from the library, kept offline), so Listen starts at once.
  useEffect(()=>{if(lang==='ur')void prewarmUrduAudio(current.lines.map(l=>l.ur)).catch(()=>{});},[current,lang]);

  const completePage=(idx:number)=>setProgress(p=>{
    const first=book.slice(0,idx).reduce((n,pg)=>n+pg.lines.length,0);
    // The page's lines count as read sentences too (no XP), so story progress is the same everywhere.
    let next=book[idx]!.lines.reduce((q,_,k)=>award(q,sentenceTask(story.id,first+k),0),award(p,bookPageTask(story.id,idx),20));
    const allDone=book.every((_,i)=>next.tasks.includes(bookPageTask(story.id,i)));
    if (allDone && !next.tasks.includes(storyTask(story.id))) {
      const date=localDate();
      next={...award(next,storyTask(story.id),0),dates:next.dates.includes(date)?next.dates:[...next.dates,date]};
    }
    return next;
  });

  // A page ends with one meaning check inside the story (when the page has two or more lines): the answer is
  // recorded on that story line, so a misunderstood line comes back in revision.
  const firstLine=book.slice(0,page).reduce((n,p)=>n+p.lines.length,0);
  const finishPage=()=>{
    setCur(words.length);
    if(lang==='ur'&&current.lines.length>=2&&!ask){const k=(page*3+story.id.length)%current.lines.length;
      const others=current.lines.filter((_,i)=>i!==k).map(l=>l.en).slice(0,2);setAsk({line:k,options:shuffled([current.lines[k]!.en,...others],page+k)});return;}
    turnPage();
  };
  const answer=(o:string)=>{if(!ask)return;const right=o===current.lines[ask.line]!.en;
    if(!ask.wrong)setProgress(p=>({...p,skills:recordAttempt(p.skills,`line:${story.id}:${firstLine+ask.line}`,{kind:'match',wrong:right?0:1,hints:showMeaning?1:0},localDate())}));
    if(right){setAsk(null);turnPage();}else setAsk({...ask,wrong:o});};
  const turnPage=()=>{
    if(!progress.tasks.includes(bookPageTask(story.id,page)))earned.current+=20;
    completePage(page);setDir(1);
    if (page<book.length-1) {const to=page+1;setTimeout(()=>setPage(p=>p<to?to:p),800);} // a Next tap meanwhile can't skip a page
    else {void celebrate();setTimeout(()=>setFinished(true),600);}
  };

  // The Urdu line holding word i, so a same-spelling word can take that line's reading.
  const lineAt=(i:number)=>{for(const l of current.lines){const n=l.ur.split(/\s+/).filter(Boolean).length;if(i<n)return l.ur;i-=n;}return '';};
  const say=(word:string,line='')=>{
    const c=clean(word,lang);
    if (!c) return;
    if (lang==='ur') speak(inContext(spokenWords(word)[0] ?? c, line)); // cloud voice, diacritics kept
    else speakEnglish(c);
  };
  const tapWord=(i:number)=>{
    say(words[i] ?? '',lang==='ur'?lineAt(i):'');
    const g=lang==='ur'?glossOf.get(clean(words[i]??'','ur')):undefined;setGloss(g?{i,text:t(g)}:null);
    if (i!==cur) return;
    if (i+1>=words.length) finishPage(); else setCur(i+1);
  };
  // Play one word and resolve when it finishes, so Listen can light up words in turn.
  const playWord=(word:string):Promise<void>=>new Promise(resolve=>{
    const c=clean(word,lang);
    if(!c){resolve();return;}
    let settled=false;const done=()=>{if(settled)return;settled=true;resolve();};
    if(lang==='en'){
      try{const u=new SpeechSynthesisUtterance(c);const v=window.speechSynthesis.getVoices().find(x=>/^en/i.test(x.lang));if(v){u.voice=v;u.lang=v.lang;}else u.lang='en-US';u.rate=.9;u.onend=done;u.onerror=done;window.speechSynthesis.speak(u);}catch{done();}
      setTimeout(done,2600);return;
    }
    done();
  });

  // Urdu Listen reads each whole line in one clip, as written (diacritics kept), so the voice has
  // the sentence's context and pauses at punctuation. Words light up by playback position.
  const playLine=(line:string,first:number,count:number):Promise<boolean>=>new Promise(resolve=>{
    noteSpoken(line);
    requestUrduAudio(line,undefined,speed==='slow').then(url=>{
      if(!playingRef.current){resolve(true);return;}
      if(!url){resolve(false);return;}
      const a=audioRef.current ?? (audioRef.current=new Audio());
      let settled=false;const done=(ok:boolean)=>{if(settled)return;settled=true;a.ontimeupdate=null;resolve(ok);};
      a.onended=()=>done(true);a.onerror=()=>done(false);
      a.ontimeupdate=()=>{if(a.duration>0)setCur(first+Math.min(count-1,Math.floor(a.currentTime/a.duration*count)));};
      a.src=url;a.playbackRate=speed==='fast'?1.15:1; // slow is synthesised at 0.8
      a.play().catch(()=>done(false));
    }).catch(()=>resolve(false));
  });

  // Listen = read the page to you, highlighting each word as it is spoken.
  const listenPage=async()=>{
    if(playingRef.current){stopKaraoke();return;}
    // Unlock audio inside the tap so mobile allows the chained clips.
    const a=audioRef.current ?? (audioRef.current=new Audio());
    try{a.play().catch(()=>{});}catch{/* unlock best-effort */}
    playingRef.current=true;setPlaying(true);
    if(lang==='ur'){
      let first=0;
      for(const line of current.lines){
        const count=line.ur.split(/\s+/).filter(Boolean).length;
        if(!playingRef.current)break;
        setCur(first);
        if(!await playLine(line.ur,first,count)){
          if(playingRef.current){
            const status=cloudAudioReason(line.ur,speed==='slow');
            try{toast.error(t(text(`Narration could not play (${status||'network'}). Please try again.`,`आवाज़ नहीं चल सकी (${status||'नेटवर्क'})। फिर कोशिश करें।`,`تعذّر تشغيل الصوت (${status||'الشبكة'}). حاول مرة أخرى.`,`অডিও চালানো গেল না (${status||'নেটওয়ার্ক'})। আবার চেষ্টা করুন।`,`No se pudo reproducir la narración (${status||'red'}). Inténtalo de nuevo.`)),{id:'cloud-audio',duration:6000});}catch{/* optional notice */}
          }
          stopKaraoke();return;
        }
        first+=count;
      }
    } else {
      for(let i=0;i<words.length;i++){
        if(!playingRef.current)break;
        setCur(i);
        await playWord(words[i]!);
      }
    }
    const heardAll=playingRef.current; // not stopped or failed: listening to the whole page counts as reading it, like Read along
    playingRef.current=false;setPlaying(false);
    if(heardAll)finishPage();
  };

  // Read along. Where the browser can recognise speech, the highlight follows the words the learner actually
  // reads and marks words skipped or misheard (same recogniser as the read-aloud exercise). Elsewhere it moves
  // only while the microphone hears them (loudness, on the device). Next word always moves it by hand.
  const at=useRef(0);
  const step=()=>{at.current++;if(at.current>words.length-1){stopReadAlong();finishPage();return;}setCur(at.current);
    const f=fol.current;f.base=at.current;f.from=f.heard.length;};
  const loudness=()=>{
    setMode('voice');
    const v=startVoiceWatch(()=>{heard.current=performance.now();});voiceRef.current=v;
    void v.ready.then(ok=>{
      if(voiceRef.current!==v)return; // stopped meanwhile
      if(!ok){setMode('manual');return;}
      readRef.current=setInterval(()=>{const live=performance.now()-heard.current<450;setVoiced(live);if(live)step();},STEP[speed]);
    });
  };
  const readAlong=()=>{
    if(reading){stopReadAlong();return;}
    stopKaraoke();
    at.current=0;setCur(0);setWrong([]);setReading(true);heard.current=0;
    if(!followSupported()){loudness();return;}
    setMode('follow');fol.current={base:0,from:0,heard:[],wrong:[]};
    const h={stop:()=>{}};followRef.current=h; // set first: startFollow may fail at once
    h.stop=startFollow(lang,all=>{
      if(followRef.current!==h)return;
      const f=fol.current;f.heard=all;const r=followReading(words,all.slice(f.from),f.base);
      f.wrong=[...new Set([...f.wrong,...r.wrong])];setWrong(f.wrong);at.current=r.next;
      if(r.next>words.length-1){stopReadAlong();finishPage();return;}
      setCur(r.next);
    },why=>{if(followRef.current!==h)return;followRef.current=null;if(why==='denied')setMode('manual');else loudness();});
  };

  if (finished) return (
    <div className="story-completion">
      <Trophy className="text-yellow" size={48}/><Mascot/>
      <h1>{t(storyCopy.done)}</h1><h2>{t(story.title)}</h2>
      {earned.current>0&&<strong className="text-purple">+{earned.current} XP</strong>}
      <div className="story-completion-actions">
        <Button asChild variant="learn"><Link to="/stories"><ArrowLeft/>{t(storyCopy.back)}</Link></Button>
        <Button variant="outline" onClick={()=>{earned.current=0;setPage(0);setFinished(false);}}>{t(storyCopy.readAgain)}</Button>
      </div>
    </div>
  );

  return (
    <>
      <div className="book-topbar">
        <Button asChild variant="ghost" className="story-back"><Link to="/stories"><ArrowLeft/>{t(storyCopy.back)}</Link></Button>
        <div className="book-aids" role="group" aria-label="Reading aids">
          <Button size="sm" variant={showRoman?'default':'outline'} aria-pressed={showRoman} onClick={()=>setShowRoman(!showRoman)}><Type size={15}/>{t(R.roman)}</Button>
          <Button size="sm" variant={showMeaning?'default':'outline'} aria-pressed={showMeaning} onClick={()=>setShowMeaning(!showMeaning)}><Languages size={15}/>{t(R.meaning)}</Button>
          <Button size="sm" variant={focus?'default':'outline'} aria-pressed={focus} onClick={()=>setFocus(v=>!v)}>{focus?<Minimize2 size={15}/>:<Maximize2 size={15}/>}{t(R.focus)}</Button>
        </div>
        <div className="book-langtoggle" role="group" aria-label="Reading language">
          <Button size="sm" variant={lang==='ur'?'default':'ghost'} aria-pressed={lang==='ur'} className="urdu" onClick={()=>setLang('ur')}>اردو</Button>
          <Button size="sm" variant={lang==='en'?'default':'ghost'} aria-pressed={lang==='en'} onClick={()=>setLang('en')}>English</Button>
        </div>
      </div>

      <div className="book-heading"><h1 className="urdu" lang="ur">{story.titleUrdu}</h1><p>{t(story.title)}</p>{story.source&&<p className="lesson-source">{sourceLabel(story.source)}</p>}</div>

      <div className="book-progress" aria-hidden="true"><span style={{width:`${(book.filter((_,i)=>progress.tasks.includes(bookPageTask(story.id,i))).length/book.length)*100}%`}}/></div>
      <div className={`book-spread ${current.art?'':'text-first'} ${dir>0?'turn-next':'turn-back'}`} key={page}>
        {current.art?<div className="book-art"><span className="book-page-chip">📖 {page+1} / {book.length}</span><StoryArt art={current.art} className="book-art-svg"/></div>:<p className="book-page-mark" aria-hidden="true">{page+1} / {book.length}</p>}
        <div className="book-read">
          <div className={`book-lines ${lang==='en'?'en':'ur'}`} lang={lang} dir={lang==='ur'?'rtl':'ltr'}>
            {(()=>{let at=0;return current.lines.map((l,li)=>{const ws=(lang==='ur'?l.ur:l.en).split(/\s+/).filter(Boolean);const start=at;at+=ws.length;const on=cur>=start&&cur<at;
              return <div key={`${page}-${lang}-${li}`} className={`book-line ${on?'line-current':''} ${cur>=at?'line-done':''}`}>
                <div className="book-line-words">{ws.map((w,k)=>{const i=start+k;return <button type="button" key={i} className={`book-word ${i<cur?'done':''} ${i===cur?'current':''} ${wrong.includes(i)?'wrong':''}`} onClick={()=>tapWord(i)}>{w}{gloss?.i===i&&<span className="word-gloss" role="status">{gloss.text}</span>}</button>;})}</div>
                {lang==='ur'&&showRoman&&<p className="book-aid roman" dir="ltr" lang="ur-Latn">{l.roman}</p>}
                {lang==='ur'&&showMeaning&&<p className="book-aid" dir="ltr" lang="en">{l.en}</p>}
              </div>;});})()}
          </div>
          {ask&&<div className="book-check" role="group" aria-label={t(R.check)}>
            <p className="book-check-q"><strong>{t(R.check)}</strong></p>
            <p className="urdu book-check-line" lang="ur" dir="rtl">{current.lines[ask.line]!.ur}</p>
            <div className="book-check-options">{ask.options.map(o=><Button key={o} variant="outline" className={`answer-button ${ask.wrong===o?'answer-wrong il-shake':''}`} onClick={()=>answer(o)}>{o}</Button>)}</div>
            {ask.wrong&&<p className="book-check-hint">{t(R.again)}</p>}
          </div>}
          <div className="book-controls">
            <Button variant="outline" onClick={listenPage} aria-pressed={playing}>{playing?<Square size={17}/>:<Volume2 size={17}/>}{t(playing?R.stop:R.listen)}</Button>
            <Button variant="learn" onClick={readAlong} aria-pressed={reading}>{reading?<Square size={17}/>:<Play size={17}/>}{t(reading?R.stop:R.readAlong)}</Button>
            {reading&&<Button variant="outline" onClick={step}><ArrowRight size={17} className="ld-arrow"/>{t(R.nextWord)}</Button>}
          </div>
          <div className="book-speed" role="group" aria-label={t(R.pace)}>
            <span>{t(R.pace)}</span>
            {(['slow','normal','fast'] as const).map(s=>(
              <button key={s} type="button" className={`book-speed-btn ${speed===s?'on':''}`} aria-pressed={speed===s} onClick={()=>setSpeed(s)}>{t(R[s])}</button>
            ))}
          </div>
          <p className="book-hint" aria-live="polite">{t(!reading?R.hint:mode==='manual'?R.noMic:mode==='follow'?R.follow:voiced?R.hint:R.waiting)}</p>
          <div className="book-nav">
            <Button variant="outline" aria-label={t(storyCopy.previous)} disabled={page===0} onClick={()=>{setDir(-1);setPage(p=>p-1);}}><ArrowLeft/></Button>
            <div className="book-dots">{book.map((_,i)=>(
              <button key={i} className={`book-dot ${i===page?'on':''} ${progress.tasks.includes(bookPageTask(story.id,i))?'read':''}`} aria-label={`Page ${i+1}`} onClick={()=>setPage(i)}/>
            ))}</div>
            <Button variant="outline" aria-label={t(storyCopy.next)} disabled={page===book.length-1} onClick={()=>{setDir(1);setPage(p=>p+1);}}><ArrowRight/></Button>
          </div>
        </div>
      </div>
    </>
  );
}
