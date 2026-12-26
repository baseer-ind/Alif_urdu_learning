import {text,letters,type Progress,type Text} from './learning';
import {curriculum,type Item} from './curriculum';
import {plan,planDays,planDayOfLesson,dayTask,dayComplete,currentDay,understandTask,letterItem} from './plan';

// Level test and learner profiles. The test has three reading steps (letters, words,
// sentences) and stops at the first step with fewer than two right answers. Learners who
// read words also take a three-word dictation that a grown-up marks on paper.
// The result is one of three profiles; each has a 30-day window in the 90-day plan.

export type Profile = NonNullable<Progress['placement']>; // 'beginner' | 'intermediate' (Reader) | 'expert' (Advanced)
export type Question = {prompt:Text; show?:string; options:{label:string|Text; correct:boolean}[]; urduOptions?:boolean};
export type Step = {id:'letters'|'words'|'sentences'; title:Text; questions:Question[]};

const find = (main:string):Item => {for(const d of curriculum)if(d.kind!=='letters'){const it=d.items.find(x=>x.main===main);if(it)return it;}throw new Error(`placement: no lesson item ${main}`);};
// Correct answer at a different position in each question.
const place = <T,>(correct:T,wrong:T[],at:number) => {const all=wrong.map(label=>({label,correct:false}));all.splice(at%(wrong.length+1),0,{label:correct,correct:true});return all;};
const readWord = (main:string,others:string[],at:number):Question => ({prompt:text('How do you read this word?','इस शब्द को कैसे पढ़ते हैं?','كيف تقرأ هذه الكلمة؟','এই শব্দটি কীভাবে পড়বে?','¿Cómo se lee esta palabra?','یہ لفظ کیسے پڑھتے ہیں؟'),show:main,options:place(find(main).sub,others.map(o=>find(o).sub),at)});
const sentenceMeaning = (main:string,others:string[],at:number):Question => ({prompt:text('What does this sentence mean?','इस वाक्य का क्या अर्थ है?','ماذا تعني هذه الجملة؟','এই বাক্যের অর্থ কী?','¿Qué significa esta frase?','اس جملے کا کیا مطلب ہے؟'),show:main,options:place(find(main).gloss,others.map(o=>find(o).gloss),at)});
const whichLetter = (prompt:Text,correct:string,wrong:string[],at:number):Question => ({prompt,options:place(correct,wrong,at),urduOptions:true});

export const steps:Step[] = [
 {id:'letters',title:text('Letters','अक्षर','الحروف','অক্ষর','Letras','حروف'),questions:[
  whichLetter(text('Which letter is Alif?','अलिफ़ कौन-सा अक्षर है?','أيّ حرف هو ألف؟','আলিফ কোন অক্ষর?','¿Qué letra es Alif?','الف کون سا حرف ہے؟'),'ا',['ب','ج'],1),
  whichLetter(text('Which letter makes the “b” sound?','“b” की आवाज़ कौन-सा अक्षर बनाता है?','أيّ حرف يصدر صوت «b»؟','কোন অক্ষরের ধ্বনি “b”?','¿Qué letra tiene el sonido «b»?','“ب” کی آواز کون سا حرف دیتا ہے؟'),'ب',['پ','ت'],2),
  whichLetter(text('Which letter is Jeem?','जीम कौन-सा अक्षर है?','أيّ حرف هو جيم؟','জিম কোন অক্ষর?','¿Qué letra es Jeem?','جیم کون سا حرف ہے؟'),'ج',['ث','ٹ'],0),
 ]},
 {id:'words',title:text('Joined words','जुड़े हुए शब्द','كلمات موصولة','যুক্ত শব্দ','Palabras unidas','جڑے ہوئے الفاظ'),questions:[
  readWord('گھر',['پھول','کمرہ'],0),
  readWord('دروازہ',['دودھ','کھڑکی'],2),
  readWord('مچھلی',['چابی','میز'],1),
 ]},
 {id:'sentences',title:text('Sentences','वाक्य','الجمل','বাক্য','Frases','جملے'),questions:[
  sentenceMeaning('پانی ٹھنڈا ہے۔',['میرے پاس قلم ہے۔','یہ کیا ہے؟'],1),
  sentenceMeaning('ہمارے گھر میں ایک بلی ہے۔',['ہم روز چائے پیتے ہیں۔','میرا نام علی ہے۔'],0),
  sentenceMeaning('آخر تنگ آ کر کہنے لگی، چھوڑو یہ انگور کھٹے ہیں۔',['اس میں کوئی مزا نہیں ہے۔','ایک باورچی خانہ اور ایک غسل خانہ ہے۔'],2),
 ]},
];
// Written by the learner on paper and marked by a grown-up. None of these appear on screen in the test.
export const dictationWords = ['دودھ','چابی','شہر'] as const;
export const passMark = 2;

