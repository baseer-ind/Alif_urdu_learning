import {text,lessons,letters,copy,normalizeWords,totalLessons,challengeLessons,type Text} from './learning';

// One learning item shown on a lesson card: a main Urdu string, its roman reading,
// a translated gloss, and (for joining lessons) the component letters that build it.
export type Item = {main:string; sub:string; gloss:Text; parts?:string[]};
export type DayKind = 'letters'|'build'|'marks'|'words'|'sentence';
// Where a lesson's Urdu text comes from: one of the five course books and a printed page.
export type BookId = 1|2|3|4|5;
export type Source = {book:BookId; pages:string};
export type Day =
 | {kind:'letters'; letters:number[]; source?:Source}
 | {kind:Exclude<DayKind,'letters'>; title:Text; intro:Text; items:Item[]; source?:Source};

// The course books, published by Nazarat Nashr-o-Isha‘at, Qadian, and quoted with its written permission.
export const publisher = 'Nazarat Nashr-o-Isha‘at, Qadian';
export const books:Record<BookId,{urdu:string; english:string}> = {
 1:{urdu:'اردو کی کتاب اوّل',english:'Urdu Book 1'},
 2:{urdu:'اردو کی کتاب دوم',english:'Urdu Book 2'},
 3:{urdu:'اردو کی کتاب سوم',english:'Urdu Book 3'},
 4:{urdu:'اردو کی کتاب چہارم',english:'Urdu Book 4'},
 5:{urdu:'اردو کے ابتدائی قواعد',english:'Urdu ke Ibtidaaee Qawaaed'},
};
export function sourceLabel(source:Source):string {const book=books[source.book];return `${book.english} (${book.urdu}), p. ${source.pages} · ${publisher}`;}

const i = (main:string,sub:string,gloss:Text,parts?:string[]):Item => parts?{main,sub,gloss,parts}:{main,sub,gloss};
const from = (book:BookId,pages:string):Source => ({book,pages});

// Stage 1 — letters and sounds, in the order of Book 1.
const alphabet:Day[] = lessons.map(group=>({kind:'letters' as const,letters:group}));
const sounds:Day[] = [
 {kind:'words',title:text('Letters only Urdu has','सिर्फ़ उर्दू के अक्षर','حروف خاصة بالأردية','শুধু উর্দুর অক্ষর','Letras propias del urdu','اردو کے خاص حروف'),intro:text('پ ٹ ڈ ڑ ژ گ چ are not in Arabic. Hear each one at the start of a word.','पे, टे, डाल, ड़े, झे, गाफ़ और चे अरबी में नहीं हैं। हर एक को शब्द की शुरुआत में सुनें।','پ ٹ ڈ ڑ ژ گ چ ليست في العربية. استمع إلى كلّ منها في أول كلمة.','পে, টে, ডাল, ড়ে, ঝে, গাফ, চে আরবিতে নেই। শব্দের শুরুতে প্রতিটি শুনুন।','پ ٹ ڈ ڑ ژ گ چ no existen en árabe. Escucha cada una al inicio de una palabra.','پ ٹ ڈ ڑ ژ گ چ عربی میں نہیں ہیں۔ ہر ایک کو لفظ کے شروع میں سنیں۔'),items:[
  i('پانی','pānī',text('water (پ = p)','पानी (پ = प)','ماء (پ = p)','পানি (پ = প)','agua (پ = p)')),
  i('ٹوپی','ṭopī',text('cap (ٹ = hard t)','टोपी (ٹ = ट)','قبّعة (ٹ = t ثقيلة)','টুপি (ٹ = ট)','gorra (ٹ = t fuerte)')),
  i('ڈاکٹر','ḍākṭar',text('doctor (ڈ = hard d)','डॉक्टर (ڈ = ड)','طبيب (ڈ = d ثقيلة)','ডাক্তার (ڈ = ড)','médico (ڈ = d fuerte)')),
  i('لڑکا','laṛkā',text('boy (ڑ = flapped r)','लड़का (ڑ = ड़)','ولد (ڑ = r مقلوبة)','ছেলে (ڑ = ড়)','niño (ڑ = r retrofleja)')),
  i('گائے','gāy',text('cow (گ = g)','गाय (گ = ग)','بقرة (گ = g)','গরু (گ = গ)','vaca (گ = g)')),
  i('چاند','chānd',text('moon (چ = ch)','चाँद (چ = च)','قمر (چ = ch)','চাঁদ (چ = চ)','luna (چ = ch)')),
 ]},
 {kind:'words',title:text('Alif with madd','अलिफ़ मद','الألف الممدودة','আলিফ মদ','Alif con madd','الف ممدودہ'),intro:text('آ has a wave on top and says a long “aa”. Plain ا at the start says a short “a” or “u”.','آ के ऊपर लहर होती है और यह लंबा “आ” बोलता है। शुरुआत में सादा ا छोटा “अ” या “उ” बोलता है।','آ عليها مدّة وتُنطق «آ» طويلة. والألف العادية في البداية تُنطق قصيرة.','আ-এর মাথায় ঢেউ থাকে, দীর্ঘ “আ” বলে। শুরুতে সাধারণ ا ছোট “অ” বা “উ” বলে।','آ lleva una onda encima y suena “aa” larga. La ا simple al inicio suena corta.','آ کے اوپر مد ہوتا ہے اور یہ لمبی “آ” کی آواز دیتا ہے۔'),items:[
  i('آج','āj',text('today','आज','اليوم','আজ','hoy')),
  i('آدمی','ādmī',text('man, person','आदमी','رجل، إنسان','মানুষ, লোক','hombre, persona')),
  i('آسمان','āsmān',text('sky','आसमान','سماء','আকাশ','cielo')),
  i('آگ','āg',text('fire','आग','نار','আগুন','fuego')),
  i('اردو','urdū',text('Urdu (plain alif)','उर्दू (सादा अलिफ़)','الأردية (ألف بلا مدّ)','উর্দু (সাধারণ আলিফ)','urdu (alif simple)')),
 ]},
 {kind:'build',title:text('Joining letters','अक्षर जोड़ना','وصل الحروف','অক্ষর যুক্ত করা','Unir letras'),intro:text('Letters hold hands to make a word. Tap Listen and watch them join.','अक्षर हाथ मिलाकर शब्द बनाते हैं। सुनें और जुड़ते देखें।','تتماسك الحروف لتكوّن كلمة. استمع وشاهدها تتّصل.','অক্ষরগুলো হাত ধরে শব্দ বানায়। শুনুন আর যুক্ত হতে দেখুন।','Las letras se unen para formar una palabra. Escucha y míralas unirse.'),items:[
  i('بات','bāt',text('a matter, talk','बात','أمر، حديث','কথা','un asunto, charla'),['ب','ا','ت']),
  i('قلم','qalam',text('pen','क़लम','قلم','কলম','bolígrafo'),['ق','ل','م']),
  i('گھر','ghar',text('house','घर','منزل','ঘর','casa'),['گ','ھ','ر']),
  i('دودھ','dūdh',text('milk','दूध','حليب','দুধ','leche'),['د','و','د','ھ']),
 ]},
 {kind:'build',title:text('Building words','शब्द बनाना','بناء الكلمات','শব্দ গড়া','Formar palabras'),intro:text('Now bigger words. Say each letter, then the whole word.','अब बड़े शब्द। हर अक्षर बोलें, फिर पूरा शब्द।','الآن كلمات أكبر. انطق كل حرف ثم الكلمة كاملة.','এবার বড় শব্দ। প্রতিটি অক্ষর বলুন, তারপর পুরো শব্দ।','Ahora palabras más largas. Di cada letra y luego la palabra entera.'),items:[
  i('شہر','shahr',text('city','शहर','مدينة','শহর','ciudad'),['ش','ہ','ر']),
  i('کمرہ','kamra',text('room','कमरा','غرفة','ঘর/কামরা','habitación'),['ک','م','ر','ہ']),
  i('سڑک','saṛak',text('road','सड़क','طريق','রাস্তা','calle'),['س','ڑ','ک']),
  i('بازار','bāzār',text('market','बाज़ार','سوق','বাজার','mercado'),['ب','ا','ز','ا','ر']),
 ]},
 {kind:'build',title:text('Breathy letters: بھ پھ تھ','हकार अक्षर: भ फ थ','الحروف المهموسة: بھ پھ تھ','মহাপ্রাণ: ভ ফ থ','Letras aspiradas: بھ پھ تھ','دو چشمی ھ: بھ پھ تھ'),intro:text('The two-eyed ھ adds a puff of breath: ب becomes بھ (bh).','दो आँखों वाला ھ साँस जोड़ता है: ب से بھ (भ) बनता है।','الهاء ذات العينين ھ تضيف نَفَسًا: ب تصبح بھ (bh).','দো-চশমি ھ নিঃশ্বাস যোগ করে: ب হয় بھ (ভ)।','La ھ de dos ojos añade un soplo: ب se vuelve بھ (bh).','دو چشمی ھ آواز میں سانس ملاتی ہے: ب سے بھ بنتا ہے۔'),items:[
  i('بھوک','bhūk',text('hunger','भूख','جوع','ক্ষুধা','hambre'),['ب','ھ','و','ک']),
  i('پھول','phūl',text('flower','फूल','زهرة','ফুল','flor'),['پ','ھ','و','ل']),
  i('تھوڑا','thoṛā',text('a little','थोड़ा','قليل','একটু','un poco'),['ت','ھ','و','ڑ','ا']),
  i('ٹھنڈا','ṭhanḍā',text('cold','ठंडा','بارد','ঠান্ডা','frío'),['ٹ','ھ','ن','ڈ','ا']),
 ]},
 {kind:'build',title:text('Breathy letters: چھ کھ گھ','हकार अक्षर: छ ख घ','الحروف المهموسة: چھ کھ گھ','মহাপ্রাণ: ছ খ ঘ','Letras aspiradas: چھ کھ گھ','دو چشمی ھ: چھ کھ گھ'),intro:text('More letters that take a breath: چھ, کھ, دھ, ڈھ, گھ.','और अक्षर जो साँस लेते हैं: छ, ख, ध, ढ, घ।','حروف أخرى تأخذ نَفَسًا: چھ، کھ، دھ، ڈھ، گھ.','আরও অক্ষর যারা নিঃশ্বাস নেয়: ছ, খ, ধ, ঢ, ঘ।','Más letras con soplo: چھ, کھ, دھ, ڈھ, گھ.','مزید حروف جن میں سانس شامل ہے: چھ، کھ، دھ، ڈھ، گھ۔'),items:[
  i('چھٹی','chhuṭṭī',text('holiday','छुट्टी','عطلة','ছুটি','vacaciones'),['چ','ھ','ٹ','ی']),
  i('کھانا','khānā',text('food','खाना','طعام','খাবার','comida'),['ک','ھ','ا','ن','ا']),
  i('دھوبی','dhobī',text('washerman','धोबी','غسّال','ধোপা','lavandero'),['د','ھ','و','ب','ی']),
  i('ڈھول','ḍhol',text('drum','ढोल','طبل','ঢোল','tambor'),['ڈ','ھ','و','ل']),
  i('گھوڑا','ghoṛā',text('horse','घोड़ा','حصان','ঘোড়া','caballo'),['گ','ھ','و','ڑ','ا']),
 ]},
 {kind:'words',title:text('Nasal noon and hamza','नून ग़ुन्ना और हमज़ा','النون الغنّاء والهمزة','নুন গুন্না ও হামজা','Nun nasal y hamza','نون غنہ اور ہمزہ'),intro:text('ں has no dot and hums through the nose. ء and ئ join two vowel sounds.','ں पर बिंदु नहीं होता, यह नाक से बोलता है। ء और ئ दो स्वरों को जोड़ते हैं।','ں بلا نقطة وتُنطق من الأنف. ء وئ تصلان صوتين.','ں-এ বিন্দু নেই, নাক দিয়ে উচ্চারণ হয়। ء ও ئ দুটি স্বর জোড়ে।','ں no tiene punto y suena por la nariz. ء y ئ unen dos vocales.','ں پر نقطہ نہیں ہوتا اور آواز ناک سے نکلتی ہے۔ ء اور ئ دو آوازوں کو جوڑتے ہیں۔'),items:[
  i('ہاں','hāñ',text('yes','हाँ','نعم','হ্যাঁ','sí')),
  i('کہاں','kahāñ',text('where?','कहाँ','أين؟','কোথায়','¿dónde?')),
  i('یہاں','yahāñ',text('here','यहाँ','هنا','এখানে','aquí')),
  i('وہاں','wahāñ',text('there','वहाँ','هناك','ওখানে','allí')),
  i('پاؤں','pāoñ',text('foot','पाँव','قدم','পা','pie')),
  i('چائے','chāy',text('tea','चाय','شاي','চা','té')),
 ]},
 {kind:'marks',title:text('Vowel marks','स्वर चिह्न','الحركات','স্বরচিহ্ন','Signos vocálicos'),intro:text('Tiny marks give a letter its vowel. Listen to how each one changes the sound.','छोटे चिह्न अक्षर को स्वर देते हैं। हर चिह्न से आवाज़ बदलती है, सुनें।','تمنح العلامات الصغيرة الحرف حركته. استمع كيف تغيّر كل واحدة الصوت.','ছোট চিহ্ন অক্ষরকে স্বর দেয়। প্রতিটি কীভাবে ধ্বনি বদলায় শুনুন।','Los pequeños signos dan la vocal a la letra. Escucha cómo cambia el sonido.'),items:[
  i('بَ','ba',text('zabar → short “a”','ज़बर → छोटा “अ”','زبر ← «a» قصيرة','যবর → ছোট “a”','zabar → “a” corta')),
  i('بِ','bi',text('zer → short “i”','ज़ेर → छोटा “इ”','زير ← «i» قصيرة','যের → ছোট “i”','zer → “i” corta')),
  i('بُ','bu',text('pesh → short “u”','पेश → छोटा “उ”','ضمة ← «u» قصيرة','পেশ → ছোট “u”','pesh → “u” corta')),
  i('بّ','bb',text('shadda → doubled letter','शद्दा → दोहरा अक्षर','شدّة ← حرف مضعّف','শদ্দা → দ্বিগুণ অক্ষর','shadda → letra doble')),
 ]},
 {kind:'marks',title:text('Long vowels','दीर्घ स्वर','حروف المدّ','দীর্ঘ স্বর','Vocales largas'),intro:text('Alif, wao and ye stretch a sound long. Hear the difference.','अलिफ़, वाओ और ये आवाज़ को लंबा करते हैं। फ़र्क़ सुनें।','ألف وواو وياء تمدّ الصوت. اسمع الفرق.','আলিফ, ওয়াও ও ইয়ে ধ্বনিকে দীর্ঘ করে। পার্থক্য শুনুন।','Alif, wao y ye alargan el sonido. Escucha la diferencia.'),items:[
  i('با','bā',text('long “aa” with alif','अलिफ़ से लंबा “आ”','«aa» طويلة بالألف','আলিফ দিয়ে দীর্ঘ “aa”','“aa” larga con alif')),
  i('بی','bī',text('long “ee” with ye','ये से लंबा “ई”','«ee» طويلة بالياء','ইয়ে দিয়ে দীর্ঘ “ee”','“ee” larga con ye')),
  i('بو','bū',text('long “oo” with wao','वाओ से लंबा “ऊ”','«oo» طويلة بالواو','ওয়াও দিয়ে দীর্ঘ “oo”','“oo” larga con wao')),
  i('آ','ā',text('alif madd → long “aa”','अलिफ़ मद → लंबा “आ”','ألف ممدودة ← «aa» طويلة','আলিফ মদ → দীর্ঘ “aa”','alif madd → “aa” larga')),
 ]},
];

