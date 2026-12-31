import {reviewBuild} from '@/lib/review';
import {useEffect,useState} from 'react';
import {useProgress} from '@/lib/progress';
import {text} from '@/lib/learning';
import {cloudConsentKey,resetCloudSttState} from '@/lib/urdu-stt-client';

const c={
 title:text('Cloud pronunciation check','क्लाउड उच्चारण जाँच','فحص النطق السحابي','ক্লাউড উচ্চারণ পরীক্ষা','Revisión de pronunciación en la nube','کلاؤڈ تلفظ جانچ'),
 body:text('Optional, for adults. When you read aloud, a short recording (up to 15 seconds) is sent through Alif’s server to Google Speech-to-Text to check your pronunciation. Alif does not keep the recording. Daily use is limited. Without it, your browser’s own speech recognition is used where available.',
  'वैकल्पिक, वयस्कों के लिए। जब आप ज़ोर से पढ़ते हैं, एक छोटी रिकॉर्डिंग (15 सेकंड तक) Alif के सर्वर से Google Speech-to-Text को उच्चारण जाँचने के लिए भेजी जाती है। Alif रिकॉर्डिंग नहीं रखता। दैनिक उपयोग सीमित है। इसके बिना, उपलब्ध होने पर आपके ब्राउज़र की अपनी पहचान इस्तेमाल होती है।',
  'اختياري للبالغين. عند القراءة بصوت عالٍ يُرسل تسجيل قصير (حتى 15 ثانية) عبر خادم Alif إلى Google Speech-to-Text لفحص نطقك. لا يحتفظ Alif بالتسجيل. الاستخدام اليومي محدود. بدونه يُستخدم التعرّف المدمج في متصفحك إن توفّر.',
  'ঐচ্ছিক, প্রাপ্তবয়স্কদের জন্য। জোরে পড়লে একটি ছোট রেকর্ডিং (১৫ সেকেন্ড পর্যন্ত) Alif-এর সার্ভারের মাধ্যমে Google Speech-to-Text-এ উচ্চারণ যাচাইয়ের জন্য পাঠানো হয়। Alif রেকর্ডিং রাখে না। দৈনিক ব্যবহার সীমিত। এটি ছাড়া, পাওয়া গেলে তোমার ব্রাউজারের নিজস্ব শনাক্তকরণ ব্যবহার হয়।',
  'Opcional, para adultos. Al leer en voz alta, una grabación corta (hasta 15 segundos) se envía a través del servidor de Alif a Google Speech-to-Text para revisar tu pronunciación. Alif no guarda la grabación. El uso diario es limitado. Sin ella se usa el reconocimiento de tu navegador si existe.',
  'اختیاری، بالغوں کے لیے۔ جب آپ بلند آواز سے پڑھتے ہیں تو ایک مختصر ریکارڈنگ (15 سیکنڈ تک) Alif کے سرور کے ذریعے Google Speech-to-Text کو تلفظ جانچنے کے لیے بھیجی جاتی ہے۔ Alif ریکارڈنگ محفوظ نہیں رکھتا۔ روزانہ استعمال محدود ہے۔ اس کے بغیر، دستیاب ہونے پر آپ کے براؤزر کی اپنی شناخت استعمال ہوتی ہے۔'),
 agree:text('I am 18 or older and agree to send recordings for checking','मेरी उम्र 18 या अधिक है और मैं जाँच के लिए रिकॉर्डिंग भेजने के लिए सहमत हूँ','عمري 18 عامًا أو أكثر وأوافق على إرسال التسجيلات للفحص','আমার বয়স ১৮ বা তার বেশি এবং যাচাইয়ের জন্য রেকর্ডিং পাঠাতে সম্মত','Tengo 18 años o más y acepto enviar grabaciones para revisión','میری عمر 18 سال یا زیادہ ہے اور میں جانچ کے لیے ریکارڈنگ بھیجنے پر راضی ہوں'),
};
// Shown only when the learner is an adult; switching to a child or teen turns the check off in effect.
export function CloudConsent(){
 const{progress,t}=useProgress();const[on,setOn]=useState(false);
 useEffect(()=>{try{setOn(localStorage.getItem(cloudConsentKey)==='yes');}catch{/* storage unavailable */}},[]);
 if(!reviewBuild||progress.learner!=='adult')return null;
 const set=(v:boolean)=>{setOn(v);try{if(v)localStorage.setItem(cloudConsentKey,'yes');else localStorage.removeItem(cloudConsentKey);}catch{/* stays off */}resetCloudSttState();};
 return <section className="profile-section"><h2>{t(c.title)}</h2><p className="onboarding-note">{t(c.body)}</p>
  <label className="consent-row"><input type="checkbox" checked={on} onChange={e=>set(e.target.checked)}/><span>{t(c.agree)}</span></label></section>;
}
