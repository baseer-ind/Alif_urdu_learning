import {useState,type ReactNode} from 'react';
import {Mic,Square,RotateCcw,Eye} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ListenButton} from './listen-button';
import {useReadAloud} from '@/hooks/use-read-aloud';
import {useProgress} from '@/lib/progress';
import {Link} from '@tanstack/react-router';
import {copy,text,type Text} from '@/lib/learning';

export const micNoticeKey='alif-mic-notice-v1';
const micCopy={
 notice:text('Before you read aloud: Alif will use the microphone to check your reading. Your browser will ask for permission first. A short recording may be sent to Google to turn your voice into text. Grown-ups, please stay nearby.','ज़ोर से पढ़ने से पहले: Alif आपकी पढ़ाई जाँचने के लिए माइक्रोफ़ोन का उपयोग करेगा। ब्राउज़र पहले अनुमति माँगेगा। आवाज़ को लिखे हुए शब्दों में बदलने के लिए एक छोटी रिकॉर्डिंग Google को भेजी जा सकती है। बड़े लोग कृपया पास रहें।','قبل القراءة بصوت عالٍ: سيستخدم Alif الميكروفون للتحقق من قراءتك. سيطلب المتصفح الإذن أولًا. قد يُرسل تسجيل قصير إلى Google لتحويل صوتك إلى نص. أيها الكبار، ابقوا قريبين من فضلكم.','জোরে পড়ার আগে: তোমার পড়া যাচাই করতে Alif মাইক্রোফোন ব্যবহার করবে। ব্রাউজার আগে অনুমতি চাইবে। কণ্ঠকে লেখায় বদলাতে একটি ছোট রেকর্ডিং Google-এ পাঠানো হতে পারে। বড়রা, দয়া করে কাছে থাকুন।','Antes de leer en voz alta: Alif usará el micrófono para revisar tu lectura. Tu navegador pedirá permiso primero. Puede enviarse una grabación corta a Google para convertir tu voz en texto. Adultos, por favor quedaos cerca.','بلند آواز سے پڑھنے سے پہلے: Alif آپ کی پڑھائی جانچنے کے لیے مائیکروفون استعمال کرے گا۔ براؤزر پہلے اجازت مانگے گا۔ آواز کو تحریر میں بدلنے کے لیے ایک مختصر ریکارڈنگ Google کو بھیجی جا سکتی ہے۔ بڑے براہِ کرم پاس رہیں۔'),
 allow:text('Use the microphone','माइक्रोफ़ोन चालू करें','استخدم الميكروفون','মাইক্রোফোন ব্যবহার করো','Usar el micrófono','مائیکروفون استعمال کریں'),
 later:text('Not now','अभी नहीं','ليس الآن','এখন না','Ahora no','ابھی نہیں'),
 more:text('Read the privacy policy','गोपनीयता नीति पढ़ें','اقرأ سياسة الخصوصية','গোপনীয়তা নীতি পড়ো','Leer la política de privacidad','رازداری کی پالیسی پڑھیں'),
};
// Storage may be blocked (private mode); then the notice simply shows each time.
const noticeSeen=()=>{try{return localStorage.getItem(micNoticeKey)==='1';}catch{return false;}};

export function ReadAloudPractice({sentence,onPerfect,revealMeaning=false,header}:{sentence:{urdu:string;roman:string;meaning:Text};onPerfect:()=>void;revealMeaning?:boolean;header?:(listening:boolean)=>ReactNode}) {
 const {t}=useProgress();const [revealed,setRevealed]=useState(false);
 const {transcript,supported,listening,error,detail,start:record,stop,result,words}=useReadAloud(sentence.urdu,onPerfect);
 const [asking,setAsking]=useState(false);
 const start=()=>{if(noticeSeen())record();else setAsking(true);};
 const accept=()=>{try{localStorage.setItem(micNoticeKey,'1');}catch{/* see noticeSeen */}setAsking(false);record();};
 return <><div className="reading-stage">
  {header?.(listening)}
  <div className="sentence-words">{words.map((word,i)=><ListenButton text={word} showIcon={false} variant="ghost" key={`${word}-${i}`} lang="ur" className={`sentence-word urdu ${result?(result.correct[i]?'correct':'incorrect'):''}`} title={t(copy.listen)} aria-label={`${t(copy.listen)}: ${word}`}>{word}</ListenButton>)}</div>
  <p className="sentence-roman" dir="ltr">{sentence.roman}</p>
  <div className={revealMeaning?'story-meaning':''}>{!revealMeaning||revealed?<p className="sentence-meaning">{t(sentence.meaning)}</p>:<Button variant="ghost" onClick={()=>setRevealed(true)}><Eye/>{t(copy.reveal)}</Button>}</div>
  <ListenButton text={sentence.urdu} variant="ghost" title={t(copy.listen)}>{t(copy.listen)}</ListenButton>
  {result&&<><div className="speech-score" role="status">{result.score} / {result.total} {t(copy.wordsCorrect)}</div>{result.extras.length>0&&<div className="extras">{t(copy.extra)}: <span lang="ur" className="urdu">{result.extras.join(' ')}</span></div>}<p lang="ur" className="urdu">{transcript}</p></>}
  <div className="mic-area"><Button variant="learn" className={`mic-button ${listening?'recording':''}`} aria-label={t(listening?copy.stop:copy.mic)} onClick={listening?stop:start} disabled={supported===false}>{listening?<Square/>:<Mic/>}</Button><span className="mic-label">{t(listening?copy.listening:copy.mic)}</span>{result&&<Button variant="outline" onClick={start} disabled={listening||supported===false}><RotateCcw/>{t(copy.retry)}</Button>}</div>
 {asking&&<div className="speech-message mic-notice" role="region" aria-label={t(copy.mic)}><p>{t(micCopy.notice)}</p><div className="mic-notice-actions"><Button variant="learn" onClick={accept}>{t(micCopy.allow)}</Button><Button variant="ghost" onClick={()=>setAsking(false)}>{t(micCopy.later)}</Button><Link to="/privacy" className="footer-link">{t(micCopy.more)}</Link></div></div>}
 </div>{supported===false&&<div className="speech-message" role="status">{t(copy.unsupported)}</div>}{error&&<div className="speech-message" role="alert">{t(copy.speechError)}<Button variant="ghost" onClick={start}><RotateCcw/>{t(copy.retry)}</Button></div>}{detail&&<p className="speech-connectivity" role="status">🔧 {detail}</p>}<p className="speech-connectivity">{t(copy.voiceNote)}</p></>;
}