// Stage 2 — first words.
const firstWords:Day[] = [
 {kind:'words',title:text('Numbers 1–10','संख्याएँ 1–10','الأرقام ١–١٠','সংখ্যা ১–১০','Números 1–10'),intro:text('Count with me in Urdu, from one to ten.','मेरे साथ उर्दू में एक से दस तक गिनें।','عُدّ معي بالأردية من واحد إلى عشرة.','আমার সঙ্গে উর্দুতে এক থেকে দশ গুনুন।','Cuenta conmigo en urdu, del uno al diez.'),items:[
  i('ایک','ek',text('one','एक','واحد','এক','uno')),
  i('دو','do',text('two','दो','اثنان','দুই','dos')),
  i('تین','tīn',text('three','तीन','ثلاثة','তিন','tres')),
  i('چار','chār',text('four','चार','أربعة','চার','cuatro')),
  i('پانچ','pānch',text('five','पाँच','خمسة','পাঁচ','cinco')),
  i('دس','das',text('ten','दस','عشرة','দশ','diez')),
 ]},
 {kind:'words',title:text('Counting higher','बड़ी गिनती','العدّ إلى الأعلى','বড় সংখ্যা','Contar más alto','بڑی گنتی'),intro:text('From eleven to a billion, the way Urdu counts.','ग्यारह से अरब तक, उर्दू की गिनती।','من أحد عشر إلى مليار، كما تعدّ الأردية.','এগারো থেকে শত কোটি, উর্দুতে গোনা।','De once a mil millones, como cuenta el urdu.','گیارہ سے ارب تک، اردو کی گنتی۔'),source:from(2,'48–51'),items:[
  i('گیارہ','gyārah',text('eleven (11)','ग्यारह (11)','أحد عشر (١١)','এগারো (১১)','once (11)')),
  i('بیس','bīs',text('twenty (20)','बीस (20)','عشرون (٢٠)','বিশ (২০)','veinte (20)')),
  i('پچاس','pachās',text('fifty (50)','पचास (50)','خمسون (٥٠)','পঞ্চাশ (৫০)','cincuenta (50)')),
  i('سو','sau',text('one hundred (100)','सौ (100)','مئة (١٠٠)','একশো (১০০)','cien (100)')),
  i('ہزار','hazār',text('one thousand (1,000)','हज़ार (1,000)','ألف (١٠٠٠)','হাজার (১,০০০)','mil (1.000)')),
  i('لاکھ','lākh',text('one lakh (100,000)','लाख (1,00,000)','لَك: مئة ألف','লাখ (১,০০,০০০)','un lakh (100.000)')),
  i('کروڑ','karoṛ',text('one crore (10,000,000)','करोड़ (1,00,00,000)','كرور: عشرة ملايين','কোটি (১,০০,০০,০০০)','un crore (10.000.000)')),
 ]},
 {kind:'words',title:text('My family','मेरा परिवार','عائلتي','আমার পরিবার','Mi familia'),intro:text('The first people we love — now in Urdu.','जिन्हें हम सबसे पहले प्यार करते हैं — उर्दू में।','أوّل من نحبّهم — الآن بالأردية.','প্রথম যাদের ভালোবাসি — উর্দুতে।','Las primeras personas que amamos, en urdu.'),items:[
  i('ماں','māñ',text('mother','माँ','أمّ','মা','madre')),
  i('باپ','bāp',text('father','पिता','أب','বাবা','padre')),
  i('بہن','behen',text('sister','बहन','أخت','বোন','hermana')),
  i('بھائی','bhāī',text('brother','भाई','أخ','ভাই','hermano')),
  i('دادا','dādā',text('grandfather','दादा','جدّ','দাদা','abuelo')),
 ]},
 {kind:'words',title:text('Around the home','घर के आसपास','في المنزل','ঘরের চারপাশে','En casa'),intro:text('Everyday things you can see right now.','रोज़मर्रा की चीज़ें जो अभी दिख रही हैं।','أشياء يومية يمكنك رؤيتها الآن.','প্রতিদিনের জিনিস যা এখনই দেখা যায়।','Cosas cotidianas que puedes ver ahora.'),items:[
  i('دروازہ','darwāza',text('door','दरवाज़ा','باب','দরজা','puerta')),
  i('کھڑکی','khiṛkī',text('window','खिड़की','نافذة','জানালা','ventana')),
  i('میز','mez',text('table','मेज़','طاولة','টেবিল','mesa')),
  i('کرسی','kursī',text('chair','कुर्सी','كرسي','চেয়ার','silla')),
  i('چابی','chābī',text('key','चाबी','مفتاح','চাবি','llave')),
 ]},
 {kind:'words',title:text('Food and drink','खाना और पीना','طعام وشراب','খাবার ও পানীয়','Comida y bebida'),intro:text('Tasty words for the table.','मेज़ के लिए स्वादिष्ट शब्द।','كلمات شهيّة للمائدة.','টেবিলের জন্য সুস্বাদু শব্দ।','Palabras sabrosas para la mesa.'),items:[
  i('پانی','pānī',text('water','पानी','ماء','পানি','agua')),
  i('روٹی','roṭī',text('bread','रोटी','خبز','রুটি','pan')),
  i('چائے','chāy',text('tea','चाय','شاي','চা','té')),
  i('پھل','phal',text('fruit','फल','فاكهة','ফল','fruta')),
  i('چاول','chāwal',text('rice','चावल','أرزّ','চাল/ভাত','arroz')),
 ]},
 {kind:'words',title:text('Colours, two ways','रंग, दो तरह से','الألوان بطريقتين','রং, দুইভাবে','Colores, de dos maneras','رنگوں کے نام'),intro:text('Each colour has an everyday word and a formal one. Learn both.','हर रंग का एक रोज़मर्रा का शब्द है और एक औपचारिक। दोनों सीखें।','لكلّ لون كلمة يومية وأخرى فصيحة. تعلّم الاثنتين.','প্রতিটি রঙের একটি চলতি ও একটি পোশাকি শব্দ আছে। দুটোই শিখুন।','Cada color tiene una palabra cotidiana y otra formal. Aprende las dos.','ہر رنگ کا ایک عام لفظ ہے اور ایک ادبی۔ دونوں سیکھیں۔'),source:from(1,'36'),items:[
  i('سفید، ابیض','safed, abyaz',text('white','सफ़ेद','أبيض','সাদা','blanco')),
  i('کالا، سیاہ','kālā, siyāh',text('black','काला','أسود','কালো','negro')),
  i('ہرا، سبز','harā, sabz',text('green','हरा','أخضر','সবুজ','verde')),
  i('پیلا، زرد','pīlā, zard',text('yellow','पीला','أصفر','হলুদ','amarillo')),
  i('لال، سرخ','lāl, surkh',text('red','लाल','أحمر','লাল','rojo')),
  i('نیلا، آسمانی','nīlā, āsmānī',text('blue, sky blue','नीला, आसमानी','أزرق، سماوي','নীল, আসমানি','azul, celeste')),
 ]},
 {kind:'words',title:text('Animals','जानवर','الحيوانات','প্রাণী','Animales'),intro:text('Friends with fur, feathers and paws.','रोएँ, पंख और पंजों वाले दोस्त।','أصدقاء بفراء وريش وأقدام.','লোম, পালক আর থাবাওয়ালা বন্ধু।','Amigos con pelo, plumas y patas.'),items:[
  i('شیر','sher',text('lion','शेर','أسد','সিংহ','león')),
  i('بلی','billī',text('cat','बिल्ली','قطّة','বিড়াল','gato')),
  i('کتا','kuttā',text('dog','कुत्ता','كلب','কুকুর','perro')),
  i('گھوڑا','ghoṛā',text('horse','घोड़ा','حصان','ঘোড়া','caballo')),
  i('مچھلی','machhlī',text('fish','मछली','سمكة','মাছ','pez')),
 ]},
 {kind:'words',title:text('Which way?','कौन-सी दिशा?','أيّ اتجاه؟','কোন দিকে?','¿Hacia dónde?','سمت بتائیے'),intro:text('Face the sunrise and name every direction around you.','सूरज उगने की ओर मुँह करें और हर दिशा का नाम लें।','قف مواجهًا لشروق الشمس وسمِّ كلّ اتجاه حولك.','সূর্যোদয়ের দিকে মুখ করে চারদিকের নাম বলুন।','Mira hacia el amanecer y nombra cada dirección.','سورج نکلنے کی طرف منہ کر کے ہر سمت کا نام لیں۔'),source:from(1,'37'),items:[
  i('مشرق','mashriq',text('east','पूरब','شرق','পূর্ব','este')),
  i('مغرب','maghrib',text('west','पश्चिम','غرب','পশ্চিম','oeste')),
  i('شمال','shimāl',text('north','उत्तर','شمال','উত্তর','norte')),
  i('جنوب','junūb',text('south','दक्षिण','جنوب','দক্ষিণ','sur')),
  i('دائیں','dāeñ',text('right','दाएँ','يمين','ডানে','derecha')),
  i('بائیں','bāeñ',text('left','बाएँ','يسار','বাঁয়ে','izquierda')),
  i('اگر میں اُس سمت منہ کر کے کھڑا ہوں، جس طرف سے سورج نکلتا ہے تو میرے سامنے مشرق میرے پیچھے مغرب ہوگا میری دائیں جانب جنوب اور بائیں جانب شمال ہوگا۔','Agar main us simt munh kar ke khaṛā hūñ, jis taraf se sūraj nikaltā hai to mere sāmne mashriq mere pīchhe maghrib hogā, merī dāeñ jānib junūb aur bāeñ jānib shimāl hogā.',text('If I stand facing where the sun rises, east is in front of me, west behind me, south on my right and north on my left.','अगर मैं सूरज उगने की दिशा में मुँह करके खड़ा हूँ, तो मेरे सामने पूरब, पीछे पश्चिम, दाएँ दक्षिण और बाएँ उत्तर होगा।','إذا وقفتُ مواجهًا لجهة شروق الشمس، فالشرق أمامي والغرب خلفي والجنوب عن يميني والشمال عن يساري.','সূর্য যেদিকে ওঠে সেদিকে মুখ করে দাঁড়ালে সামনে পূর্ব, পেছনে পশ্চিম, ডানে দক্ষিণ আর বাঁয়ে উত্তর।','Si miro hacia donde sale el sol, el este está delante, el oeste detrás, el sur a mi derecha y el norte a mi izquierda.')),
 ]},
 {kind:'words',title:text('Months of the year','साल के महीने','أشهر السنة','বছরের মাস','Meses del año','مہینوں کے نام'),intro:text('Say the twelve months, then write today’s date in Urdu.','बारह महीनों के नाम बोलें, फिर आज की तारीख़ उर्दू में लिखें।','انطق الأشهر الاثني عشر ثم اكتب تاريخ اليوم بالأردية.','বারো মাসের নাম বলুন, তারপর আজকের তারিখ উর্দুতে লিখুন।','Di los doce meses y escribe la fecha de hoy en urdu.','بارہ مہینوں کے نام بولیں، پھر آج کی تاریخ اردو میں لکھیں۔'),source:from(2,'52'),items:[
  i('جنوری','janvarī',text('January','जनवरी','يناير','জানুয়ারি','enero')),
  i('فروری','farvarī',text('February','फ़रवरी','فبراير','ফেব্রুয়ারি','febrero')),
  i('مارچ','mārch',text('March','मार्च','مارس','মার্চ','marzo')),
  i('اپریل','aprail',text('April','अप्रैल','أبريل','এপ্রিল','abril')),
  i('مئی','maī',text('May','मई','مايو','মে','mayo')),
  i('جون','jūn',text('June','जून','يونيو','জুন','junio')),
  i('جولائی','julāī',text('July','जुलाई','يوليو','জুলাই','julio')),
  i('اگست','agast',text('August','अगस्त','أغسطس','আগস্ট','agosto')),
  i('ستمبر','sitambar',text('September','सितंबर','سبتمبر','সেপ্টেম্বর','septiembre')),
  i('اکتوبر','aktūbar',text('October','अक्टूबर','أكتوبر','অক্টোবর','octubre')),
  i('نومبر','navambar',text('November','नवंबर','نوفمبر','নভেম্বর','noviembre')),
  i('دسمبر','disambar',text('December','दिसंबर','ديسمبر','ডিসেম্বর','diciembre')),
 ]},
 {kind:'words',title:text('Greetings','अभिवादन','التحيّات','শুভেচ্ছা','Saludos'),intro:text('Warm words to open any door.','हर दरवाज़ा खोलने वाले मीठे शब्द।','كلمات دافئة تفتح كل باب.','প্রতিটি দরজা খোলার মতো উষ্ণ শব্দ।','Palabras cálidas que abren cualquier puerta.'),items:[
  i('سلام','salām',text('peace / hello','सलाम / नमस्ते','سلام / مرحبا','সালাম / হ্যালো','paz / hola')),
  i('شکریہ','shukriya',text('thank you','शुक्रिया','شكرًا','ধন্যবাদ','gracias')),
  i('معاف کیجیے','muʿāf kījiye',text('excuse me / sorry','माफ़ कीजिए','المعذرة','মাফ করবেন','disculpe')),
  i('خدا حافظ','khudā hāfiz',text('goodbye','ख़ुदा हाफ़िज़','مع السلامة','বিদায়','adiós')),
 ]},
 {kind:'words',title:text('I, you, we','मैं, तुम, हम','أنا، أنت، نحن','আমি, তুমি, আমরা','Yo, tú, nosotros'),intro:text('The little words that start most sentences.','ज़्यादातर वाक्य इन्हीं छोटे शब्दों से शुरू होते हैं।','الكلمات الصغيرة التي تبدأ بها معظم الجمل.','বেশিরভাগ বাক্য এই ছোট শব্দ দিয়ে শুরু হয়।','Las palabritas con que empiezan casi todas las frases.'),items:[
  i('میں','main',text('I','मैं','أنا','আমি','yo')),
  i('تم','tum',text('you','तुम','أنت','তুমি','tú')),
  i('وہ','woh',text('he / she / it','वह','هو / هي','সে','él / ella')),
  i('ہم','ham',text('we','हम','نحن','আমরা','nosotros')),
  i('ہے','hai',text('is','है','يكون','হয়/আছে','es / está')),
 ]},
];

