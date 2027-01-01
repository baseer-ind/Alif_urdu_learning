import {reviewBuild} from '@/lib/review';
import {useEffect,useState,type ReactNode} from 'react';
import {Mic,Square,RotateCcw,Eye} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ListenButton} from './listen-button';
import {useReadAloud} from '@/hooks/use-read-aloud';
import {useProgress} from '@/lib/progress';
import {copy,text,type Text} from '@/lib/learning';
import {ParentGate} from './parent-gate';

const micGateKey='alif-mic-grown-up';
const micGate=text('For grown-ups: turn on the microphone','बड़ों के लिए: माइक्रोफ़ोन चालू करें','للكبار: شغّل الميكروفون','বড়দের জন্য: মাইক্রোফোন চালু করুন','Para adultos: activar el micrófono','بڑوں کے لیے: مائیکروفون چالو کریں');
export function ReadAloudPractice({sentence,onPerfect,revealMeaning=false,header}:{sentence:{urdu:string;roman:string;meaning:Text};onPerfect:()=>void;revealMeaning?:boolean;header?:(listening:boolean)=>ReactNode}) {
 const {t,progress}=useProgress();const [revealed,setRevealed]=useState(false);const [grownUp,setGrownUp]=useState(false);useEffect(()=>{try{if(sessionStorage.getItem(micGateKey)==='1')setGrownUp(true);}catch{/* storage blocked: ask again */}},[]);
 // The browser may send speech to its own recognition service, so a child's microphone needs a grown-up first (once per visit).
 const gated=(progress.learner??'child')==='child'&&!grownUp;
 const {transcript,supported,listening,error,detail,start,stop,result,words}=useReadAloud(sentence.urdu,onPerfect);
 return <><div className="reading-stage">
  {header?.(listening)}
  <div className="sentence-words">{words.map((word,i)=><ListenButton text={word} showIcon={false} variant="ghost" key={`${word}-${i}`} lang="ur" className={`sentence-word urdu ${result?(result.correct[i]?'correct':'incorrect'):''}`} title={t(copy.listen)} aria-label={`${t(copy.listen)}: ${word}`}>{word}</ListenButton>)}</div>
  <p className="sentence-roman" dir="ltr">{sentence.roman}</p>
  <div className={revealMeaning?'story-meaning':''}>{!revealMeaning||revealed?<p className="sentence-meaning">{t(sentence.meaning)}</p>:<Button variant="ghost" onClick={()=>setRevealed(true)}><Eye/>{t(copy.reveal)}</Button>}</div>
  <ListenButton text={sentence.urdu} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>
  {result&&<><div className="speech-score" role="status">{result.score} / {result.total} {t(copy.wordsCorrect)}</div>{result.extras.length>0&&<div className="extras">{t(copy.extra)}: <span lang="ur" className="urdu">{result.extras.join(' ')}</span></div>}<p lang="ur" className="urdu">{transcript}</p></>}
  <div className="mic-area">{gated?<ParentGate label={micGate} onPass={()=>{try{sessionStorage.setItem(micGateKey,'1');}catch{/* this visit only */}setGrownUp(true);}}/>:<><Button variant="learn" className={`mic-button ${listening?'recording':''}`} aria-label={t(listening?copy.stop:copy.mic)} onClick={listening?stop:start} disabled={supported===false}>{listening?<Square/>:<Mic/>}</Button><span className="mic-label">{t(listening?copy.listening:copy.mic)}</span>{result&&<Button variant="outline" onClick={start} disabled={listening||supported===false}><RotateCcw/>{t(copy.retry)}</Button>}</>}</div>
 </div>{supported===false&&<div className="speech-message" role="status">{t(copy.unsupported)}</div>}{error&&<div className="speech-message" role="alert">{t(copy.speechError)}<Button variant="ghost" onClick={start}><RotateCcw/>{t(copy.retry)}</Button></div>}{reviewBuild&&detail&&<p className="speech-connectivity" role="status">🔧 {detail}</p>}<p className="speech-connectivity">{t(copy.voiceNote)}</p></>;
}