export type Result = {stepsPassed:number; writing:number|null};
// Reading decides the level; Advanced also needs at least two of the three dictation words right.
export function profileFor({stepsPassed,writing}:Result):Profile {
 if(stepsPassed<1)return 'beginner';
 if(stepsPassed>=3&&(writing??0)>=passMark)return 'expert';
 return 'intermediate';
}
// Reading steps a learner passed decide whether the dictation is offered at all.
export const takesDictation = (stepsPassed:number) => stepsPassed>=2;

export const profileStart:Record<Profile,number> = {beginner:1,intermediate:planDayOfLesson(14),expert:31};
export const windowDays = 30;
export const profileWindow = (start:number):[number,number] => [start,Math.min(planDays,start+windowDays-1)];

// Start a learner at a profile's day. Lessons and practice before it count as done (no XP),
// and progress already made is never taken away: a retake never moves a learner back.
export function applyProfile(p:Progress,profile:Profile):Progress {
 const start=Math.max(profileStart[profile],p.completed.length?currentDay(p):1);
 const before=plan.filter(d=>d.day<start);
 const lessons=before.flatMap(d=>d.activities.flatMap(a=>a.kind==='lesson'?[a.lesson]:[]));
 const tasks=before.flatMap(d=>dayTasks(d.day));
 // Mark the days skipped by the test, so the path can show them as known rather than studied.
 const skipped=before.filter(d=>!dayComplete(d.day,p)).map(d=>testedOutTask(d.day));
 return {...p,placement:profile,planStart:start,completed:[...new Set([...p.completed,...lessons])],tasks:[...new Set([...p.tasks,...tasks,...skipped])]};
}
export const testedOutTask = (day:number) => `day-${day}:tested-out`;
// Every task of a day, as placement marks them for days a learner already knows.
export const dayTasks = (day:number) => (plan[day-1]?.activities??[]).map(a=>a.kind==='lesson'?`lesson-${a.lesson}`:a.kind==='understand'?understandTask(day,a.part):dayTask(day,a.kind==='story'?'story':a.kind));
// Testing out of one day: its own items asked from memory (meaning given, choose the Urdu; no hints), nearly all
// right first time. It completes what it assessed, with no XP; writing (tracing, dictation) cannot be judged by
// choosing, so those stay to do.
export const testOutItems = (day:number):Item[] => {const d=plan[day-1];if(!d||d.activities.some(a=>a.kind==='story'))return [];
 const l=d.activities.find(a=>a.kind==='lesson');const c=l&&curriculum[l.lesson-1];
 const items=c?(c.kind==='letters'?c.letters.map(i=>letterItem(letters[i]!)):c.items.filter(it=>it.main.length<=60)):d.activities.flatMap(a=>a.kind==='review'?a.items:[]);
 return items.slice(0,8);};
export const passedTestOut = (first:number,n:number) => n>=4&&first>=n-1;
export function testOutDay(p:Progress,day:number):Progress {const lessons=(plan[day-1]?.activities??[]).flatMap(a=>a.kind==='lesson'?[a.lesson]:[]);
 const writing=(plan[day-1]?.activities??[]).filter(a=>a.kind==='trace'||a.kind==='dictation').map(a=>dayTask(day,a.kind));
 return {...p,completed:[...new Set([...p.completed,...lessons])],tasks:[...new Set([...p.tasks,...dayTasks(day).filter(x=>!writing.includes(x)),testedOutTask(day)])]};}
export const testedOut = (day:number,p:Progress) => p.tasks.includes(testedOutTask(day));