// Stage 3 — sentences and grammar, from Book 2 and the grammar book (Book 5).
const grammar:Day[] = [
 {kind:'sentence',title:text('This is…','यह है…','هذا…','এটি…','Esto es…'),intro:text('Put your new words into your first full sentences.','अपने नए शब्दों से पहले पूरे वाक्य बनाएँ।','ضع كلماتك الجديدة في أوّل جمل كاملة.','নতুন শব্দ দিয়ে প্রথম পূর্ণ বাক্য বানান।','Usa tus palabras nuevas en tus primeras frases completas.'),items:[
  i('یہ میرا گھر ہے۔','Yeh merā ghar hai.',text('This is my house.','यह मेरा घर है।','هذا بيتي.','এটি আমার বাড়ি।','Esta es mi casa.')),
  i('یہ ایک کتاب ہے۔','Yeh ek kitāb hai.',text('This is a book.','यह एक किताब है।','هذا كتاب.','এটি একটি বই।','Esto es un libro.')),
  i('وہ میری ماں ہیں۔','Woh merī māñ hain.',text('That is my mother.','वह मेरी माँ हैं।','تلك أمّي.','উনি আমার মা।','Esa es mi madre.')),
  i('پانی ٹھنڈا ہے۔','Pānī ṭhanḍā hai.',text('The water is cold.','पानी ठंडा है।','الماء بارد.','পানি ঠান্ডা।','El agua está fría.')),
 ]},
 {kind:'sentence',title:text('I have, I want','मेरे पास है, मुझे चाहिए','لديّ، أريد','আমার আছে, আমি চাই','Tengo, quiero'),intro:text('Ask for what you need in Urdu.','उर्दू में माँगना सीखें।','اطلب ما تحتاجه بالأردية.','উর্দুতে যা দরকার চাইতে শিখুন।','Pide lo que necesitas en urdu.'),items:[
  i('میرے پاس قلم ہے۔','Mere pās qalam hai.',text('I have a pen.','मेरे पास क़लम है।','لديّ قلم.','আমার কাছে কলম আছে।','Tengo un bolígrafo.')),
  i('مجھے پانی چاہیے۔','Mujhe pānī chāhiye.',text('I want water.','मुझे पानी चाहिए।','أريد ماءً.','আমি পানি চাই।','Quiero agua.')),
  i('مجھے چائے پسند ہے۔','Mujhe chāy pasand hai.',text('I like tea.','मुझे चाय पसंद है।','أحبّ الشاي.','আমি চা পছন্দ করি।','Me gusta el té.')),
  i('ہمیں کھانا چاہیے۔','Hamein khānā chāhiye.',text('We want food.','हमें खाना चाहिए।','نريد طعامًا.','আমরা খাবার চাই।','Queremos comida.')),
 ]},
 {kind:'sentence',title:text('Asking questions','सवाल पूछना','طرح الأسئلة','প্রশ্ন করা','Hacer preguntas'),intro:text('A good question opens a conversation.','अच्छा सवाल बातचीत खोलता है।','السؤال الجيّد يفتح حوارًا.','ভালো প্রশ্ন কথোপকথন খোলে।','Una buena pregunta abre una conversación.'),items:[
  i('یہ کیا ہے؟','Yeh kyā hai?',text('What is this?','यह क्या है?','ما هذا؟','এটি কী?','¿Qué es esto?')),
  i('آپ کیسے ہیں؟','Āp kaise hain?',text('How are you?','आप कैसे हैं?','كيف حالك؟','আপনি কেমন আছেন?','¿Cómo estás?')),
  i('آپ کا نام کیا ہے؟','Āp kā nām kyā hai?',text('What is your name?','आपका नाम क्या है?','ما اسمك؟','আপনার নাম কী?','¿Cómo te llamas?')),
  i('یہ کتنے کا ہے؟','Yeh kitne kā hai?',text('How much is this?','यह कितने का है?','بكم هذا؟','এটির দাম কত?','¿Cuánto cuesta esto?')),
 ]},
 {kind:'words',title:text('Noun, verb, particle','संज्ञा, क्रिया, अव्यय','الاسم والفعل والحرف','বিশেষ্য, ক্রিয়া, অব্যয়','Sustantivo, verbo, partícula','اسم، فعل، حرف'),intro:text('Every Urdu word is an اسم (name), a فعل (action in time) or a حرف (joining word).','हर उर्दू शब्द اسم (नाम), فعل (समय में काम) या حرف (जोड़ने वाला शब्द) है।','كلّ كلمة أردية اسم أو فعل أو حرف.','প্রতিটি উর্দু শব্দ اسم (নাম), فعل (সময়ের কাজ) বা حرف (সংযোগ শব্দ)।','Toda palabra urdu es اسم (nombre), فعل (acción en el tiempo) o حرف (palabra de enlace).','ہر لفظ یا تو اسم ہے، یا فعل، یا حرف۔'),source:from(2,'63–64'),items:[
  i('کتاب','kitāb',text('book: a noun (اسم)','किताब: संज्ञा (اسم)','كتاب: اسم','বই: বিশেষ্য (اسم)','libro: sustantivo (اسم)')),
  i('استاد','ustād',text('teacher: a noun (اسم)','उस्ताद, शिक्षक: संज्ञा (اسم)','أستاذ: اسم','শিক্ষক: বিশেষ্য (اسم)','maestro: sustantivo (اسم)')),
  i('چلا گیا','chalā gayā',text('went away: a verb (فعل) in the past','चला गया: भूतकाल की क्रिया (فعل)','ذهب: فعل ماضٍ','চলে গেল: অতীত কালের ক্রিয়া (فعل)','se fue: verbo (فعل) en pasado')),
  i('چلا جائے گا','chalā jāegā',text('will go away: a verb (فعل) in the future','चला जाएगा: भविष्यकाल की क्रिया (فعل)','سيذهب: فعل مستقبل','চলে যাবে: ভবিষ্যৎ কালের ক্রিয়া (فعل)','se irá: verbo (فعل) en futuro')),
  i('اور','aur',text('and: a particle (حرف)','और: अव्यय (حرف)','و: حرف','এবং: অব্যয় (حرف)','y: partícula (حرف)')),
  i('میں گیا اور وہ آیا','main gayā aur woh āyā',text('I went and he came: اور joins two verbs','मैं गया और वह आया: اور दो क्रियाओं को जोड़ता है','ذهبتُ وجاء هو: «اور» يربط فعلين','আমি গেলাম আর সে এল: اور দুটি ক্রিয়া জোড়ে','Yo fui y él vino: اور une dos verbos')),
 ]},
 {kind:'words',title:text('This and that','यह और वह','هذا وذلك','এই আর ওই','Esto y aquello','اسم اشارہ'),intro:text('یہ points to something near, وہ to something far. یہی and وہی mean “this very” and “that very”.','یہ पास की चीज़ के लिए, وہ दूर की चीज़ के लिए। یہی और وہی का अर्थ “यही” और “वही”।','«یہ» للقريب و«وہ» للبعيد. «یہی» و«وہی» تعنيان «هذا بعينه» و«ذاك بعينه».','یہ কাছের জন্য, وہ দূরের জন্য। یہی ও وہی মানে “এটাই” ও “ওটাই”।','یہ señala lo cercano y وہ lo lejano. یہی y وہی significan “este mismo” y “ese mismo”.','قریب کے لیے “یہ” اور دور کے لیے “وہ” آتا ہے۔'),source:from(5,'50'),items:[
  i('یہ آدمی','yeh ādmī',text('this man','यह आदमी','هذا الرجل','এই লোক','este hombre')),
  i('یہ گھر','yeh ghar',text('this house','यह घर','هذا البيت','এই বাড়ি','esta casa')),
  i('وہ درخت','woh darakht',text('that tree','वह पेड़','تلك الشجرة','ওই গাছ','aquel árbol')),
  i('یہ عورتیں','yeh aurteñ',text('these women','ये औरतें','هؤلاء النساء','এই মহিলারা','estas mujeres')),
  i('وہ لڑکے','woh laṛke',text('those boys','वे लड़के','أولئك الأولاد','ওই ছেলেরা','esos niños')),
  i('یہی لڑکا','yahī laṛkā',text('this very boy','यही लड़का','هذا الولد بعينه','এই ছেলেটাই','este mismo niño')),
  i('وہی لڑکی','wahī laṛkī',text('that very girl','वही लड़की','تلك البنت بعينها','ওই মেয়েটাই','esa misma niña')),
 ]},
 {kind:'words',title:text('He and she words','पुल्लिंग और स्त्रीलिंग','المذكّر والمؤنّث','পুরুষ ও স্ত্রীবাচক শব্দ','Masculino y femenino','مذکر و مؤنث'),intro:text('Many Urdu words come in pairs: one for a man or boy, one for a woman or girl.','कई उर्दू शब्द जोड़ों में आते हैं: एक पुरुष के लिए, एक स्त्री के लिए।','كثير من الكلمات الأردية تأتي أزواجًا: للمذكّر وللمؤنّث.','অনেক উর্দু শব্দ জোড়ায় আসে: পুরুষের জন্য একটি, নারীর জন্য একটি।','Muchas palabras urdu van en pares: una masculina y otra femenina.','بہت سے الفاظ جوڑوں میں آتے ہیں: ایک مذکر، ایک مؤنث۔'),source:from(5,'56'),items:[
  i('مرد، عورت','mard, aurat',text('man, woman','मर्द, औरत','رجل، امرأة','পুরুষ, নারী','hombre, mujer')),
  i('لڑکا، لڑکی','laṛkā, laṛkī',text('boy, girl','लड़का, लड़की','ولد، بنت','ছেলে, মেয়ে','niño, niña')),
  i('باپ، ماں','bāp, māñ',text('father, mother','बाप, माँ','أب، أمّ','বাবা, মা','padre, madre')),
  i('دادا، دادی','dādā, dādī',text('grandfather, grandmother (father’s side)','दादा, दादी','الجدّ، الجدّة (من جهة الأب)','দাদা, দাদি','abuelo, abuela (paternos)')),
  i('بھائی، بہن','bhāī, behen',text('brother, sister','भाई, बहन','أخ، أخت','ভাই, বোন','hermano, hermana')),
  i('راجہ، رانی','rāja, rānī',text('king, queen','राजा, रानी','ملك، ملكة','রাজা, রানি','rey, reina')),
 ]},
 {kind:'sentence',title:text('Gender changes the verb','लिंग से क्रिया बदलती है','الجنس يغيّر الفعل','লিঙ্গে ক্রিয়া বদলায়','El género cambia el verbo','تذکیر و تانیث'),intro:text('Listen to how the verb ending moves from ا to ی when the subject is female.','सुनें कि कर्ता स्त्री होने पर क्रिया का अंत ا से ی कैसे बनता है।','استمع كيف تتحوّل نهاية الفعل من ا إلى ی حين يكون الفاعل مؤنّثًا.','কর্তা স্ত্রীলিঙ্গ হলে ক্রিয়ার শেষ ا থেকে ی হয়, শুনুন।','Escucha cómo el final del verbo pasa de ا a ی cuando el sujeto es femenino.','سنیں کہ مؤنث کے ساتھ فعل کا آخر کیسے بدلتا ہے۔'),source:from(2,'63'),items:[
  i('لڑکا جاتا ہے، لڑکی جاتی ہے','laṛkā jātā hai, laṛkī jātī hai',text('The boy goes, the girl goes.','लड़का जाता है, लड़की जाती है।','الولد يذهب، البنت تذهب.','ছেলে যায়, মেয়ে যায়।','El niño va, la niña va.')),
  i('ابّا آئے تھے، امّی آئی تھیں','abbā āe the, ammī āī thīñ',text('Father had come, mother had come.','अब्बा आए थे, अम्मी आई थीं।','جاء الأب، جاءت الأم.','আব্বা এসেছিলেন, আম্মি এসেছিলেন।','Papá había venido, mamá había venido.')),
  i('راجا آئے گا، رانی آئے گی','rājā āegā, rānī āegī',text('The king will come, the queen will come.','राजा आएगा, रानी आएगी।','سيأتي الملك، ستأتي الملكة.','রাজা আসবে, রানি আসবে।','El rey vendrá, la reina vendrá.')),
  i('استاد اچھا ہے، استانی اچھی ہے','ustād achchhā hai, ustānī achchhī hai',text('The (male) teacher is good, the (female) teacher is good.','उस्ताद अच्छा है, उस्तानी अच्छी है।','الأستاذ جيّد، الأستاذة جيّدة.','শিক্ষক ভালো, শিক্ষিকা ভালো।','El maestro es bueno, la maestra es buena.')),
  i('مرغا پکڑا گیا، مرغی پکڑی گئی','murghā pakṛā gayā, murghī pakṛī gaī',text('The rooster was caught, the hen was caught.','मुर्ग़ा पकड़ा गया, मुर्ग़ी पकड़ी गई।','أُمسك الديك، أُمسكت الدجاجة.','মোরগ ধরা পড়ল, মুরগি ধরা পড়ল।','Atraparon al gallo, atraparon a la gallina.')),
 ]},
 {kind:'sentence',title:text('One and many','एक और अनेक','المفرد والجمع','এক ও অনেক','Uno y muchos','واحد و جمع'),intro:text('لڑکا becomes لڑکے, and لڑکی becomes لڑکیاں. After نے they become لڑکوں and لڑکیوں.','لڑکا से لڑکے और لڑکی से لڑکیاں बनता है। نے के साथ لڑکوں और لڑکیوں।','لڑکا تصبح لڑکے، ولڑکی تصبح لڑکیاں. وبعد «نے» تصبحان لڑکوں ولڑکیوں.','لڑکا থেকে لڑکے, لڑکی থেকে لڑکیاں। نے-এর পরে لڑکوں ও لڑکیوں।','لڑکا pasa a لڑکے y لڑکی a لڑکیاں. Tras نے se usan لڑکوں y لڑکیوں.','لڑکا سے لڑکے اور لڑکی سے لڑکیاں بنتا ہے۔'),source:from(5,'61'),items:[
  i('لڑکا کھانا کھاتا ہے','laṛkā khānā khātā hai',text('The boy eats food.','लड़का खाना खाता है।','الولد يأكل الطعام.','ছেলেটি খাবার খায়।','El niño come.')),
  i('لڑکے کھانا کھاتے ہیں','laṛke khānā khāte haiñ',text('The boys eat food.','लड़के खाना खाते हैं।','الأولاد يأكلون الطعام.','ছেলেরা খাবার খায়।','Los niños comen.')),
  i('لڑکوں نے کھانا کھایا','laṛkoñ ne khānā khāyā',text('The boys ate the food.','लड़कों ने खाना खाया।','أكل الأولاد الطعام.','ছেলেরা খাবার খেল।','Los niños comieron.')),
  i('لڑکی نے کھانا کھایا','laṛkī ne khānā khāyā',text('The girl ate the food.','लड़की ने खाना खाया।','أكلت البنت الطعام.','মেয়েটি খাবার খেল।','La niña comió.')),
  i('لڑکیاں کھانا کھاتی ہیں','laṛkiyāñ khānā khātī haiñ',text('The girls eat food.','लड़कियाँ खाना खाती हैं।','البنات يأكلن الطعام.','মেয়েরা খাবার খায়।','Las niñas comen.')),
  i('لڑکیوں نے کھانا کھایا','laṛkiyoñ ne khānā khāyā',text('The girls ate the food.','लड़कियों ने खाना खाया।','أكلت البنات الطعام.','মেয়েরা খাবার খেল।','Las niñas comieron.')),
 ]},
 {kind:'words',title:text('Plurals from Arabic','अरबी से आए बहुवचन','الجموع العربية','আরবি থেকে আসা বহুবচন','Plurales del árabe','عربی جمع'),intro:text('Some Urdu words borrowed from Arabic make their plural by changing shape inside the word.','अरबी से आए कुछ उर्दू शब्द बीच में रूप बदलकर बहुवचन बनाते हैं।','بعض الكلمات الأردية المأخوذة من العربية تُجمع جمع تكسير.','আরবি থেকে আসা কিছু উর্দু শব্দ ভেতরের রূপ বদলে বহুবচন হয়।','Algunas palabras tomadas del árabe forman el plural cambiando por dentro.','عربی سے آئے ہوئے کچھ الفاظ کی جمع شکل بدل کر بنتی ہے۔'),source:from(2,'65–66'),items:[
  i('استاد، اساتذہ','ustād, asātiza',text('teacher, teachers','उस्ताद, असातिज़ा (शिक्षक)','أستاذ، أساتذة','শিক্ষক, শিক্ষকগণ','maestro, maestros')),
  i('طالب علم، طلباء','tālib-e-ilm, tulabā',text('student, students','तालिब-ए-इल्म, तुलबा (छात्र)','طالب علم، طلبة','ছাত্র, ছাত্ররা','estudiante, estudiantes')),
  i('تصویر، تصاویر','tasvīr, tasāvīr',text('picture, pictures','तस्वीर, तसावीर','صورة، صور','ছবি, ছবিগুলো','imagen, imágenes')),
  i('سبب، اسباب','sabab, asbāb',text('reason, reasons','सबब, असबाब (कारण)','سبب، أسباب','কারণ, কারণসমূহ','motivo, motivos')),
  i('یوم، ایّام','yaum, ayyām',text('day, days','यौम, अय्याम (दिन)','يوم، أيام','দিন, দিনগুলো','día, días')),
  i('باب، ابواب','bāb, abvāb',text('chapter, chapters','बाब, अबवाब (अध्याय)','باب، أبواب','অধ্যায়, অধ্যায়গুলো','capítulo, capítulos')),
 ]},
 {kind:'sentence',title:text('Happening now','अभी हो रहा है','يحدث الآن','এখন ঘটছে','Ocurre ahora','زمانہ حال'),intro:text('رہا ہے, رہی ہے and رہے ہیں tell you an action is going on right now.','رہا ہے, رہی ہے और رہے ہیں बताते हैं कि काम अभी चल रहा है।','«رہا ہے» و«رہی ہے» و«رہے ہیں» تعني أنّ الفعل يجري الآن.','رہا ہے, رہی ہے, رہے ہیں মানে কাজটি এখন চলছে।','رہا ہے, رہی ہے y رہے ہیں indican que la acción ocurre ahora.','رہا ہے، رہی ہے اور رہے ہیں سے پتا چلتا ہے کہ کام جاری ہے۔'),source:from(5,'26'),items:[
  i('وہ ایک مرد لکھ رہا ہے','woh ek mard likh rahā hai',text('That man is writing.','वह एक मर्द लिख रहा है।','ذلك الرجل يكتب الآن.','লোকটি লিখছে।','Ese hombre está escribiendo.')),
  i('وہ ایک عورت لکھ رہی ہے','woh ek aurat likh rahī hai',text('That woman is writing.','वह एक औरत लिख रही है।','تلك المرأة تكتب الآن.','মহিলাটি লিখছে।','Esa mujer está escribiendo.')),
  i('وہ سب مرد لکھ رہے ہیں','woh sab mard likh rahe haiñ',text('All those men are writing.','वे सब मर्द लिख रहे हैं।','أولئك الرجال جميعًا يكتبون الآن.','ওই সব পুরুষ লিখছে।','Todos esos hombres están escribiendo.')),
  i('تم سب عورتیں لکھ رہی ہو','tum sab aurteñ likh rahī ho',text('All of you women are writing.','तुम सब औरतें लिख रही हो।','أنتنّ جميعًا تكتبن الآن.','তোমরা সব মহিলা লিখছ।','Todas ustedes están escribiendo.')),
 ]},
 {kind:'sentence',title:text('It happened','यह हो गया','حدث ذلك','ঘটে গেছে','Ya pasó','ماضی'),intro:text('In the past, a doer with نے stays the same: everyone simply لکھا (wrote).','भूतकाल में نے के साथ क्रिया नहीं बदलती: सबने बस لکھا (लिखा)।','في الماضي مع «نے» لا يتغيّر الفعل: الجميع «لکھا» (كتب).','অতীতে نے থাকলে ক্রিয়া বদলায় না: সবাই لکھا (লিখল)।','En pasado, con نے el verbo no cambia: todos لکھا (escribieron).','ماضی میں “نے” کے ساتھ فعل نہیں بدلتا۔'),source:from(5,'14'),items:[
  i('اس ایک مرد نے لکھا','us ek mard ne likhā',text('That one man wrote.','उस एक मर्द ने लिखा।','كتب ذلك الرجل.','ওই এক পুরুষ লিখল।','Ese hombre escribió.')),
  i('ان سب عورتوں نے لکھا','un sab aurtoñ ne likhā',text('All those women wrote.','उन सब औरतों ने लिखा।','كتبت أولئك النساء جميعًا.','ওই সব মহিলা লিখল।','Todas esas mujeres escribieron.')),
  i('تم دو مردوں نے لکھا','tum do mardoñ ne likhā',text('You two men wrote.','तुम दो मर्दों ने लिखा।','أنتما الرجلان كتبتما.','তোমরা দুই পুরুষ লিখলে।','Ustedes dos hombres escribieron.')),
  i('میں نے لکھا','main ne likhā',text('I wrote.','मैंने लिखा।','كتبتُ.','আমি লিখলাম।','Yo escribí.')),
 ]},
 {kind:'sentence',title:text('It will happen','यह होगा','سيحدث','ঘটবে','Pasará','مستقبل'),intro:text('گا, گی and گے at the end of a verb mean “will”.','क्रिया के अंत में گا, گی और گے का अर्थ है “गा/गी/गे”।','«گا» و«گی» و«گے» في آخر الفعل تعني المستقبل.','ক্রিয়ার শেষে گا, گی, گے মানে ভবিষ্যৎ।','گا, گی y گے al final del verbo indican futuro.','فعل کے آخر میں گا، گی اور گے آنے والے زمانے کو بتاتے ہیں۔'),source:from(5,'28'),items:[
  i('وہ ایک مرد لکھے گا','woh ek mard likhegā',text('That man will write.','वह एक मर्द लिखेगा।','سيكتب ذلك الرجل.','লোকটি লিখবে।','Ese hombre escribirá.')),
  i('وہ ایک عورت لکھے گی','woh ek aurat likhegī',text('That woman will write.','वह एक औरत लिखेगी।','ستكتب تلك المرأة.','মহিলাটি লিখবে।','Esa mujer escribirá.')),
  i('وہ سب مرد لکھیں گے','woh sab mard likheñge',text('All those men will write.','वे सब मर्द लिखेंगे।','سيكتب أولئك الرجال جميعًا.','ওই সব পুরুষ লিখবে।','Todos esos hombres escribirán.')),
  i('میں ایک عورت لکھوں گی','main ek aurat likhūñgī',text('I, a woman, will write.','मैं एक औरत लिखूँगी।','أنا امرأة وسأكتب.','আমি একজন নারী, লিখব।','Yo, una mujer, escribiré.')),
 ]},
 {kind:'words',title:text('Asking someone to do it','किसी से काम करवाना','الأمر','কাউকে কাজ করতে বলা','Pedir que lo hagan','فعل امر'),intro:text('The same command sounds plain with تو, friendly with تم and polite with آپ.','एक ही आदेश تو के साथ सीधा, تم के साथ दोस्ताना और آپ के साथ विनम्र लगता है।','الأمر نفسه يكون مباشرًا مع «تو»، وودّيًا مع «تم»، ومهذّبًا مع «آپ».','একই আদেশ تو-এর সাথে সরাসরি, تم-এর সাথে বন্ধুসুলভ, آپ-এর সাথে ভদ্র।','La misma orden es directa con تو, amistosa con تم y cortés con آپ.','ایک ہی حکم “تو” کے ساتھ سادہ، “تم” کے ساتھ دوستانہ اور “آپ” کے ساتھ مؤدبانہ ہوتا ہے۔'),source:from(5,'30'),items:[
  i('لکھ','likh',text('write! (very familiar)','लिख! (बहुत अनौपचारिक)','اكتب! (بلا كلفة)','লেখ! (খুব ঘরোয়া)','¡escribe! (muy familiar)')),
  i('پڑھ','paṛh',text('read! (very familiar)','पढ़! (बहुत अनौपचारिक)','اقرأ! (بلا كلفة)','পড়! (খুব ঘরোয়া)','¡lee! (muy familiar)')),
  i('تم کرو','tum karo',text('you do it (friendly)','तुम करो (दोस्ताना)','افعلْ أنت (ودّي)','তুমি করো (বন্ধুসুলভ)','hazlo tú (amistoso)')),
  i('آپ کریں','āp kareñ',text('please do it (respectful)','आप करें (आदरपूर्ण)','تفضّل افعلْ (باحترام)','আপনি করুন (সম্মানসূচক)','hágalo usted (respetuoso)')),
  i('آپ دونوں کریں','āp donoñ kareñ',text('please, both of you, do it','आप दोनों करें','تفضّلا كلاكما افعلا','আপনারা দুজন করুন','háganlo ustedes dos, por favor')),
 ]},
 {kind:'sentence',title:text('Used to','किया करता था','كان يفعل','করত','Solía','ماضی استمراری'),intro:text('کیا کرتا تھا describes something done again and again in the past.','کیا کرتا تھا अतीत में बार-बार होने वाले काम को बताता है।','«کیا کرتا تھا» يصف فعلًا تكرّر في الماضي.','کیا کرتا تھا অতীতে বারবার হওয়া কাজ বোঝায়।','کیا کرتا تھا describe algo que se hacía una y otra vez.','ماضی استمراری میں گزرے ہوئے زمانے میں کسی کام کے بار بار ہونے کا ذکر ہوتا ہے۔'),source:from(5,'23'),items:[
  i('زید اپنے بچپن میں روز اسکول جایا کرتا تھا۔','Zaid apne bachpan meñ roz iskūl jāyā kartā thā.',text('As a child, Zaid used to go to school every day.','ज़ैद अपने बचपन में रोज़ स्कूल जाया करता था।','كان زيد في طفولته يذهب إلى المدرسة كلّ يوم.','জায়েদ ছোটবেলায় রোজ স্কুলে যেত।','De niño, Zaid iba a la escuela todos los días.')),
  i('استاد اسے پڑھایا کرتا تھا۔','Ustād use paṛhāyā kartā thā.',text('The teacher used to teach him.','उस्ताद उसे पढ़ाया करता था।','كان الأستاذ يعلّمه.','শিক্ষক তাকে পড়াতেন।','El maestro solía enseñarle.')),
  i('وہ کاپی پر لکھا کرتا تھا۔','Woh kāpī par likhā kartā thā.',text('He used to write in his exercise book.','वह कॉपी पर लिखा करता था।','كان يكتب في دفتره.','সে খাতায় লিখত।','Solía escribir en su cuaderno.')),
  i('وہ ایک عورت لکھا کرتی تھی','woh ek aurat likhā kartī thī',text('That woman used to write.','वह एक औरत लिखा करती थी।','كانت تلك المرأة تكتب.','মহিলাটি লিখত।','Esa mujer solía escribir.')),
 ]},
 {kind:'words',title:text('Opposites','विलोम शब्द','الأضداد','বিপরীত শব্দ','Opuestos','متضاد الفاظ'),intro:text('Learn each word with its opposite, the way Urdu writers pair them.','हर शब्द को उसके विलोम के साथ सीखें।','تعلّم كلّ كلمة مع ضدّها.','প্রতিটি শব্দ তার বিপরীতের সঙ্গে শিখুন।','Aprende cada palabra con su opuesto.','ہر لفظ اس کے متضاد کے ساتھ سیکھیں۔'),source:from(2,'67'),items:[
  i('رنج، راحت','ranj, rāhat',text('sorrow, comfort','रंज, राहत (दुख, आराम)','حزن، راحة','দুঃখ, আরাম','pena, alivio')),
  i('خرید، فروخت','kharīd, farokht',text('buying, selling','ख़रीद, फ़रोख़्त','شراء، بيع','কেনা, বেচা','compra, venta')),
  i('نیک، بد','nek, bad',text('good, bad','नेक, बद','صالح، سيّئ','ভালো, মন্দ','bueno, malo')),
  i('آمد، رفت','āmad, raft',text('coming, going','आमद, रफ़्त (आना, जाना)','مجيء، ذهاب','আসা, যাওয়া','llegada, partida')),
  i('آغاز، انجام','āghāz, anjām',text('beginning, end','आग़ाज़, अंजाम (शुरुआत, अंत)','بداية، نهاية','শুরু, শেষ','comienzo, final')),
  i('اقرار، انکار','iqrār, inkār',text('agreeing, refusing','इक़रार, इनकार','إقرار، إنكار','স্বীকার, অস্বীকার','aceptar, negar')),
 ]},
];

