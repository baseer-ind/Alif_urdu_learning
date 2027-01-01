import {text,type Goal,type Progress} from '@/lib/learning';

// Anyone with a level or any progress has started learning: they are never sent back through onboarding.
export const needsOnboarding=(p:Progress)=>!p.placement&&!p.completed.length&&!p.xp;
// The first step still unanswered: language, who is learning, goal and daily time, level.
export const firstOpenStep=(p:Progress)=>!p.language?0:!p.learner?1:!p.goal||!p.minutes?2:3;
// Onboarding copy, shared by the welcome steps and the plan result.
export const welcomeCopy={
 title:text('Learn to read and write Urdu','उर्दू पढ़ना और लिखना सीखें','تعلّم قراءة الأردية وكتابتها','উর্দু পড়তে ও লিখতে শিখুন','Aprende a leer y escribir urdu','اردو پڑھنا اور لکھنا سیکھیں'),
 p1:text('A 90-day course, a few minutes a day','90 दिन का कोर्स, रोज़ कुछ मिनट','دورة من 90 يومًا، بضع دقائق يوميًا','৯০ দিনের কোর্স, রোজ কয়েক মিনিট','Un curso de 90 días, unos minutos al día','90 دن کا کورس، روزانہ چند منٹ'),
 p2:text('Listen, tap and trace: you learn by doing','सुनें, टैप करें और लिखें: करके सीखें','استمع واضغط وتتبّع: تتعلّم بالممارسة','শুনুন, ট্যাপ করুন, লিখুন: করে করে শিখুন','Escucha, toca y traza: aprendes haciendo','سنیں، ٹیپ کریں اور لکھیں: کر کے سیکھیں'),
 p3:text('Free, no ads, no sign-up needed','मुफ़्त, बिना विज्ञापन, साइन-अप ज़रूरी नहीं','مجاني، بلا إعلانات، ولا حاجة للتسجيل','বিনামূল্যে, বিজ্ঞাপন নেই, সাইন-আপ লাগবে না','Gratis, sin anuncios y sin registrarte','مفت، بغیر اشتہار، سائن اپ کی ضرورت نہیں'),
 p4:text('Offline: download a part of the course in My profile first; anything not downloaded needs internet','ऑफ़लाइन: पहले My profile में कोर्स का कोई भाग डाउनलोड करें; जो डाउनलोड नहीं है उसके लिए इंटरनेट चाहिए','دون اتصال: نزّل جزءًا من الدورة من ملفي الشخصي أولًا؛ وما لم يُنزَّل يحتاج إلى الإنترنت','অফলাইন: আগে My profile-এ কোর্সের একটি অংশ ডাউনলোড করুন; যা ডাউনলোড হয়নি তার জন্য ইন্টারনেট লাগবে','Sin conexión: descarga antes una parte del curso en Mi perfil; lo que no descargues necesita internet','آف لائن: پہلے My profile میں کورس کا کوئی حصہ ڈاؤن لوڈ کریں؛ جو ڈاؤن لوڈ نہیں ہوا اس کے لیے انٹرنیٹ چاہیے'),
 guardianTitle:text('Learning with a grown-up','बड़ों के साथ सीखना','التعلّم مع شخص كبير','বড়দের সাথে শেখা','Aprender con un adulto','بڑوں کے ساتھ سیکھنا'),
 guardian:text('Please set this up together. Alif asks for no name, email or other personal details, and progress stays on this device.','कृपया इसे साथ मिलकर सेट करें। Alif कोई नाम, ईमेल या निजी जानकारी नहीं माँगता, और प्रगति इसी डिवाइस पर रहती है।','يُرجى الإعداد معًا. لا يطلب Alif اسمًا أو بريدًا إلكترونيًا أو أي بيانات شخصية، ويبقى التقدّم على هذا الجهاز.','অনুগ্রহ করে একসাথে সেট আপ করুন। Alif কোনো নাম, ইমেল বা ব্যক্তিগত তথ্য চায় না, আর অগ্রগতি এই ডিভাইসেই থাকে।','Configúralo junto a un adulto. Alif no pide nombre, correo ni otros datos personales, y el progreso se queda en este dispositivo.','براہ کرم یہ مل کر سیٹ کریں۔ Alif کوئی نام، ای میل یا ذاتی معلومات نہیں مانگتا، اور پیش رفت اسی ڈیوائس پر رہتی ہے۔'),
 why:text('Why are you learning Urdu?','आप उर्दू क्यों सीख रहे हैं?','لماذا تتعلّم الأردية؟','আপনি কেন উর্দু শিখছেন?','¿Por qué aprendes urdu?','آپ اردو کیوں سیکھ رہے ہیں؟'),
 daily:text('Daily goal','रोज़ का लक्ष्य','الهدف اليومي','দৈনিক লক্ষ্য','Meta diaria','روزانہ کا ہدف'),
 min:text('min','मिनट','دقيقة','মিনিট','min','منٹ'),
 level:text('How much Urdu can you read?','आप कितनी उर्दू पढ़ सकते हैं?','ما مقدار ما تقرؤه من الأردية؟','আপনি কতটা উর্দু পড়তে পারেন?','¿Cuánto urdu sabes leer?','آپ کتنی اردو پڑھ سکتے ہیں؟'),
 isNew:text('Urdu is completely new to me','मेरे लिए उर्दू बिल्कुल नई है','الأردية جديدة عليّ تمامًا','উর্দু আমার কাছে একেবারে নতুন','El urdu es totalmente nuevo para mí','میرے لیے اردو بالکل نئی ہے'),
 isNewSub:text('Start from the first letter','पहले अक्षर से शुरू करें','ابدأ من الحرف الأول','প্রথম অক্ষর থেকে শুরু','Empieza desde la primera letra','پہلے حرف سے شروع کریں'),
 some:text('I know some letters','मुझे कुछ अक्षर आते हैं','أعرف بعض الحروف','আমি কিছু অক্ষর জানি','Conozco algunas letras','مجھے کچھ حروف آتے ہیں'),
 reads:text('I can read words','मुझे शब्द पढ़ना आता है','أستطيع قراءة الكلمات','আমি শব্দ পড়তে পারি','Sé leer palabras','مجھے الفاظ پڑھنا آتا ہے'),
 back:text('Back','पीछे','رجوع','পেছনে','Atrás','واپس'),
 check:text('A short check finds your starting point','एक छोटी जाँच आपकी शुरुआत तय करेगी','اختبار قصير يحدّد نقطة بدايتك','ছোট একটা যাচাই আপনার শুরু ঠিক করবে','Una prueba corta encuentra tu punto de partida','ایک مختصر جانچ آپ کا آغاز طے کرے گی'),
};
export const goalCopy:Record<Goal,ReturnType<typeof text>>={
 read:text('To read Urdu books and poetry','उर्दू किताबें और शायरी पढ़ने के लिए','لقراءة الكتب والشعر بالأردية','উর্দু বই ও কবিতা পড়তে','Para leer libros y poesía en urdu','اردو کتابیں اور شاعری پڑھنے کے لیے'),
 family:text('To connect with family','परिवार से जुड़ने के लिए','للتواصل مع العائلة','পরিবারের সাথে যুক্ত হতে','Para conectar con la familia','خاندان سے جڑنے کے لیے'),
 heritage:text('For my heritage and culture','अपनी विरासत और संस्कृति के लिए','من أجل تراثي وثقافتي','নিজের ঐতিহ্য ও সংস্কৃতির জন্য','Por mi herencia y cultura','اپنی وراثت اور ثقافت کے لیے'),
 school:text('For school or work','स्कूल या काम के लिए','للدراسة أو العمل','স্কুল বা কাজের জন্য','Para la escuela o el trabajo','اسکول یا کام کے لیے'),
 curious:text('Just curious','बस जिज्ञासा','مجرّد فضول','শুধু কৌতূহল','Por curiosidad','بس شوق'),
};

export const welcomeWho=text('Who is learning?','कौन सीख रहा है?','من يتعلّم؟','কে শিখছে?','¿Quién aprende?','کون سیکھ رہا ہے؟');