export const profileInfo:Record<Profile,{name:Text; canDo:Text; goal:Text}> = {
 beginner:{
  name:text('Beginner','शुरुआती','مبتدئ','নবীন','Principiante','ابتدائی'),
  canDo:text('Starting with the letters.','अक्षरों से शुरुआत।','البداية من الحروف.','অক্ষর দিয়ে শুরু।','Empieza por las letras.','حروف سے شروعات۔'),
  goal:text('In 30 days: read and write every letter, join letters into words, and read your first short sentences.','30 दिनों में: हर अक्षर पढ़ना-लिखना, अक्षर जोड़कर शब्द बनाना, और पहले छोटे वाक्य पढ़ना।','خلال 30 يومًا: قراءة كل الحروف وكتابتها، ووصلها في كلمات، وقراءة أولى الجمل القصيرة.','৩০ দিনে: সব অক্ষর পড়া ও লেখা, অক্ষর জুড়ে শব্দ, আর প্রথম ছোট বাক্য পড়া।','En 30 días: leer y escribir todas las letras, unirlas en palabras y leer tus primeras frases cortas.','30 دن میں: ہر حرف پڑھنا اور لکھنا، حروف جوڑ کر لفظ بنانا، اور پہلے چھوٹے جملے پڑھنا۔'),
 },
 intermediate:{
  name:text('Reader','पाठक','قارئ','পাঠক','Lector','قاری'),
  canDo:text('Knows the letters and reads words slowly.','अक्षर जानते हैं और शब्द धीरे-धीरे पढ़ते हैं।','يعرف الحروف ويقرأ الكلمات ببطء.','অক্ষর জানে, শব্দ ধীরে পড়ে।','Conoce las letras y lee palabras despacio.','حروف جانتے ہیں اور لفظ آہستہ پڑھتے ہیں۔'),
  goal:text('In 30 days: read joined words and vowel marks with ease, read and write sentences, and start the first book stories.','30 दिनों में: जुड़े शब्द और मात्राएँ आसानी से पढ़ना, वाक्य पढ़ना-लिखना, और पुस्तक की पहली कहानियाँ शुरू करना।','خلال 30 يومًا: قراءة الكلمات الموصولة والحركات بسهولة، وقراءة الجمل وكتابتها، وبدء أولى قصص الكتاب.','৩০ দিনে: যুক্ত শব্দ ও স্বরচিহ্ন সহজে পড়া, বাক্য পড়া ও লেখা, আর বইয়ের প্রথম গল্প শুরু।','En 30 días: leer con soltura palabras unidas y vocales, leer y escribir frases y empezar los primeros cuentos del libro.','30 دن میں: جڑے الفاظ اور اعراب آسانی سے پڑھنا، جملے پڑھنا اور لکھنا، اور کتاب کی پہلی کہانیاں شروع کرنا۔'),
 },
 expert:{
  name:text('Advanced','उन्नत','متقدّم','উন্নত','Avanzado','اعلیٰ'),
  canDo:text('Reads sentences and writes words.','वाक्य पढ़ते हैं और शब्द लिखते हैं।','يقرأ الجمل ويكتب الكلمات.','বাক্য পড়ে, শব্দ লেখে।','Lee frases y escribe palabras.','جملے پڑھتے ہیں اور لفظ لکھتے ہیں۔'),
  goal:text('In 30 days: grammar and full book stories, with review and dictation every few days, ending with a reading check.','30 दिनों में: व्याकरण और पुस्तक की पूरी कहानियाँ, हर कुछ दिन दोहराई और इमला, अंत में पढ़ने की जाँच।','خلال 30 يومًا: القواعد وقصص الكتاب كاملة، مع مراجعة وإملاء كل بضعة أيام، وتنتهي باختبار قراءة.','৩০ দিনে: ব্যাকরণ ও বইয়ের পূর্ণ গল্প, কয়েক দিন পরপর পুনরালোচনা ও শ্রুতলিপি, শেষে পড়ার পরীক্ষা।','En 30 días: gramática y cuentos completos del libro, con repaso y dictado cada pocos días y una prueba de lectura al final.','30 دن میں: قواعد اور کتاب کی پوری کہانیاں، ہر چند دن دہرائی اور املا، آخر میں پڑھائی کی جانچ۔'),
 },
};