// Stage 4 — reading and stories, quoted from Books 1 and 2.
const stories:Day[] = [
 {kind:'sentence',title:text('A little story','एक छोटी कहानी','قصة صغيرة','ছোট্ট গল্প','Una pequeña historia'),intro:text('Read a few lines together — you already know every word.','कुछ पंक्तियाँ साथ पढ़ें — हर शब्द आप जानते हैं।','اقرأ بضعة أسطر معًا — تعرف كل كلمة.','কয়েকটি লাইন একসঙ্গে পড়ুন — প্রতিটি শব্দ আপনি জানেন।','Lee unas líneas juntas: ya conoces cada palabra.'),items:[
  i('میرا نام علی ہے۔','Merā nām Ali hai.',text('My name is Ali.','मेरा नाम अली है।','اسمي علي.','আমার নাম আলি।','Me llamo Ali.')),
  i('یہ میرا گھر ہے۔','Yeh merā ghar hai.',text('This is my house.','यह मेरा घर है।','هذا بيتي.','এটি আমার বাড়ি।','Esta es mi casa.')),
  i('ہمارے گھر میں ایک بلی ہے۔','Hamāre ghar mein ek billī hai.',text('There is a cat in our house.','हमारे घर में एक बिल्ली है।','في بيتنا قطّة.','আমাদের বাড়িতে একটি বিড়াল আছে।','En nuestra casa hay un gato.')),
  i('ہم روز چائے پیتے ہیں۔','Ham roz chāy pīte hain.',text('We drink tea every day.','हम रोज़ चाय पीते हैं।','نشرب الشاي كل يوم.','আমরা প্রতিদিন চা খাই।','Bebemos té todos los días.')),
 ]},
 {kind:'sentence',title:text('My house','मेरा घर','بيتي','আমার বাড়ি','Mi casa','میرا گھر'),intro:text('Lines from a short reading about a home. Listen, then read along.','एक घर के बारे में छोटे पाठ की पंक्तियाँ। सुनें, फिर साथ पढ़ें।','أسطر من نصّ قصير عن بيت. استمع ثم اقرأ معه.','একটি বাড়ি নিয়ে ছোট পাঠের লাইন। শুনুন, তারপর সাথে পড়ুন।','Líneas de una lectura breve sobre una casa. Escucha y lee.','ایک گھر کے بارے میں سبق کے جملے۔ سنیں، پھر ساتھ پڑھیں۔'),source:from(2,'7'),items:[
  i('میرا ایک گھر ہے، جس میں سونے کے لئے تین کمرے ہیں۔','Merā ek ghar hai, jis meñ sone ke liye tīn kamre haiñ.',text('I have a house with three rooms for sleeping.','मेरा एक घर है, जिसमें सोने के लिए तीन कमरे हैं।','لي بيت فيه ثلاث غرف للنوم.','আমার একটি বাড়ি আছে, তাতে ঘুমানোর জন্য তিনটি ঘর।','Tengo una casa con tres dormitorios.')),
  i('ایک باورچی خانہ اور ایک غسل خانہ ہے۔','Ek bāwarchī-khāna aur ek ghusl-khāna hai.',text('There is a kitchen and a bathroom.','एक रसोईघर और एक ग़ुसलख़ाना है।','فيه مطبخ وحمّام.','একটি রান্নাঘর ও একটি গোসলখানা আছে।','Hay una cocina y un baño.')),
  i('اُس کے ساتھ ہی بیت الخلاء ہے۔','Us ke sāth hī bait-ul-khalā hai.',text('Right next to it is the toilet.','उसके साथ ही शौचालय है।','وبجانبه دورة المياه.','তার পাশেই শৌচাগার।','Justo al lado está el aseo.')),
  i('ایک بیٹھک ہے، جس میں ہم مہمانوں کو بٹھاتے ہیں۔','Ek baiṭhak hai, jis meñ ham mehmānoñ ko biṭhāte haiñ.',text('There is a sitting room where we seat our guests.','एक बैठक है, जिसमें हम मेहमानों को बिठाते हैं।','وفيه غرفة جلوس نُجلس فيها الضيوف.','একটি বৈঠকখানা আছে, যেখানে আমরা অতিথিদের বসাই।','Hay una sala donde sentamos a los invitados.')),
  i('باہر ایک برآمدہ ہے، جہاں ہم گرمیوں میں بیٹھتے ہیں۔','Bāhar ek barāmda hai, jahāñ ham garmiyoñ meñ baiṭhte haiñ.',text('Outside there is a veranda where we sit in summer.','बाहर एक बरामदा है, जहाँ हम गर्मियों में बैठते हैं।','وفي الخارج شرفة نجلس فيها صيفًا.','বাইরে একটি বারান্দা আছে, যেখানে আমরা গরমে বসি।','Fuera hay un porche donde nos sentamos en verano.')),
  i('میرا کمرہ علیحدہ ہے۔ اس میں ایک چارپائی ہے۔','Merā kamra alāhida hai. Is meñ ek chārpāī hai.',text('My room is separate. It has a woven bed in it.','मेरा कमरा अलग है। उसमें एक चारपाई है।','غرفتي منفصلة، وفيها سرير منسوج.','আমার ঘর আলাদা। তাতে একটি চারপাই আছে।','Mi cuarto es aparte. Tiene una cama tejida.')),
  i('اُس پر بستر بچھا ہوا ہوتا ہے۔','Us par bistar bichhā huā hotā hai.',text('Bedding is kept spread on it.','उस पर बिस्तर बिछा हुआ होता है।','وعليه فراش مفروش.','তার ওপর বিছানা পাতা থাকে।','Sobre ella siempre hay ropa de cama.')),
  i('کمرے کے ایک کونے میں میز اور کرسی رکھی ہوئی ہے جس پر بیٹھ کر میں پڑھتا ہوں۔','Kamre ke ek kone meñ mez aur kursī rakhī huī hai jis par baiṭh kar maiñ paṛhtā hūñ.',text('In one corner of the room are a table and chair, where I sit and study.','कमरे के एक कोने में मेज़ और कुर्सी रखी हुई है, जिस पर बैठकर मैं पढ़ता हूँ।','في زاوية الغرفة طاولة وكرسي، أجلس عليهما وأدرس.','ঘরের এক কোণে টেবিল আর চেয়ার রাখা, যেখানে বসে আমি পড়ি।','En un rincón del cuarto hay una mesa y una silla donde estudio.')),
  i('میرے کمرے میں ایک الماری ہے، جس میں بہت سے خانے ہیں۔','Mere kamre meñ ek almārī hai, jis meñ bahut se khāne haiñ.',text('In my room there is a cupboard with many shelves.','मेरे कमरे में एक अलमारी है, जिसमें बहुत से ख़ाने हैं।','في غرفتي خزانة فيها رفوف كثيرة.','আমার ঘরে একটি আলমারি আছে, তাতে অনেক তাক।','En mi cuarto hay un armario con muchos estantes.')),
  i('اُن میں میں اپنے کپڑے رکھتا ہوں، نیچے والے خانے میں کتابیں رکھتا ہوں۔','Un meñ maiñ apne kapṛe rakhtā hūñ, nīche wāle khāne meñ kitābeñ rakhtā hūñ.',text('I keep my clothes in them, and my books on the bottom shelf.','उनमें मैं अपने कपड़े रखता हूँ, नीचे वाले ख़ाने में किताबें रखता हूँ।','أضع فيها ملابسي، وأضع الكتب في الرف السفلي.','তাতে আমি জামাকাপড় রাখি, নিচের তাকে বই রাখি।','Ahí guardo mi ropa, y los libros en el estante de abajo.')),
  i('میرے گھر کے باہر ایک چھوٹا سا صحن ہے جہاں میں صبح صبح بیٹھتا ہوں۔','Mere ghar ke bāhar ek chhoṭā sā sehan hai jahāñ main subah subah baiṭhtā hūñ.',text('Outside my house is a small courtyard where I sit early in the morning.','मेरे घर के बाहर एक छोटा-सा आँगन है जहाँ मैं सुबह-सुबह बैठता हूँ।','خارج بيتي فناء صغير أجلس فيه في الصباح الباكر.','আমার বাড়ির বাইরে ছোট একটি উঠোন, যেখানে আমি ভোরে বসি।','Fuera de mi casa hay un patio pequeño donde me siento temprano.')),
  i('مکان کی چھت پر جانے کے لئے پختہ سیڑھیاں ہیں۔','Makān kī chhat par jāne ke liye pukhta sīṛhiyāñ haiñ.',text('There are solid stairs to go up to the roof.','मकान की छत पर जाने के लिए पक्की सीढ़ियाँ हैं।','وللصعود إلى السطح درج متين.','বাড়ির ছাদে যাওয়ার জন্য পাকা সিঁড়ি আছে।','Hay una escalera de obra para subir a la azotea.')),
  i('میں کبھی کبھی شام کے وقت چھت پر تازہ ہوا میں بیٹھتا ہوں جس سے مجھے بڑا لطف آتا ہے۔','Maiñ kabhī kabhī shām ke waqt chhat par tāza hawā meñ baiṭhtā hūñ jis se mujhe baṛā lutf ātā hai.',text('Sometimes in the evening I sit on the roof in the fresh air, which I really enjoy.','मैं कभी-कभी शाम के वक़्त छत पर ताज़ा हवा में बैठता हूँ, जिससे मुझे बड़ा मज़ा आता है।','أجلس أحيانًا في المساء على السطح في الهواء الطلق، فأستمتع كثيرًا.','মাঝে মাঝে সন্ধ্যায় ছাদে খোলা হাওয়ায় বসি, তাতে খুব ভালো লাগে।','A veces, al atardecer, me siento en la azotea al aire fresco, y lo disfruto mucho.')),
 ]},
 {kind:'sentence',title:text('The grapes are sour','अंगूर खट्टे हैं','العنب حامض','আঙুর টক','Las uvas están verdes','انگور کھٹّے ہیں'),intro:text('A fox, a tall vine and a famous saying. Read the whole story.','एक लोमड़ी, एक ऊँची बेल और एक मशहूर कहावत। पूरी कहानी पढ़ें।','ثعلبة وكرمة عالية ومثل مشهور. اقرأ القصة كلّها.','একটি শিয়াল, উঁচু লতা আর এক বিখ্যাত প্রবাদ। পুরো গল্পটি পড়ুন।','Una zorra, una parra alta y un dicho famoso. Lee toda la historia.','ایک لومڑی، انگور کی اونچی بیل اور ایک مشہور کہاوت۔'),source:from(1,'32'),items:[
  i('ایک لومڑی نے دیکھا کہ باغ میں انگور کی ایک بہت اونچی بیل ہے اور اُس پر انگور لگے ہوئے ہیں۔','Ek lomṛī ne dekhā ki bāgh meñ angūr kī ek bahut ūñchī bel hai aur us par angūr lage hue haiñ.',text('A fox saw a very tall grapevine in a garden, heavy with grapes.','एक लोमड़ी ने देखा कि बाग़ में अंगूर की एक बहुत ऊँची बेल है और उस पर अंगूर लगे हुए हैं।','رأت ثعلبة في بستان كرمة عالية جدًّا عليها عناقيد العنب.','একটি শিয়াল দেখল, বাগানে আঙুরের খুব উঁচু একটি লতা, তাতে আঙুর ঝুলছে।','Una zorra vio en un huerto una parra muy alta llena de uvas.')),
  i('لومڑی کے منہ میں پانی بھر آیا اور اُس نے بہت اُچھل کود کی، مگر انگوروں کے گچھے تک نہ پہنچ سکی۔','Lomṛī ke munh meñ pānī bhar āyā aur us ne bahut uchhal kūd kī, magar angūroñ ke guchchhe tak na pahuñch sakī.',text('Her mouth watered and she jumped and jumped, but could not reach the bunch.','लोमड़ी के मुँह में पानी भर आया और उसने बहुत उछल-कूद की, मगर गुच्छे तक न पहुँच सकी।','سال لعابها وقفزت كثيرًا، لكنها لم تبلغ العنقود.','শিয়ালের জিভে জল এল, অনেক লাফালাফি করল, কিন্তু থোকা পর্যন্ত পৌঁছাতে পারল না।','Se le hizo agua la boca y saltó mucho, pero no alcanzó el racimo.')),
  i('آخر تنگ آ کر کہنے لگی، چھوڑو یہ انگور کھٹے ہیں۔','Ākhir tang ā kar kahne lagī, chhoṛo yeh angūr khaṭṭe haiñ.',text('At last, fed up, she said: “Forget it, these grapes are sour.”','आख़िर तंग आकर कहने लगी, छोड़ो, ये अंगूर खट्टे हैं।','وأخيرًا ضجرت وقالت: دعك منها، هذا العنب حامض.','শেষে বিরক্ত হয়ে বলল, থাক, এই আঙুর টক।','Al final, harta, dijo: “Déjalo, estas uvas están verdes”.')),
  i('اس میں کوئی مزا نہیں ہے۔','Is meñ koī mazā nahīñ hai.',text('“They have no taste at all.”','इनमें कोई मज़ा नहीं है।','«لا طعم فيه».','এতে কোনো স্বাদ নেই।','“No saben a nada”.')),
  i('سچ ہے ہاتھ نہ پہنچا تو انگور کھٹے ہیں۔','Sach hai hāth na pahuñchā to angūr khaṭṭe haiñ.',text('It is true: when your hand can’t reach, the grapes are sour.','सच है, हाथ न पहुँचा तो अंगूर खट्टे हैं।','صدق من قال: إذا لم تصل اليد فالعنب حامض.','সত্যি, হাত না পৌঁছালে আঙুর টক।','Es verdad: si la mano no llega, las uvas están verdes.')),
 ]},
 {kind:'sentence',title:text('The clever fox','चालाक लोमड़ी','الثعلبة الذكية','চালাক শিয়াল','La zorra astuta','لومڑی کی ہوشیاری'),intro:text('A crow has bread and a fox has a plan. Who wins?','कौए के पास रोटी है और लोमड़ी के पास एक तरकीब। कौन जीतेगा?','مع الغراب خبز ومع الثعلبة حيلة. من يفوز؟','কাকের কাছে রুটি, শিয়ালের কাছে ফন্দি। কে জিতবে?','El cuervo tiene pan y la zorra un plan. ¿Quién gana?','کوّے کے پاس روٹی ہے اور لومڑی کے پاس ترکیب۔'),source:from(1,'34'),items:[
  i('ایک کوّا کہیں سے روٹی کا ٹکڑا لے آیا۔','Ek kawwā kahīñ se roṭī kā ṭukṛā le āyā.',text('A crow brought a piece of bread from somewhere.','एक कौआ कहीं से रोटी का टुकड़ा ले आया।','جاء غراب بقطعة خبز من مكان ما.','একটি কাক কোথা থেকে রুটির টুকরো নিয়ে এল।','Un cuervo trajo de algún sitio un trozo de pan.')),
  i('وہ اُسے اپنی چونچ میں پکڑ کر ایک درخت کی شاخ پر بیٹھا تھا۔','Woh use apnī chonch meñ pakaṛ kar ek darakht kī shākh par baiṭhā thā.',text('He sat on a branch of a tree, holding it in his beak.','वह उसे अपनी चोंच में पकड़कर एक पेड़ की डाल पर बैठा था।','جلس على غصن شجرة ممسكًا بها في منقاره.','সে ঠোঁটে ধরে গাছের ডালে বসে ছিল।','Estaba en la rama de un árbol, con el pan en el pico.')),
  i('اور اُسے کھانے ہی لگا تھا کہ ایک لومڑی آ گئی۔','Aur use khāne hī lagā thā ki ek lomṛī ā gaī.',text('He was just about to eat it when a fox came along.','और उसे खाने ही लगा था कि एक लोमड़ी आ गई।','وما إن همّ بأكله حتى جاءت ثعلبة.','সে খেতে যাবে, এমন সময় একটি শিয়াল এল।','Y justo iba a comérselo cuando llegó una zorra.')),
  i('وہ چاہتی تھی کہ کسی بھی طرح روٹی کا ٹکڑا کوّے سے چھین لے۔','Woh chāhtī thī ki kisī bhī tarah roṭī kā ṭukṛā kawwe se chhīn le.',text('She wanted to snatch the bread from the crow somehow.','वह चाहती थी कि किसी भी तरह रोटी का टुकड़ा कौए से छीन ले।','أرادت أن تنتزع الخبز من الغراب بأي طريقة.','সে চাইছিল যেভাবেই হোক কাকের কাছ থেকে রুটির টুকরো কেড়ে নেবে।','Quería quitarle el pan al cuervo como fuera.')),
  i('اُس نے عقل سے کام لیا اور کوّے سے کہنے لگی: اے کوّے تُو گانا بہت اچھا گاتا ہے۔ کوئی گیت سنا۔','Us ne aql se kām liyā aur kawwe se kahne lagī: ai kawwe, tū gānā bahut achchhā gātā hai. Koī gīt sunā.',text('The fox used her wits and said: “O crow, you sing so well. Sing me a song.”','उसने अक़्ल से काम लिया और कौए से कहने लगी: ऐ कौए, तू बहुत अच्छा गाता है। कोई गीत सुना।','استعملت عقلها وقالت: يا غراب، صوتك في الغناء جميل جدًّا، أسمعني أغنية.','সে বুদ্ধি খাটিয়ে বলল: ও কাক, তুই খুব ভালো গান গাস। একটা গান শোনা।','La zorra usó la cabeza y dijo: “Cuervo, cantas muy bien. Cántame algo”.')),
  i('کوّا گانے لگا اور جونہی اُس نے چونچ کھولی روٹی زمین پر گر پڑی۔','Kawwā gāne lagā aur jūñhī us ne chonch kholī roṭī zamīn par gir paṛī.',text('The crow began to sing, and the moment he opened his beak the bread fell to the ground.','कौआ गाने लगा और जैसे ही उसने चोंच खोली, रोटी ज़मीन पर गिर पड़ी।','بدأ الغراب يغنّي، وما إن فتح منقاره حتى سقط الخبز على الأرض.','কাক গাইতে শুরু করল, আর ঠোঁট খুলতেই রুটি মাটিতে পড়ে গেল।','El cuervo empezó a cantar y, al abrir el pico, el pan cayó al suelo.')),
  i('لومڑی نے جلدی سے وہ روٹی اُٹھا لی اور کہنے لگی: بس کر میں نے اپنا مقصد حاصل کر لیا۔','Lomṛī ne jaldī se woh roṭī uṭhā lī aur kahne lagī: bas kar, maiñ ne apnā maqsad hāsil kar liyā.',text('The fox quickly picked up the bread and said: “Stop now, I have got what I wanted.”','लोमड़ी ने जल्दी से वह रोटी उठा ली और कहने लगी: बस कर, मैंने अपना मक़सद हासिल कर लिया।','التقطت الثعلبة الخبز بسرعة وقالت: كفى، لقد نلتُ ما أردت.','শিয়াল তাড়াতাড়ি রুটিটা তুলে নিয়ে বলল: থাম, আমার কাজ হয়ে গেছে।','La zorra recogió el pan enseguida y dijo: “Basta, ya tengo lo que quería”.')),
  i('اب گانے کی کوئی ضرورت نہیں۔ ویسے بھی تیری آواز بہت بُری ہے جس کو سن کر میرے سر میں درد ہونے لگتا ہے۔','Ab gāne kī koī zarūrat nahīñ. Waise bhī terī āwāz bahut burī hai jis ko sun kar mere sar meñ dard hone lagtā hai.',text('“No need to sing any more. Your voice is awful anyway; it gives me a headache.”','अब गाने की कोई ज़रूरत नहीं। वैसे भी तेरी आवाज़ बहुत बुरी है, जिसे सुनकर मेरे सिर में दर्द होने लगता है।','«لا حاجة للغناء الآن. ثم إن صوتك قبيح جدًّا، يصيبني بالصداع».','এখন আর গানের দরকার নেই। এমনিতেও তোর গলা খুব খারাপ, শুনলে আমার মাথা ধরে।','“Ya no hace falta cantar. Además, tu voz es horrible; me da dolor de cabeza”.')),
  i('اس کہانی سے یہ نتیجہ نکلتا ہے کہ کوئی کام، یا فیصلہ کرنے سے پہلے اپنی عقل استعمال کرنی چاہئے۔','Is kahānī se yeh natīja nikaltā hai ki koī kām, yā faisla karne se pahle apnī aql istemāl karnī chāhiye.',text('The lesson: think for yourself before you act or decide.','इस कहानी से यह नतीजा निकलता है कि कोई काम या फ़ैसला करने से पहले अपनी अक़्ल इस्तेमाल करनी चाहिए।','العبرة: استعمل عقلك قبل أن تعمل أو تقرّر.','এই গল্পের শিক্ষা: কোনো কাজ বা সিদ্ধান্তের আগে নিজের বুদ্ধি খাটাও।','La moraleja: piensa antes de actuar o decidir.')),
  i('دوسروں کی باتوں میں نہیں آنا چاہئے۔','Dūsroñ kī bātoñ meñ nahīñ ānā chāhiye.',text('Don’t be taken in by flattery.','दूसरों की बातों में नहीं आना चाहिए।','لا تنخدع بكلام الآخرين.','অন্যের কথায় ভুলো না।','No te dejes engañar por palabras ajenas.')),
 ]},
 {kind:'sentence',title:text('The price of a lie','झूठ की सज़ा','عقاب الكذب','মিথ্যার শাস্তি','El castigo de la mentira','جھوٹ کی سزا'),intro:text('A shepherd boy plays a joke on his village. Read the whole story.','एक चरवाहा लड़का गाँव वालों से मज़ाक़ करता है। पूरी कहानी पढ़ें।','راعٍ صغير يمزح مع أهل قريته. اقرأ القصة كاملة.','এক রাখাল ছেলে গ্রামের লোকদের সাথে মজা করে। পুরো গল্পটি পড়ুন।','Un pastorcillo le gasta una broma a su pueblo. Lee la historia completa.','ایک چرواہا لڑکا گاؤں والوں سے مذاق کرتا ہے۔'),source:from(2,'10'),items:[
  i('ایک لڑکا جنگل میں بکریاں چرایا کرتا تھا۔','Ek laṛkā jangal meñ bakriyāñ charāyā kartā thā.',text('A boy used to graze goats in the forest.','एक लड़का जंगल में बकरियाँ चराया करता था।','كان ولد يرعى الماعز في الغابة.','একটি ছেলে বনে ছাগল চরাত।','Un niño solía pastorear cabras en el bosque.')),
  i('ایک دن اُسے خیال آیا کہ گاؤں والوں سے مذاق کیا جائے۔','Ek din use khayāl āyā ki gāoñ wāloñ se mazāq kiyā jāe.',text('One day he thought he would play a joke on the villagers.','एक दिन उसे ख़याल आया कि गाँव वालों से मज़ाक़ किया जाए।','وذات يوم خطر له أن يمازح أهل القرية.','একদিন তার মনে হলো গ্রামের লোকদের সাথে মজা করা যাক।','Un día se le ocurrió gastar una broma a la gente del pueblo.')),
  i('وہ ایک اونچے ٹیلے پر چڑھ گیا اور شور مچانے لگا کہ شیر آیا شیر آیا۔','Woh ek ūñche ṭīle par chaṛh gayā aur shor machāne lagā ki sher āyā, sher āyā.',text('He climbed a high mound and shouted, “A lion is coming! A lion is coming!”','वह एक ऊँचे टीले पर चढ़ गया और शोर मचाने लगा कि शेर आया, शेर आया।','صعد تلًّا عاليًا وأخذ يصيح: جاء الأسد! جاء الأسد!','সে উঁচু টিলায় উঠে চেঁচাতে লাগল, বাঘ এল, বাঘ এল!','Subió a una loma y gritó: “¡Viene el león! ¡Viene el león!”')),
  i('گاؤں والے بندوقیں، نیزے، تیر کمان اور لاٹھیاں لے کر دوڑے۔','Gāoñ wāle bandūqeñ, neze, tīr-kamān aur lāṭhiyāñ le kar dauṛe.',text('The villagers came running with guns, spears, bows and sticks.','गाँव वाले बंदूक़ें, भाले, तीर-कमान और लाठियाँ लेकर दौड़े।','ركض أهل القرية بالبنادق والرماح والأقواس والعصيّ.','গ্রামের লোকেরা বন্দুক, বর্শা, তীর-ধনুক আর লাঠি নিয়ে ছুটে এল।','La gente del pueblo corrió con escopetas, lanzas, arcos y palos.')),
  i('جب وہ لڑکے کے پاس پہنچے تو دیکھا کہ لڑکا ہنس رہا ہے۔','Jab woh laṛke ke pās pahuñche to dekhā ki laṛkā hañs rahā hai.',text('When they reached the boy, they saw he was laughing.','जब वे लड़के के पास पहुँचे तो देखा कि लड़का हँस रहा है।','ولمّا وصلوا إلى الولد رأوه يضحك.','ছেলেটির কাছে পৌঁছে তারা দেখল সে হাসছে।','Cuando llegaron junto al niño, vieron que se reía.')),
  i('گاؤں والوں نے پوچھا شیر کہاں ہے؟','Gāoñ wāloñ ne pūchhā sher kahāñ hai?',text('The villagers asked, “Where is the lion?”','गाँव वालों ने पूछा, शेर कहाँ है?','سأل أهل القرية: أين الأسد؟','গ্রামের লোকেরা জিজ্ঞেস করল, বাঘ কোথায়?','La gente preguntó: “¿Dónde está el león?”')),
  i('لڑکے نے جواب دیا میں تو مذاق کر رہا تھا۔','Laṛke ne jawāb diyā, main to mazāq kar rahā thā.',text('The boy answered, “I was only joking.”','लड़के ने जवाब दिया, मैं तो मज़ाक़ कर रहा था।','أجاب الولد: كنتُ أمزح فقط.','ছেলেটি বলল, আমি তো মজা করছিলাম।','El niño respondió: “Solo era una broma”.')),
  i('گاؤں والے اُس پر بہت ناراض ہوئے اور چلے گئے۔','Gāoñ wāle us par bahut nārāz hue aur chale gae.',text('The villagers were very angry with him and went away.','गाँव वाले उस पर बहुत नाराज़ हुए और चले गए।','غضب منه أهل القرية كثيرًا وانصرفوا.','গ্রামের লোকেরা তার ওপর খুব রেগে চলে গেল।','La gente se enfadó mucho con él y se marchó.')),
  i('چند دنوں بعد حقیقت میں شیر آ گیا۔','Chand dinoñ bād haqīqat meñ sher ā gayā.',text('A few days later, a lion really came.','कुछ दिनों बाद सचमुच शेर आ गया।','وبعد أيام جاء الأسد حقًّا.','কয়েক দিন পর সত্যিই বাঘ এল।','Pocos días después, el león vino de verdad.')),
  i('لڑکا چیخنے چلّانے اور شور مچانے لگا مگر گاؤں والوں نے اُس کی طرف توجہ نہ دی اور کہا کہ یہ پہلے کی طرح آج بھی جھوٹ بول رہا ہوگا، اور کوئی بھی اُس کی مدد کے لئے نہیں پہنچا۔','Laṛkā chīkhne chillāne aur shor machāne lagā magar gāoñ wāloñ ne us kī taraf tawajjuh na dī aur kahā ki yeh pahle kī tarah āj bhī jhūṭ bol rahā hogā, aur koī bhī us kī madad ke liye nahīñ pahuñchā.',text('The boy screamed and shouted, but the villagers paid no attention. They said he must be lying again, like before, and nobody came to help him.','लड़का चीख़ने-चिल्लाने और शोर मचाने लगा, मगर गाँव वालों ने उसकी तरफ़ ध्यान न दिया और कहा कि यह पहले की तरह आज भी झूठ बोल रहा होगा, और कोई भी उसकी मदद को नहीं पहुँचा।','أخذ الولد يصرخ ويستغيث، لكن أهل القرية لم يلتفتوا إليه وقالوا إنه يكذب اليوم كما كذب من قبل، فلم يأتِ أحد لنجدته.','ছেলেটি চিৎকার-চেঁচামেচি করতে লাগল, কিন্তু গ্রামের লোকেরা কান দিল না; বলল, আগের মতো আজও মিথ্যা বলছে। কেউ তাকে সাহায্য করতে এল না।','El niño empezó a gritar y pedir ayuda, pero la gente no le hizo caso: dijeron que mentía otra vez, como antes, y nadie fue a ayudarle.')),
  i('شیر اُس کی بکری اُٹھا کر لے گیا اور اُسے بھی زخمی کر گیا۔','Sher us kī bakrī uṭhā kar le gayā aur use bhī zakhmī kar gayā.',text('The lion carried off his goat and wounded him too.','शेर उसकी बकरी उठाकर ले गया और उसे भी ज़ख़्मी कर गया।','حمل الأسد عنزته وجرحه هو أيضًا.','বাঘ তার ছাগল তুলে নিয়ে গেল, আর তাকেও আহত করল।','El león se llevó su cabra y a él también lo hirió.')),
  i('لڑکے کو جھوٹ بولنے کی وجہ سے بہت نقصان ہوا۔','Laṛke ko jhūṭ bolne kī wajah se bahut nuqsān huā.',text('Because he had lied, the boy lost a great deal.','झूठ बोलने की वजह से लड़के का बहुत नुक़सान हुआ।','خسر الولد كثيرًا بسبب كذبه.','মিথ্যা বলার কারণে ছেলেটির অনেক ক্ষতি হলো।','Por haber mentido, el niño perdió mucho.')),
  i('اس کہانی سے یہ سبق ملتا ہے کہ مذاق سے بھی جھوٹ نہیں بولنا چاہئے ورنہ بہت بڑا نقصان اُٹھانا پڑ سکتا ہے۔','Is kahānī se yeh sabaq miltā hai ki mazāq se bhī jhūṭ nahīñ bolnā chāhiye warna bahut baṛā nuqsān uṭhānā paṛ saktā hai.',text('The lesson: never lie, even as a joke, or you may pay a heavy price.','इस कहानी से यह सबक़ मिलता है कि मज़ाक़ में भी झूठ नहीं बोलना चाहिए, वरना बहुत बड़ा नुक़सान उठाना पड़ सकता है।','العبرة: لا تكذب ولو مازحًا، وإلا فقد تخسر خسارة كبيرة.','শিক্ষা: মজা করেও মিথ্যা বলো না, নইলে বড় ক্ষতি হতে পারে।','La moraleja: no mientas ni en broma, o podrías pagarlo caro.')),
 ]},
 {kind:'sentence',title:text('The crow’s plan','कौए की तदबीर','حيلة الغراب','কাকের বুদ্ধি','El plan del cuervo','کوّے کی تدبیر'),intro:text('A thirsty crow, a bucket and a handful of pebbles. Read the whole story.','प्यासा कौआ, एक बाल्टी और मुट्ठी भर कंकड़। पूरी कहानी पढ़ें।','غراب عطشان ودلو وحفنة من الحصى. اقرأ القصة كاملة.','তৃষ্ণার্ত কাক, একটি বালতি আর এক মুঠো নুড়ি। পুরো গল্পটি পড়ুন।','Un cuervo sediento, un cubo y unos guijarros. Lee la historia completa.','ایک پیاسا کوّا، ایک بالٹی اور چند کنکریاں۔'),source:from(2,'12'),items:[
  i('ایک کوّا گرمی کے موسم میں بہت پیاسا تھا۔','Ek kawwā garmī ke mausam meñ bahut piyāsā thā.',text('In the hot season, a crow was very thirsty.','गर्मी के मौसम में एक कौआ बहुत प्यासा था।','في فصل الحرّ كان غراب عطشان جدًّا.','গরমের মৌসুমে একটি কাক খুব তৃষ্ণার্ত ছিল।','En la estación calurosa, un cuervo tenía mucha sed.')),
  i('جنگل میں ہر طرف پانی تلاش کیا۔ مگر کہیں نہ ملا۔','Jangal meñ har taraf pānī talāsh kiyā. Magar kahīñ na milā.',text('He looked for water all over the forest, but found none.','जंगल में हर तरफ़ पानी ढूँढा, मगर कहीं न मिला।','بحث عن الماء في كلّ أنحاء الغابة فلم يجده.','বনে চারদিকে পানি খুঁজল, কিন্তু কোথাও পেল না।','Buscó agua por todo el bosque, pero no encontró.')),
  i('آخر وہ ایک گاؤں کی طرف آیا۔ اور ایک گھر کی مُنڈیر پر بیٹھ کر اِدھر اُدھر نظر دوڑانے لگا۔','Ākhir woh ek gāoñ kī taraf āyā. Aur ek ghar kī munḍer par baiṭh kar idhar udhar nazar dauṛāne lagā.',text('At last he came to a village, sat on the edge of a roof and looked all around.','आख़िर वह एक गाँव की तरफ़ आया और एक घर की मुंडेर पर बैठकर इधर-उधर नज़र दौड़ाने लगा।','وأخيرًا جاء إلى قرية، وجلس على حافة سطح بيت يتلفّت هنا وهناك.','শেষে সে একটি গ্রামে এল, আর এক বাড়ির কার্নিশে বসে এদিক-ওদিক তাকাতে লাগল।','Al fin llegó a un pueblo, se posó en el borde de un tejado y miró a todos lados.')),
  i('اُس نے دیکھا کہ ایک بالٹی میں تھوڑا سا پانی ہے۔','Us ne dekhā ki ek bālṭī meñ thoṛā sā pānī hai.',text('He saw a little water in a bucket.','उसने देखा कि एक बाल्टी में थोड़ा-सा पानी है।','رأى قليلًا من الماء في دلو.','সে দেখল একটি বালতিতে অল্প পানি আছে।','Vio que en un cubo había un poco de agua.')),
  i('وہ بالٹی کے پاس آیا مگر اُس کی چونچ پانی تک نہیں پہنچتی تھی۔','Woh bālṭī ke pās āyā magar us kī chonch pānī tak nahīñ pahuñchtī thī.',text('He came to the bucket, but his beak could not reach the water.','वह बाल्टी के पास आया मगर उसकी चोंच पानी तक नहीं पहुँचती थी।','اقترب من الدلو لكن منقاره لم يبلغ الماء.','সে বালতির কাছে এল, কিন্তু তার ঠোঁট পানি পর্যন্ত পৌঁছাল না।','Se acercó al cubo, pero su pico no llegaba al agua.')),
  i('اس مشکل کو حل کرنے کے لئے اُس نے اپنے دماغ پر بہت زور دیا۔','Is mushkil ko hal karne ke liye us ne apne dimāgh par bahut zor diyā.',text('To solve this problem, he thought very hard.','इस मुश्किल को हल करने के लिए उसने अपने दिमाग़ पर बहुत ज़ोर दिया।','ولحلّ هذه المشكلة أعمل فكره كثيرًا.','এই সমস্যার সমাধানে সে খুব ভাবল।','Para resolver el problema, pensó mucho.')),
  i('اُس نے دیکھا کہ بالٹی کے قریب کچھ کنکریاں پڑی ہوئی ہیں۔','Us ne dekhā ki bālṭī ke qarīb kuchh kankariyāñ paṛī huī haiñ.',text('He saw some pebbles lying near the bucket.','उसने देखा कि बाल्टी के क़रीब कुछ कंकड़ियाँ पड़ी हुई हैं।','رأى بعض الحصى بقرب الدلو.','সে দেখল বালতির কাছে কিছু নুড়ি পড়ে আছে।','Vio unos guijarros junto al cubo.')),
  i('اُس کے ذہن میں یہ تدبیر آئی کہ ان کنکریوں کو بالٹی میں ڈالا جائے۔','Us ke zehn meñ yeh tadbīr āī ki in kankariyoñ ko bālṭī meñ ḍālā jāe.',text('An idea came to him: drop these pebbles into the bucket.','उसके ज़ेहन में यह तरकीब आई कि इन कंकड़ियों को बाल्टी में डाला जाए।','خطرت له فكرة: أن يُلقي هذه الحصى في الدلو.','তার মাথায় বুদ্ধি এল, এই নুড়িগুলো বালতিতে ফেলা যাক।','Se le ocurrió una idea: echar los guijarros en el cubo.')),
  i('چنانچہ وہ ایک ایک کنکری بالٹی میں ڈالنے لگا۔','Chunāñche woh ek ek kankarī bālṭī meñ ḍālne lagā.',text('So he began dropping pebbles into the bucket, one by one.','चुनांचे वह एक-एक कंकड़ी बाल्टी में डालने लगा।','فأخذ يُلقي الحصى في الدلو واحدة واحدة.','তাই সে একটা একটা করে নুড়ি বালতিতে ফেলতে লাগল।','Así que empezó a echar guijarros en el cubo, uno a uno.')),
  i('پانی کی سطح اونچی ہونے لگی۔','Pānī kī sateh ūñchī hone lagī.',text('The water level began to rise.','पानी की सतह ऊँची होने लगी।','بدأ مستوى الماء يرتفع.','পানির স্তর উঁচু হতে লাগল।','El nivel del agua empezó a subir.')),
  i('آخر اتنی اونچی ہوگئی کہ کوّے کی چونچ پانی تک پہنچ گئی اور کوّے نے سیر ہو کر پانی پیا۔','Ākhir itnī ūñchī ho gaī ki kawwe kī chonch pānī tak pahuñch gaī aur kawwe ne ser ho kar pānī piyā.',text('At last it rose so high that the crow’s beak reached the water, and he drank his fill.','आख़िर इतनी ऊँची हो गई कि कौए की चोंच पानी तक पहुँच गई और कौए ने जी भरकर पानी पिया।','وأخيرًا ارتفع حتى بلغه منقار الغراب، فشرب حتى ارتوى.','শেষে পানি এত উঁচু হলো যে কাকের ঠোঁট পানিতে পৌঁছাল, আর সে তৃপ্তি ভরে পানি খেল।','Al fin subió tanto que el pico del cuervo llegó al agua, y bebió hasta saciarse.')),
  i('مذکورہ کہانی ہمیں یہ سکھاتی ہے کہ خدانخواستہ اگر انسان کسی مشکل میں مبتلاء ہوجائے تو اُسے ہمت نہیں ہارنی چاہئے بلکہ اس مشکل کے حل کے لئے کوئی نہ کوئی تدبیر سوچنی چاہئے۔','Mazkūra kahānī hameñ yeh sikhātī hai ki khudā-na-khwāsta agar insān kisī mushkil meñ mubtalā ho jāe to use himmat nahīñ hārnī chāhiye balki is mushkil ke hal ke liye koī na koī tadbīr sochnī chāhiye.',text('The lesson: if you ever face a problem, don’t lose heart; think of a way to solve it.','यह कहानी सिखाती है कि अगर इंसान किसी मुश्किल में पड़ जाए तो हिम्मत नहीं हारनी चाहिए, बल्कि उसे हल करने की कोई न कोई तरकीब सोचनी चाहिए।','تعلّمنا القصة: إذا وقعتَ في مشكلة فلا تفقد عزيمتك، بل فكّر في حيلة لحلّها.','গল্পের শিক্ষা: বিপদে পড়লে হাল ছেড়ো না, সমাধানের কোনো না কোনো উপায় ভাবো।','La moraleja: si tienes un problema, no te rindas; busca la manera de resolverlo.')),
 ]},
 {kind:'sentence',title:text('The tortoise and the hare','कछुआ और ख़रगोश','السلحفاة والأرنب','কচ্ছপ ও খরগোশ','La tortuga y la liebre','کچھوے اور خرگوش کا مقابلہ'),intro:text('A race to a tree three miles away. Read the whole story.','तीन मील दूर एक पेड़ तक की दौड़। पूरी कहानी पढ़ें।','سباق إلى شجرة على بعد ثلاثة أميال. اقرأ القصة كاملة.','তিন মাইল দূরের গাছ পর্যন্ত দৌড়। পুরো গল্পটি পড়ুন।','Una carrera hasta un árbol a tres millas. Lee la historia completa.','تین میل دور ایک درخت تک دوڑ کا مقابلہ۔'),source:from(2,'39'),items:[
  i('ایک کچھوے اور خرگوش میں یہ شرط طے پائی کہ یہاں سے تین میل دور ایک درخت ہے، ہم دونوں اُس کی طرف دوڑ لگاتے ہیں۔','Ek kachhwe aur khargosh meñ yeh shart tai pāī ki yahāñ se tīn mīl dūr ek darakht hai, ham donoñ us kī taraf dauṛ lagāte haiñ.',text('A tortoise and a hare agreed to race to a tree three miles away.','एक कछुए और ख़रगोश में यह शर्त तय हुई कि यहाँ से तीन मील दूर एक पेड़ है, हम दोनों उसकी तरफ़ दौड़ लगाते हैं।','اتّفقت سلحفاة وأرنب على سباق إلى شجرة على بعد ثلاثة أميال.','কচ্ছপ আর খরগোশ বাজি ধরল, তিন মাইল দূরের গাছ পর্যন্ত দৌড়াবে।','Una tortuga y una liebre apostaron una carrera hasta un árbol a tres millas.')),
  i('جو پہلے پہنچے گا وہ جیتے گا، دوسرا ہار جائے گا، اور اسے جیتنے والے کو انعام دینا ہوگا۔','Jo pahle pahuñchegā woh jītegā, dūsrā hār jāegā, aur use jītne wāle ko in‘ām denā hogā.',text('Whoever got there first would win; the loser would have to give the winner a prize.','जो पहले पहुँचेगा वह जीतेगा, दूसरा हार जाएगा, और उसे जीतने वाले को इनाम देना होगा।','من يصل أولًا يفوز، ويخسر الآخر وعليه أن يعطي الفائز جائزة.','যে আগে পৌঁছাবে সে জিতবে, অন্যজন হারবে, আর তাকে বিজয়ীকে পুরস্কার দিতে হবে।','Quien llegara primero ganaría; el otro perdería y tendría que darle un premio al ganador.')),
  i('کچھوا شرط طے پاتے ہی اُس درخت کی طرف رینگتے ہوئے چل پڑا۔','Kachhwā shart tai pāte hī us darakht kī taraf reñgte hue chal paṛā.',text('As soon as the bet was made, the tortoise set off crawling towards the tree.','शर्त तय होते ही कछुआ उस पेड़ की तरफ़ रेंगता हुआ चल पड़ा।','ما إن تمّ الاتفاق حتى انطلقت السلحفاة تزحف نحو الشجرة.','বাজি ঠিক হতেই কচ্ছপ গাছের দিকে হামাগুড়ি দিয়ে রওনা দিল।','En cuanto cerraron la apuesta, la tortuga echó a andar despacito hacia el árbol.')),
  i('خرگوش نے سوچا کہ میں بہت تیز دوڑ سکتا ہوں، ابھی تھوڑی دیر سو لیتا ہوں اور پھر اُٹھ کر دوڑ لگاؤں گا اور کچھوے سے پہلے درخت تک پہنچ جاؤں گا۔','Khargosh ne sochā ki maiñ bahut tez dauṛ saktā hūñ, abhī thoṛī der so letā hūñ aur phir uṭh kar dauṛ lagāūñgā aur kachhwe se pahle darakht tak pahuñch jāūñgā.',text('The hare thought: “I can run very fast. I’ll sleep a little now, then get up, run, and reach the tree before the tortoise.”','ख़रगोश ने सोचा कि मैं बहुत तेज़ दौड़ सकता हूँ, अभी थोड़ी देर सो लेता हूँ, फिर उठकर दौड़ लगाऊँगा और कछुए से पहले पेड़ तक पहुँच जाऊँगा।','فكّر الأرنب: أنا سريع جدًّا، سأنام قليلًا ثم أنهض وأركض وأصل إلى الشجرة قبل السلحفاة.','খরগোশ ভাবল, আমি খুব জোরে দৌড়াতে পারি; এখন একটু ঘুমিয়ে নিই, তারপর উঠে দৌড়ে কচ্ছপের আগেই গাছে পৌঁছে যাব।','La liebre pensó: “Corro muy rápido. Dormiré un rato, luego correré y llegaré al árbol antes que la tortuga”.')),
  i('وہ ایسا سویا کہ صبح کے وقت آنکھ کھلی۔','Woh aisā soyā ki subah ke waqt āñkh khulī.',text('He slept so deeply that he woke only in the morning.','वह ऐसा सोया कि सुबह के वक़्त आँख खुली।','نام نومًا عميقًا فلم يستيقظ إلا في الصباح.','সে এমন ঘুমাল যে সকালে চোখ খুলল।','Durmió tanto que despertó por la mañana.')),
  i('دوڑ کر درخت کے پاس پہنچا تو دیکھا کہ کچھوا وہاں اپنی جیت کا اعلان اور خرگوش سے انعام کا مطالبہ کر رہا تھا۔','Dauṛ kar darakht ke pās pahuñchā to dekhā ki kachhwā wahāñ apnī jīt kā e‘lān aur khargosh se in‘ām kā mutālaba kar rahā thā.',text('He ran to the tree and found the tortoise already there, announcing his win and asking the hare for the prize.','दौड़कर पेड़ के पास पहुँचा तो देखा कि कछुआ वहाँ अपनी जीत का ऐलान और ख़रगोश से इनाम की माँग कर रहा था।','ركض إلى الشجرة فوجد السلحفاة هناك تعلن فوزها وتطالب الأرنب بالجائزة.','দৌড়ে গাছের কাছে পৌঁছে দেখল, কচ্ছপ সেখানে নিজের জয়ের ঘোষণা করছে আর খরগোশের কাছে পুরস্কার চাইছে।','Corrió hasta el árbol y vio que la tortuga ya estaba allí, anunciando su victoria y pidiéndole el premio.')),
  i('اس کہانی سے ہمیں یہ سبق ملتا ہے کہ جو اپنی منزلِ مقصود کی طرف چل پڑتا ہے خواہ وہ آہستہ آہستہ ہی چلے، مگر مسلسل چلتا جائے تو وہ اپنی منزل پر پہنچ جاتا ہے۔','Is kahānī se hameñ yeh sabaq miltā hai ki jo apnī manzil-e-maqsūd kī taraf chal paṛtā hai, khwāh woh āhista āhista hī chale, magar musalsal chaltā jāe to woh apnī manzil par pahuñch jātā hai.',text('The lesson: whoever sets out for a goal and keeps going, however slowly, reaches it.','इस कहानी से सबक़ मिलता है कि जो अपनी मंज़िल की ओर चल पड़ता है, चाहे धीरे-धीरे चले, मगर लगातार चलता रहे, तो मंज़िल पर पहुँच जाता है।','العبرة: من يسير نحو هدفه ويواصل ولو ببطء يبلغه.','শিক্ষা: যে লক্ষ্যের দিকে চলে, ধীরে হলেও থামে না, সে পৌঁছে যায়।','La moraleja: quien avanza hacia su meta sin parar, aunque despacio, llega.')),
 ]},
];

