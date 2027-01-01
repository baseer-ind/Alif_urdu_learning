import {useState} from 'react';
import {ArrowRight,MessageCircleHeart} from 'lucide-react';
import {useProgress} from '@/lib/progress';
import {text} from '@/lib/learning';
import {ParentGate} from '@/components/alif/parent-gate';

// Feedback by email (no form, no data collected by the app). Children reach it through a grown-up check.
export const mailCopy={title:text('Send us feedback','हमें अपनी राय भेजें','أرسل لنا رأيك','আমাদের মতামত পাঠাও','Envíanos tu opinión','ہمیں اپنی رائے بھیجیں'),sub:text('Email the Alif team: a problem, an idea or a word that sounds wrong','Alif टीम को ईमेल करें: कोई समस्या, सुझाव या ग़लत लगने वाला शब्द','راسل فريق Alif: مشكلة أو فكرة أو كلمة يبدو نطقها خطأ','Alif দলকে ইমেল করো: কোনো সমস্যা, ভাবনা বা ভুল শোনানো শব্দ','Escribe al equipo de Alif: un problema, una idea o una palabra que suena mal','Alif ٹیم کو ای میل کریں: کوئی مسئلہ، خیال یا غلط سنائی دینے والا لفظ'),gate:text('For grown-ups: send feedback','बड़ों के लिए: राय भेजें','للكبار: أرسل رأيك','বড়দের জন্য: মতামত পাঠান','Para adultos: enviar opinión','بڑوں کے لیے: رائے بھیجیں')};
// Opens the person's own email app. A child learner sees a grown-up check first, so a child can't email out alone.
export function FeedbackEmail(){const{t,progress}=useProgress();const[ok,setOk]=useState(false);
 const card=<a href="mailto:feedback@arusa.app?subject=Alif%20feedback" className="hub-card purple"><span className="hub-icon"><MessageCircleHeart size={20} aria-hidden="true"/></span><span className="hub-text"><strong>{t(mailCopy.title)}</strong><small>{t(mailCopy.sub)} · feedback@arusa.app</small></span><ArrowRight size={18} aria-hidden="true" className="hub-go"/></a>;
 return (progress.learner??'child')!=='child'||ok?card:<ParentGate label={mailCopy.gate} onPass={()=>setOk(true)}/>;}