export const placementCopy = {
 title:text('Find your level','अपना स्तर जानें','اكتشف مستواك','তোমার স্তর খুঁজে নাও','Descubre tu nivel','اپنا درجہ جانیں'),
 sub:text('A few quick questions. It stops as soon as things get hard, so it’s fine not to know.','कुछ छोटे सवाल। कठिन होते ही यह रुक जाता है, इसलिए न जानना ठीक है।','بضعة أسئلة سريعة. يتوقف عندما تصعب، فلا بأس ألّا تعرف.','কয়েকটি ছোট প্রশ্ন। কঠিন হলেই থেমে যায়, তাই না জানলেও ঠিক আছে।','Unas preguntas rápidas. Se detiene cuando se pone difícil, así que no pasa nada si no sabes.','چند مختصر سوال۔ مشکل ہوتے ہی یہ رک جاتا ہے، اس لیے نہ جاننا ٹھیک ہے۔'),
 step:(n:number,of:number)=>text(`Step ${n} of ${of}`,`चरण ${n} / ${of}`,`الخطوة ${n} من ${of}`,`ধাপ ${n} / ${of}`,`Paso ${n} de ${of}`,`مرحلہ ${n} از ${of}`),
 notSure:text('I don’t know','मुझे नहीं पता','لا أعرف','আমি জানি না','No lo sé','مجھے نہیں معلوم'),
 writingTitle:text('Writing','लिखना','الكتابة','লেখা','Escritura','لکھنا'),
 writingSub:text('Listen to each word and write it on paper. Then give the page to a grown-up.','हर शब्द सुनें और कागज़ पर लिखें। फिर पन्ना किसी बड़े को दें।','استمع إلى كل كلمة واكتبها على ورقة، ثم أعطِ الصفحة لشخص كبير.','প্রতিটি শব্দ শুনে কাগজে লেখো। তারপর পাতাটি বড় কাউকে দাও।','Escucha cada palabra y escríbela en papel. Luego da la hoja a un adulto.','ہر لفظ سنیں اور کاغذ پر لکھیں۔ پھر صفحہ کسی بڑے کو دیں۔'),
 word:(n:number)=>text(`Word ${n}`,`शब्द ${n}`,`الكلمة ${n}`,`শব্দ ${n}`,`Palabra ${n}`,`لفظ ${n}`),
 doneWriting:text('I wrote all three','मैंने तीनों लिख लिए','كتبت الثلاث','তিনটিই লিখেছি','Ya escribí las tres','میں نے تینوں لکھ لیے'),
 grownUpMarks:text('Grown-up: here are the three words. How many were written correctly?','बड़ों के लिए: ये तीन शब्द हैं। कितने सही लिखे गए?','للكبار: هذه الكلمات الثلاث. كم منها كُتب صحيحًا؟','বড়দের জন্য: এই তিনটি শব্দ। কয়টি ঠিক লেখা হয়েছে?','Para el adulto: estas son las tres palabras. ¿Cuántas se escribieron bien?','بڑوں کے لیے: یہ تین الفاظ ہیں۔ کتنے صحیح لکھے گئے؟'),
 skipWriting:text('Skip writing','लिखना छोड़ें','تخطَّ الكتابة','লেখা বাদ দাও','Saltar escritura','لکھنا چھوڑیں'),
 resultTitle:text('Your learner profile','आपकी सीखने की प्रोफ़ाइल','ملفك التعليمي','তোমার শেখার প্রোফাইল','Tu perfil de aprendizaje','آپ کا سیکھنے کا پروفائل'),
 reading:text('Reading','पढ़ना','القراءة','পড়া','Lectura','پڑھنا'),
 writing:text('Writing','लिखना','الكتابة','লেখা','Escritura','لکھنا'),
 notTested:text('not tested yet','अभी जाँचा नहीं','لم يُختبر بعد','এখনো পরীক্ষা হয়নি','aún sin probar','ابھی جانچا نہیں'),
 wordsRight:(n:number)=>text(`${n} of 3 words right`,`3 में से ${n} शब्द सही`,`${n} من 3 كلمات صحيحة`,`৩টির মধ্যে ${n}টি ঠিক`,`${n} de 3 palabras bien`,`3 میں سے ${n} الفاظ صحیح`),
 yourDays:(a:number,b:number)=>text(`Your 30 days: plan days ${a}–${b}`,`आपके 30 दिन: योजना के दिन ${a}–${b}`,`أيامك الثلاثون: أيام الخطة ${a}–${b}`,`তোমার ৩০ দিন: পরিকল্পনার দিন ${a}–${b}`,`Tus 30 días: días ${a}–${b} del plan`,`آپ کے 30 دن: منصوبے کے دن ${a}–${b}`),
 skipped:(n:number)=>text(`You skip ${n} days you already know.`,`आप ${n} दिन छोड़ते हैं जो आप पहले से जानते हैं।`,`تتخطى ${n} يومًا تعرفها مسبقًا.`,`তুমি ${n} দিন বাদ দিচ্ছ যা আগে থেকেই জানো।`,`Te saltas ${n} días que ya sabes.`,`آپ ${n} دن چھوڑتے ہیں جو آپ پہلے سے جانتے ہیں۔`),
 afterward:text('After 30 days you carry on to the next part of the 90-day course.','30 दिनों के बाद आप 90 दिनों के कोर्स के अगले भाग पर जाएँगे।','بعد 30 يومًا تتابع الجزء التالي من دورة الـ90 يومًا.','৩০ দিনের পর তুমি ৯০ দিনের কোর্সের পরের অংশে যাবে।','Después de 30 días sigues con la siguiente parte del curso de 90 días.','30 دن کے بعد آپ 90 دن کے کورس کے اگلے حصے پر جائیں گے۔'),
 startDay:(n:number)=>text(`Start day ${n}`,`दिन ${n} शुरू करें`,`ابدأ اليوم ${n}`,`দিন ${n} শুরু করো`,`Empezar el día ${n}`,`دن ${n} شروع کریں`),
 retake:text('Retake the level test','स्तर परीक्षा फिर से दें','أعد اختبار المستوى','স্তর পরীক্ষা আবার দাও','Repetir la prueba de nivel','درجے کا ٹیسٹ دوبارہ دیں'),
 retakeNote:text('Retaking never removes progress. You can only move forward.','दोबारा देने से प्रगति नहीं हटती। आप सिर्फ़ आगे बढ़ सकते हैं।','الإعادة لا تحذف تقدّمك. يمكنك التقدم فقط.','আবার দিলে অগ্রগতি মুছে যায় না। শুধু এগোনো যায়।','Repetirla nunca borra tu progreso. Solo puedes avanzar.','دوبارہ دینے سے پیش رفت نہیں مٹتی۔ آپ صرف آگے بڑھ سکتے ہیں۔'),
 takeTest:text('Take the level test','स्तर परीक्षा दें','خذ اختبار المستوى','স্তর পরীক্ষা দাও','Hacer la prueba de nivel','درجے کا ٹیسٹ دیں'),
 profileTitle:text('Learner profile','सीखने की प्रोफ़ाइल','الملف التعليمي','শেখার প্রোফাইল','Perfil de aprendizaje','سیکھنے کا پروفائل'),
 noProfile:text('No level test yet. Take it to get a 30-day plan that fits what you already know.','अभी स्तर परीक्षा नहीं दी। अपने ज्ञान के अनुसार 30 दिनों की योजना पाने के लिए इसे दें।','لم تأخذ اختبار المستوى بعد. خذه لتحصل على خطة 30 يومًا تناسب ما تعرفه.','এখনো স্তর পরীক্ষা হয়নি। যা জানো তার সঙ্গে মিলিয়ে ৩০ দিনের পরিকল্পনা পেতে এটি দাও।','Aún no has hecho la prueba de nivel. Hazla para obtener un plan de 30 días a tu medida.','ابھی درجے کا ٹیسٹ نہیں دیا۔ جو آپ جانتے ہیں اس کے مطابق 30 دن کا منصوبہ پانے کے لیے اسے دیں۔'),
 testedOut:text('Already known','पहले से आता है','معروف مسبقًا','আগে থেকেই জানা','Ya lo sabes','پہلے سے آتا ہے'),
 dayOfWindow:(n:number)=>text(`Day ${n} of your 30`,`आपके 30 में से दिन ${n}`,`اليوم ${n} من أيامك الثلاثين`,`তোমার ৩০ দিনের ${n} নম্বর দিন`,`Día ${n} de tus 30`,`آپ کے 30 میں سے دن ${n}`),
 testedOutPart:text('You tested past this part, so there is no certificate for it. Your next certificate is for days 31–60.','आप इस भाग से आगे परीक्षा में निकल गए, इसलिए इसका प्रमाणपत्र नहीं है। आपका अगला प्रमाणपत्र दिन 31–60 का है।','تجاوزت هذا الجزء في الاختبار، فلا شهادة له. شهادتك التالية للأيام 31–60.','পরীক্ষায় তুমি এই অংশ পেরিয়ে গেছ, তাই এর সনদ নেই। পরের সনদ দিন ৩১–৬০-এর।','Superaste esta parte en la prueba, así que no tiene certificado. Tu próximo certificado es de los días 31–60.','آپ ٹیسٹ میں اس حصے سے آگے نکل گئے، اس لیے اس کی سند نہیں۔ آپ کی اگلی سند دن 31–60 کی ہے۔'),
};