// Stage 5 — idioms, proverbs and punctuation.
const expression:Day[] = [
 {kind:'words',title:text('Idioms','मुहावरे','التعابير الاصطلاحية','বাগধারা','Modismos','محاورے'),intro:text('An idiom means more than its words. Guess first, then reveal the meaning.','मुहावरे का अर्थ शब्दों से बढ़कर होता है। पहले अंदाज़ा लगाएँ, फिर अर्थ देखें।','للتعبير الاصطلاحي معنى أبعد من كلماته. خمّن أولًا ثم اكشف المعنى.','বাগধারার অর্থ শব্দের চেয়ে বেশি। আগে আন্দাজ করুন, তারপর অর্থ দেখুন।','Un modismo dice más que sus palabras. Adivina y luego descubre el significado.','محاورے کا مطلب اس کے لفظوں سے بڑھ کر ہوتا ہے۔'),source:from(2,'62'),items:[
  i('آپے سے باہر ہونا','āpe se bāhar honā',text('to lose your temper (literally: to be outside yourself)','आपे से बाहर होना: बहुत ग़ुस्सा होना','أن يخرج عن طوره: أن يغضب جدًّا','আপে সে বাহার হোনা: খুব রেগে যাওয়া','perder los estribos (literal: salirse de sí)')),
  i('آٹے میں نمک ہونا','āṭe meñ namak honā',text('to be very little (literally: salt in the flour)','आटे में नमक होना: बहुत कम होना','كالملح في الدقيق: قليل جدًّا','আটায় নুন: খুব অল্প','ser muy poco (literal: sal en la harina)')),
  i('آسمان سے باتیں کرنا','āsmān se bāteñ karnā',text('to be very tall (literally: to talk with the sky)','आसमान से बातें करना: बहुत ऊँचा होना','يحادث السماء: شاهق الارتفاع','আকাশের সঙ্গে কথা বলা: খুব উঁচু হওয়া','ser altísimo (literal: hablar con el cielo)')),
  i('آسمان سر پر اٹھانا','āsmān sar par uṭhānā',text('to make a huge noise (literally: to lift the sky onto your head)','आसमान सिर पर उठाना: बहुत शोर करना','يرفع السماء على رأسه: يُحدث ضجّة كبيرة','আকাশ মাথায় তোলা: খুব হইচই করা','armar un gran alboroto (literal: alzar el cielo)')),
  i('باغ باغ ہونا','bāgh bāgh honā',text('to be overjoyed (literally: to become a garden)','बाग़-बाग़ होना: बहुत ख़ुश होना','يصير بستانًا: يفرح فرحًا شديدًا','বাগ বাগ হওয়া: খুব খুশি হওয়া','estar feliz (literal: volverse jardín)')),
  i('سبز باغ دکھانا','sabz bāgh dikhānā',text('to deceive with false hopes (literally: to show a green garden)','सब्ज़ बाग़ दिखाना: धोखा देना','يُري بستانًا أخضر: يخدع بالوعود','সবুজ বাগান দেখানো: ধোঁকা দেওয়া','engañar con falsas promesas (literal: mostrar un jardín verde)')),
  i('دانت کھٹے کرنا','dāñt khaṭṭe karnā',text('to defeat someone (literally: to make their teeth sour)','दाँत खट्टे करना: हराना','يجعل أسنانه حامضة: يهزمه','দাঁত টক করা: হারিয়ে দেওয়া','derrotar a alguien (literal: agriarle los dientes)')),
 ]},
 {kind:'words',title:text('Proverbs','कहावतें','الأمثال','প্রবাদ','Refranes','ضرب الامثال'),intro:text('A proverb is a sentence made for a particular moment. When would you say each one?','कहावत किसी ख़ास मौक़े के लिए बना वाक्य है। हर एक कब कहेंगे?','المثل جملة تُقال في موقف بعينه. متى تقول كلًّا منها؟','প্রবাদ বিশেষ মুহূর্তের জন্য তৈরি বাক্য। কোনটি কখন বলবেন?','Un refrán es una frase para un momento concreto. ¿Cuándo dirías cada uno?','ضرب المثل کسی خاص موقع کے لیے بنا ہوا جملہ ہے۔'),source:from(5,'72'),items:[
  i('ایک انار سو بیمار','ek anār sau bīmār',text('One pomegranate, a hundred sick people: too little to go round.','एक अनार सौ बीमार: चीज़ थोड़ी, चाहने वाले बहुत।','رمّانة واحدة ومئة مريض: الشيء قليل والطالبون كثير.','এক ডালিম শত রোগী: জিনিস কম, চাহিদা বেশি।','Una granada y cien enfermos: poco para tantos.')),
  i('آسمان سے گرا کھجور میں اٹکا','āsmān se girā khajūr meñ aṭkā',text('Fell from the sky, stuck in a date palm: out of one trouble into another.','आसमान से गिरा, खजूर में अटका: एक मुसीबत से निकलकर दूसरी में फँसना।','سقط من السماء فعلق في النخلة: من ورطة إلى أخرى.','আকাশ থেকে পড়ে খেজুর গাছে আটকানো: এক বিপদ থেকে আরেক বিপদে।','De caer del cielo a quedar en una palmera: de un apuro a otro.')),
  i('ایک تو کڑوا دوسرے نیم چڑھا','ek to kaṛwā dūsre nīm chaṛhā',text('Bitter already, and climbing the neem tree too: bad, and in bad company.','एक तो करेला, ऊपर से नीम चढ़ा: पहले ही बुरा, ऊपर से बुरी संगत।','مُرّ أصلًا وتسلّق شجرة النيم: سيّئ وصاحَب السيّئين.','একে তেতো, তায় নিমে চড়া: খারাপ, তার উপর খারাপ সঙ্গ।','Amargo y encima trepado al nim: malo y con malas compañías.')),
  i('اپنی اپنی ڈفلی اپنا اپنا راگ','apnī apnī ḍaflī apnā apnā rāg',text('Each with his own drum, each with his own tune: no agreement at all.','अपनी-अपनी डफली, अपना-अपना राग: कोई एकता नहीं।','لكلٍّ دفّه ولحنه: لا اتّفاق بينهم.','যার যার ঢোল, তার তার সুর: কোনো মিল নেই।','Cada uno con su tambor y su canción: ningún acuerdo.')),
  i('اب پچھتاتے کیا ہو جب چڑیاں چگ گئیں کھیت','ab pachhtāte kyā ho jab chiṛiyāñ chug gaīñ khet',text('Why regret it now the birds have eaten the field? Regret comes too late.','अब पछताए क्या होत जब चिड़िया चुग गई खेत: समय पर काम न करने का पछतावा बेकार।','ما فائدة الندم بعد أن أكلت العصافير الحقل؟','পাখি খেত খেয়ে গেলে এখন আফসোস কেন? সময়মতো না করলে পরে লাভ নেই।','¿De qué sirve lamentarse si los pájaros ya se comieron el campo?')),
  i('اپنی گلی میں کتا بھی شیر ہوتا ہے','apnī galī meñ kuttā bhī sher hotā hai',text('In its own lane even a dog is a lion: everyone is brave at home.','अपनी गली में कुत्ता भी शेर होता है।','في حارته يصير الكلب أسدًا: الضعيف يتشجّع في أرضه.','নিজের গলিতে কুকুরও বাঘ।','En su calle hasta el perro es león.')),
 ]},
 {kind:'sentence',title:text('Where the comma goes','अल्पविराम कहाँ लगे','أين توضع الفاصلة','কমা কোথায়','Dónde va la coma','علامات تحریر'),intro:text('Move one comma and the meaning flips. Listen carefully to each pause.','एक अल्पविराम हटाएँ और अर्थ उलट जाता है। हर ठहराव ध्यान से सुनें।','حرّك فاصلة واحدة فينقلب المعنى. استمع جيدًا إلى كلّ وقفة.','একটি কমা সরালেই অর্থ উল্টে যায়। প্রতিটি বিরতি মন দিয়ে শুনুন।','Mueve una coma y el sentido cambia. Escucha cada pausa.','ایک علامت کی جگہ بدلیں تو مطلب الٹ جاتا ہے۔'),source:from(5,'84'),items:[
  i('روکو، مت جانے دو۔','Roko, mat jāne do.',text('Stop them, don’t let them go.','रोको, मत जाने दो।','أوقفوهم، لا تدعوهم يذهبون.','থামাও, যেতে দিও না।','Deténganlos, no los dejen ir.')),
  i('روکو مت، جانے دو۔','Roko mat, jāne do.',text('Don’t stop them, let them go.','रोको मत, जाने दो।','لا توقفوهم، دعوهم يذهبون.','থামিও না, যেতে দাও।','No los detengan, déjenlos ir.')),
  i('لڑکا، نہ لڑکی','laṛkā, na laṛkī',text('A boy, not a girl.','लड़का, न लड़की।','ولد، لا بنت.','ছেলে, মেয়ে নয়।','Un niño, no una niña.')),
  i('لڑکا نہ، لڑکی','laṛkā na, laṛkī',text('Not a boy, a girl.','लड़का न, लड़की।','لا ولد، بل بنت.','ছেলে না, মেয়ে।','No un niño, una niña.')),
 ]},
];

// Stage 6 — reading further, from Book 3, then the final review.
const further:Day[] = [
 {kind:'sentence',title:text('Edison','एडिसन','إديسون','এডিসন','Edison','ایڈیسن'),intro:text('The newspaper boy who lit up every home. Read selected lines.','अख़बार बेचने वाला लड़का जिसने हर घर रोशन किया। चुनी हुई पंक्तियाँ पढ़ें।','بائع الصحف الذي أنار كلّ بيت. اقرأ أسطرًا مختارة.','খবরের কাগজ বেচা সেই ছেলে, যে প্রতিটি ঘর আলোকিত করল। বাছাই করা লাইন পড়ুন।','El vendedor de periódicos que iluminó cada hogar. Lee unas líneas.','اخبار بیچنے والا لڑکا جس نے ہر گھر روشن کر دیا۔'),source:from(3,'86–87'),items:[
  i('عصرِ حاضر کی ایجادات کے موجدین میں سے ایڈیسن کا نام کسی تعارف کا محتاج نہیں ہے۔','Asr-e-hāzir kī ījādāt ke mūjidīn meñ se Edison kā nām kisī taʿāruf kā muhtāj nahīñ hai.',text('Among the inventors of our age, Edison’s name needs no introduction.','आधुनिक युग के आविष्कारकों में एडिसन का नाम किसी परिचय का मोहताज नहीं।','بين مخترعي العصر الحديث، لا يحتاج اسم إديسون إلى تعريف.','আধুনিক যুগের উদ্ভাবকদের মধ্যে এডিসনের নাম পরিচয়ের অপেক্ষা রাখে না।','Entre los inventores modernos, el nombre de Edison no necesita presentación.')),
  i('وہ امریکہ کے ایک غریب گھرانے کا نوجوان تھا جو ۱۸۴۷ء میں پیدا ہوا۔','Woh Amrīka ke ek gharīb gharāne kā naujawān thā jo 1847 meñ paidā huā.',text('He was a young man from a poor American family, born in 1847.','वह अमेरिका के एक ग़रीब घराने का नौजवान था जो 1847 में पैदा हुआ।','كان شابًّا من أسرة أمريكية فقيرة، وُلد عام ١٨٤٧.','তিনি আমেরিকার এক গরিব পরিবারের তরুণ, জন্ম ১৮৪৭ সালে।','Era un joven de una familia pobre de Estados Unidos, nacido en 1847.')),
  i('اسی فقر و فاقہ نے ایڈیسن کو بچپن سے ہی اخبار بیچنے پر مجبور کر دیا۔','Isī faqr-o-fāqa ne Edison ko bachpan se hī akhbār bechne par majbūr kar diyā.',text('That same poverty forced Edison to sell newspapers from childhood.','इसी ग़रीबी ने एडिसन को बचपन से ही अख़बार बेचने पर मजबूर कर दिया।','هذا الفقر نفسه أجبر إديسون على بيع الصحف منذ طفولته.','এই দারিদ্র্যই এডিসনকে ছোটবেলা থেকে খবরের কাগজ বেচতে বাধ্য করল।','Esa misma pobreza obligó a Edison a vender periódicos desde niño.')),
  i('اس کی ایجادات میں سے بجلی کا بلب اور فونوگراف قابلِ ذکر ہیں۔','Us kī ījādāt meñ se bijlī kā balb aur fonogrāf qābil-e-zikr haiñ.',text('Among his inventions, the electric bulb and the phonograph stand out.','उसके आविष्कारों में बिजली का बल्ब और फ़ोनोग्राफ़ उल्लेखनीय हैं।','من أبرز اختراعاته المصباح الكهربائي والفونوغراف.','তাঁর উদ্ভাবনের মধ্যে বৈদ্যুতিক বাল্ব আর ফোনোগ্রাফ উল্লেখযোগ্য।','Entre sus inventos destacan la bombilla y el fonógrafo.')),
  i('ہر گھر میں رات کو جلنے والا بلب ایڈیسن ہی کا مرہونِ منت ہے۔','Har ghar meñ rāt ko jalne wālā balb Edison hī kā marhūn-e-minnat hai.',text('The bulb that glows in every home at night we owe to Edison.','हर घर में रात को जलने वाला बल्ब एडिसन का ही एहसान है।','المصباح الذي يضيء كلّ بيت ليلًا هو من فضل إديسون.','প্রতিটি ঘরে রাতে যে বাল্ব জ্বলে, তা এডিসনেরই অবদান।','La bombilla que alumbra cada casa de noche se la debemos a Edison.')),
 ]},
 {kind:'sentence',title:text('In the wheat field','गेहूँ के खेत में','في حقل القمح','গমের খেতে','En el trigal','گندم کا کھیت'),intro:text('A walk through the fields. Read about how wheat is grown.','खेतों की सैर। पढ़ें कि गेहूँ कैसे उगाया जाता है।','جولة في الحقول. اقرأ كيف يُزرع القمح.','খেতে ঘোরা। পড়ুন গম কীভাবে চাষ হয়।','Un paseo por el campo. Lee cómo se cultiva el trigo.','کھیتوں کی سیر۔ پڑھیں کہ گندم کیسے اگائی جاتی ہے۔'),source:from(3,'95'),items:[
  i('یہ گندم کا کھیت ہے۔','Yeh gandum kā khet hai.',text('This is a wheat field.','यह गेहूँ का खेत है।','هذا حقل قمح.','এটি গমের খেত।','Esto es un campo de trigo.')),
  i('گندم ماہِ اکتوبر نومبر میں بوئی جاتی ہے اور اپریل میں کاٹی جاتی ہے۔','Gandum māh-e-aktūbar navambar meñ boī jātī hai aur aprail meñ kāṭī jātī hai.',text('Wheat is sown in October and November and harvested in April.','गेहूँ अक्टूबर-नवंबर में बोया जाता है और अप्रैल में काटा जाता है।','يُزرع القمح في أكتوبر ونوفمبر ويُحصد في أبريل.','গম অক্টোবর-নভেম্বরে বোনা হয় আর এপ্রিলে কাটা হয়।','El trigo se siembra en octubre y noviembre y se cosecha en abril.')),
  i('اس کا بیج کھیت میں بکھیر دیا جاتا ہے۔','Is kā bīj khet meñ bikher diyā jātā hai.',text('Its seed is scattered across the field.','इसका बीज खेत में बिखेर दिया जाता है।','تُنثر بذوره في الحقل.','এর বীজ খেতে ছড়িয়ে দেওয়া হয়।','Su semilla se esparce por el campo.')),
  i('گندم کے کھیت کو تین چار بار ہی سیراب کرنے کی ضرورت ہوتی ہے۔','Gandum ke khet ko tīn chār bār hī serāb karne kī zarūrat hotī hai.',text('A wheat field needs watering only three or four times.','गेहूँ के खेत को सिर्फ़ तीन-चार बार सींचने की ज़रूरत होती है।','يحتاج حقل القمح إلى الريّ ثلاث أو أربع مرّات فقط.','গমের খেতে মাত্র তিন-চারবার সেচ লাগে।','Un trigal solo necesita riego tres o cuatro veces.')),
 ]},
 {kind:'sentence',title:text('In the orchard','बाग़ में','في البستان','বাগানে','En el huerto','باغ کی سیر'),intro:text('A teacher shows students around a big orchard. Read selected lines.','एक उस्ताद छात्रों को बड़े बाग़ की सैर कराते हैं। चुनी हुई पंक्तियाँ पढ़ें।','أستاذ يتجوّل بطلّابه في بستان كبير. اقرأ أسطرًا مختارة.','একজন শিক্ষক ছাত্রদের বড় বাগান ঘুরিয়ে দেখান। বাছাই করা লাইন পড়ুন।','Un maestro recorre un gran huerto con sus alumnos. Lee unas líneas.','استاد طلبہ کو ایک بڑے باغ کی سیر کراتے ہیں۔'),source:from(3,'100–101'),items:[
  i('کھیتوں کی سیر کے بعد ہم ایک بہت بڑے باغ میں داخل ہو گئے۔','Kheton kī sair ke bād ham ek bahut baṛe bāgh meñ dākhil ho gae.',text('After walking through the fields, we entered a very large orchard.','खेतों की सैर के बाद हम एक बहुत बड़े बाग़ में दाख़िल हो गए।','بعد جولة الحقول دخلنا بستانًا كبيرًا جدًّا.','খেত ঘোরার পর আমরা একটি বিশাল বাগানে ঢুকলাম।','Tras recorrer los campos, entramos en un huerto muy grande.')),
  i('درخت جڑ کے ذریعہ زمین سے پانی حاصل کرتے ہیں۔','Darakht jaṛ ke zarīʿe zamīn se pānī hāsil karte haiñ.',text('Trees take water from the ground through their roots.','पेड़ जड़ के ज़रिए ज़मीन से पानी लेते हैं।','تأخذ الأشجار الماء من الأرض بجذورها.','গাছ শিকড় দিয়ে মাটি থেকে পানি নেয়।','Los árboles toman agua de la tierra por la raíz.')),
  i('درخت کا جو حصہ زمین کے اوپر ہوتا ہے اُسے تنا کہا جاتا ہے۔','Darakht kā jo hissa zamīn ke ūpar hotā hai use tanā kahā jātā hai.',text('The part of the tree above the ground is called the trunk.','पेड़ का जो हिस्सा ज़मीन के ऊपर होता है उसे तना कहते हैं।','الجزء الذي فوق الأرض من الشجرة يُسمّى الجذع.','গাছের যে অংশ মাটির উপরে থাকে তাকে কাণ্ড বলে।','La parte del árbol sobre la tierra se llama tronco.')),
  i('یہ آم کا درخت ہے۔','Yeh ām kā darakht hai.',text('This is a mango tree.','यह आम का पेड़ है।','هذه شجرة مانجو.','এটি আমগাছ।','Este es un mango.')),
  i('پنجاب میں آم کو پھلوں کا راجا کہا جاتا ہے۔','Panjāb meñ ām ko phaloñ kā rājā kahā jātā hai.',text('In Punjab the mango is called the king of fruits.','पंजाब में आम को फलों का राजा कहा जाता है।','في البنجاب يُسمّى المانجو ملك الفواكه.','পাঞ্জাবে আমকে ফলের রাজা বলা হয়।','En el Punyab al mango lo llaman el rey de las frutas.')),
 ]},
 {kind:'sentence',title:text('Graduation review','स्नातक समीक्षा','مراجعة التخرّج','সমাপনী পর্যালোচনা','Repaso final'),intro:text('Your final lesson! A little of everything you learned. Finish to earn your certificate.','आपका आख़िरी पाठ! सब कुछ का थोड़ा-थोड़ा। पूरा करके प्रमाणपत्र पाएँ।','درسك الأخير! قليل من كل ما تعلّمته. أكمل لتنال شهادتك.','আপনার শেষ পাঠ! যা শিখেছেন তার একটু করে। শেষ করে সনদ নিন।','¡Tu última lección! Un poco de todo lo aprendido. Termina y gana tu certificado.'),items:[
  i('السلام علیکم!','As-salāmu ʿalaikum!',text('Peace be upon you! (hello)','अस्सलामु अलैकुम! (नमस्ते)','السلام عليكم!','আসসালামু আলাইকুম!','¡La paz sea contigo! (hola)')),
  i('میرے پاس ایک کتاب ہے۔','Mere pās ek kitāb hai.',text('I have a book.','मेरे पास एक किताब है।','لديّ كتاب.','আমার কাছে একটি বই আছে।','Tengo un libro.')),
  i('یہ پانی ٹھنڈا اور صاف ہے۔','Yeh pānī ṭhanḍā aur sāf hai.',text('This water is cold and clean.','यह पानी ठंडा और साफ़ है।','هذا الماء بارد ونظيف.','এই পানি ঠান্ডা ও পরিষ্কার।','Esta agua está fría y limpia.')),
  i('شکریہ، میں نے اردو سیکھی!','Shukriya, main ne Urdu sīkhī!',text('Thank you, I learned Urdu!','शुक्रिया, मैंने उर्दू सीखी!','شكرًا، لقد تعلّمت الأردية!','ধন্যবাদ, আমি উর্দু শিখেছি!','¡Gracias, aprendí urdu!')),
 ]},
];

export type Stage = {id:string; title:Text; summary:Text; source:Text; first:number; last:number};
// Part 1 (the 30-day challenge) ends with the first three sentence lessons. Part 2
// alternates the complete book stories with the grammar lessons.
const firstSentences = grammar.slice(0,3);
const g = grammar.slice(3), st = stories;
const storyTrack:Day[] = [st[0],g[0],st[2],g[1],st[1],g[2],g[3],st[3],g[4],g[5],st[4],g[6],g[7],g[8],st[5],g[9],g[10],g[11],st[6]].map(day=>{if(!day)throw new Error('storyTrack: missing lesson');return day;});

const stageDefs:{id:string; title:Text; summary:Text; source:Text; days:Day[]}[] = [
 {id:'letters',title:text('Letters and sounds','अक्षर और ध्वनियाँ','الحروف والأصوات','অক্ষর ও ধ্বনি','Letras y sonidos','حروف اور آوازیں'),summary:text('Every letter, joining, breathy letters and vowel marks.','हर अक्षर, जोड़, हकार अक्षर और मात्राएँ।','كلّ الحروف والوصل والحروف المهموسة والحركات.','সব অক্ষর, যুক্তাক্ষর, মহাপ্রাণ ও স্বরচিহ্ন।','Todas las letras, uniones, aspiradas y vocales.','تمام حروف، جوڑ، دو چشمی ھ اور اعراب۔'),source:text('Following Urdu Book 1','उर्दू पुस्तक 1 के अनुसार','وفق كتاب الأردية ١','উর্দু বই ১ অনুসারে','Según el Libro de urdu 1','اردو کی کتاب اوّل کے مطابق'),days:[...alphabet,...sounds]},
 {id:'words',title:text('First words','पहले शब्द','الكلمات الأولى','প্রথম শব্দ','Primeras palabras','پہلے الفاظ'),summary:text('Numbers, family, home, colours, directions and months.','संख्याएँ, परिवार, घर, रंग, दिशाएँ और महीने।','الأعداد والعائلة والبيت والألوان والاتجاهات والأشهر.','সংখ্যা, পরিবার, ঘর, রং, দিক ও মাস।','Números, familia, casa, colores, direcciones y meses.','گنتی، خاندان، گھر، رنگ، سمتیں اور مہینے۔'),source:text('Following Urdu Books 1 and 2','उर्दू पुस्तक 1 और 2 के अनुसार','وفق كتابي الأردية ١ و٢','উর্দু বই ১ ও ২ অনুসারে','Según los Libros de urdu 1 y 2','اردو کی کتاب اوّل اور دوم کے مطابق'),days:firstWords},
 {id:'sentences',title:text('First sentences','पहले वाक्य','الجمل الأولى','প্রথম বাক্য','Primeras frases','پہلے جملے'),summary:text('Say what something is, what you have and want, and ask questions.','बताएँ कि कोई चीज़ क्या है, आपके पास क्या है और क्या चाहिए, और सवाल पूछें।','قل ما هذا، وما لديك وما تريد، واطرح الأسئلة.','কোনো জিনিস কী, আপনার কী আছে ও কী চাই বলুন, আর প্রশ্ন করুন।','Di qué es algo, qué tienes y quieres, y haz preguntas.','بتائیں کہ یہ کیا ہے، آپ کے پاس کیا ہے، کیا چاہیے، اور سوال پوچھیں۔'),source:text('Following Urdu Book 2','उर्दू पुस्तक 2 के अनुसार','وفق كتاب الأردية ٢','উর্দু বই ২ অনুসারে','Según el Libro de urdu 2','اردو کی کتاب دوم کے مطابق'),days:firstSentences},
 {id:'stories',title:text('Stories and grammar','कहानियाँ और व्याकरण','القصص والقواعد','গল্প ও ব্যাকরণ','Cuentos y gramática','کہانیاں اور قواعد'),summary:text('Complete stories from the books, with short grammar lessons in between.','पुस्तकों की पूरी कहानियाँ, बीच में छोटे व्याकरण पाठों के साथ।','قصص كاملة من الكتب، وبينها دروس قواعد قصيرة.','বইয়ের পূর্ণ গল্প, মাঝে মাঝে ছোট ব্যাকরণ পাঠ।','Cuentos completos de los libros, con breves lecciones de gramática entre ellos.','کتابوں کی مکمل کہانیاں، درمیان میں قواعد کے مختصر سبق۔'),source:text('Quoted from Urdu Books 1 and 2, with Urdu ke Ibtidaaee Qawaaed','उर्दू पुस्तक 1 और 2 से उद्धृत, उर्दू के इब्तिदाई क़वाइद के साथ','مقتبس من كتابي الأردية ١ و٢ مع قواعد الأردية الابتدائية','উর্দু বই ১ ও ২ থেকে উদ্ধৃত, উর্দু কে ইবতিদায়ি কাওয়ায়েদ সহ','Citado de los Libros de urdu 1 y 2, con Urdu ke Ibtidaaee Qawaaed','اردو کی کتاب اوّل و دوم سے ماخوذ، اردو کے ابتدائی قواعد کے ساتھ'),days:storyTrack},
 {id:'expression',title:text('Idioms and proverbs','मुहावरे और कहावतें','التعابير والأمثال','বাগধারা ও প্রবাদ','Modismos y refranes','محاورے اور ضرب الامثال'),summary:text('Say more with fewer words, and punctuate with care.','कम शब्दों में ज़्यादा कहें, और विराम चिह्न ध्यान से लगाएँ।','قل الكثير بكلمات قليلة، وانتبه لعلامات الترقيم.','কম কথায় বেশি বলুন, যতিচিহ্ন যত্নে দিন।','Di más con menos palabras y puntúa con cuidado.','کم لفظوں میں زیادہ بات، اور علامات کا صحیح استعمال۔'),source:text('Following Urdu Book 2 and Urdu ke Ibtidaaee Qawaaed','उर्दू पुस्तक 2 और उर्दू के इब्तिदाई क़वाइद के अनुसार','وفق كتاب الأردية ٢ وقواعد الأردية الابتدائية','উর্দু বই ২ ও উর্দু কে ইবতিদায়ি কাওয়ায়েদ অনুসারে','Según el Libro de urdu 2 y Urdu ke Ibtidaaee Qawaaed','اردو کی کتاب دوم اور اردو کے ابتدائی قواعد کے مطابق'),days:expression},
 {id:'further',title:text('Reading further','आगे पढ़ना','قراءة متقدّمة','আরও পড়া','Leer más','مزید مطالعہ'),summary:text('Longer passages about people and nature, then your final review.','लोगों और प्रकृति पर लंबे पाठ, फिर अंतिम दोहराव।','نصوص أطول عن الناس والطبيعة، ثم المراجعة الأخيرة.','মানুষ ও প্রকৃতি নিয়ে বড় পাঠ, তারপর শেষ পর্যালোচনা।','Textos más largos sobre personas y naturaleza, y el repaso final.','لوگوں اور قدرت پر طویل اسباق، پھر آخری دہرائی۔'),source:text('Quoted from Urdu Book 3','उर्दू पुस्तक 3 से उद्धृत','مقتبس من كتاب الأردية ٣','উর্দু বই ৩ থেকে উদ্ধৃত','Citado del Libro de urdu 3','اردو کی کتاب سوم سے ماخوذ'),days:further},
];

export const curriculum:Day[] = stageDefs.flatMap(stage=>stage.days);
export const stages:Stage[] = stageDefs.reduce<Stage[]>((list,{days,...stage})=>{const first=(list.at(-1)?.last??0)+1;return [...list,{...stage,first,last:first+days.length-1}];},[]);
if(curriculum.length!==totalLessons) throw new Error(`Curriculum has ${curriculum.length} lessons; totalLessons says ${totalLessons}.`);

export function dayDef(day:number):Day|undefined {return curriculum[day-1];}
// The 30-day challenge covers the basics, lessons 1–36: letters, words and first
// sentences. Days 1–6 take two short alphabet lessons each, days 7–30 one lesson.
// Lessons 37–62 (stories and grammar, idioms, reading further) follow it.
export const challengeDays = 30;
export const dayPlan:number[][] = [...Array.from({length:6},(_,k)=>[1+2*k,2+2*k]),...Array.from({length:24},(_,k)=>[13+k])];
if (dayPlan.length!==challengeDays || dayPlan.flat().join()!==Array.from({length:challengeLessons},(_,k)=>k+1).join()) throw new Error('dayPlan must cover lessons 1-36 once in 30 days');
if (stages.slice(0,3).at(-1)?.last!==challengeLessons) throw new Error('the challenge must end where the first-sentences stage ends');
export const challengeDayOf = (lesson:number) => dayPlan.findIndex(d=>d.includes(lesson))+1;
export const daysComplete = (completed:readonly number[]) => dayPlan.filter(d=>d.every(l=>completed.includes(l))).length;

export function stageOf(day:number):Stage|undefined {return stages.find(stage=>day>=stage.first&&day<=stage.last);}
export function dayInfo(day:number):{kind:DayKind; glyph:string; title:Text} {
 const def=curriculum[day-1];
 if(!def) return {kind:'letters',glyph:'',title:copy.sounds};
 if(def.kind==='letters') return {kind:'letters',glyph:letters[def.letters[0]??0]?.glyph??'',title:day===1?copy.letters:copy.sounds};
 const main=def.items[0]?.main??'';
 return {kind:def.kind,glyph:main.length>14?(main.split(/[\s،]+/)[0]??main):main,title:def.title};
}

// Every Urdu string a lesson can ask narration for — folded into the TTS allowlist.
export const lessonAudioTexts:string[] = [...new Set(curriculum.flatMap(day=>day.kind==='letters'?[]:day.items.flatMap(item=>[item.main,...(item.parts??[]),...normalizeWords(item.main)])))];
