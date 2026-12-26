import {copy,streak,text,letters,challengeComplete,challengeLessons,type Progress} from './learning';
import {levelOf} from './mastery';
import {stories,storyTask} from './stories';

export const rewardsCopy={
 rewards:text('Rewards','इनाम','المكافآت','পুরস্কার','Premios'),stars:text('Stars','सितारे','نجوم','তারা','Estrellas'),yourStars:text('Your stars','आपके सितारे','نجومك','আপনার তারা','Tus estrellas'),character:text('Choose your character','अपना पात्र चुनें','اختر شخصيتك','আপনার চরিত্র বাছুন','Elige tu personaje'),milestones:text('Milestones','उपलब्धियाँ','الإنجازات','মাইলফলক','Logros'),storiesDone:text('Stories completed','पूरी कहानियाँ','القصص المكتملة','সমাপ্ত গল্প','Historias completadas'),
};
export const starsFor=(xp:number)=>Number.isFinite(xp)?Math.floor(Math.max(0,xp)/20):0;
export const finishedStoryCount=(p:Progress)=>new Set(p.tasks.filter(task=>/^story:[^:]+:complete$/.test(task))).size;
export function levelComplete(p:Progress,level:number):boolean {
 const books=stories.filter(book=>Number(book.readingLevel)===level);
 return books.length>0&&books.every(book=>p.tasks.includes(storyTask(book.id)));
}
export function milestones(p:Progress) {
 const count=finishedStoryCount(p);
 return [
  {id:'lesson',title:copy.firstBadge,earned:p.completed.length>=1,current:Math.min(1,p.completed.length),target:1},
  {id:'story',title:text('First story','पहली कहानी','أول قصة','প্রথম গল্প','Primera historia'),earned:count>=1,current:Math.min(1,count),target:1},
  {id:'five',title:text('Five story explorer','पाँच कहानियों के खोजी','مستكشف خمس قصص','পাঁচ গল্পের অভিযাত্রী','Explorador de cinco historias'),earned:count>=5,current:Math.min(5,count),target:5},
  {id:'streak',title:copy.streakBadge,earned:p.dates.some(date=>streak(p.dates,new Date(`${date}T12:00:00`))>=7),current:Math.min(7,Math.max(0,...p.dates.map(date=>streak(p.dates,new Date(`${date}T12:00:00`))))),target:7},
  {id:'week',title:copy.weekBadge,earned:p.completed.length>=6,current:Math.min(6,p.completed.length),target:6},
  {id:'certificate',title:copy.challengeDone,earned:challengeComplete(p),current:challengeComplete(p)?challengeLessons:p.completed.filter(d=>d<=challengeLessons).length,target:challengeLessons},
  // Skill badges: earned only by mastery (first-try answers on different days, in different exercises) or independent recall.
  ...skillBadges(p),
  ...[1,2,3].map(level=>({id:`level-${level}`,title:text(`Level ${level}`,`स्तर ${level}`,`المستوى ${level}`,`স্তর ${level}`,`Nivel ${level}`,`سطح ${level}`),earned:levelComplete(p,level),current:stories.filter(b=>b.readingLevel===level&&p.tasks.includes(storyTask(b.id))).length,target:stories.filter(b=>b.readingLevel===level).length})),
 ];
}
function skillBadges(p:Progress) {
 const records=Object.entries(p.skills??{});
 const mastered=(kind:string)=>records.filter(([id,s])=>id.startsWith(kind)&&levelOf(s)===3).length;
 const recalled=records.filter(([id,s])=>id.startsWith('word:')&&s.log.some(e=>e.split('|')[1]==='recall'&&e.split('|')[2]==='1')).length;
 const badge=(id:string,title:ReturnType<typeof text>,current:number,target:number)=>({id,title,earned:current>=target,current:Math.min(current,target),target});
 return [
  badge('letters-10',text('10 letters mastered','10 अक्षर पक्के','إتقان 10 حروف','১০টি অক্ষর আয়ত্ত','10 letras dominadas','10 حروف پکے'),mastered('letter:'),10),
  badge('alphabet',text('Whole alphabet mastered','पूरी वर्णमाला पक्की','إتقان الأبجدية كلها','পুরো বর্ণমালা আয়ত্ত','Alfabeto completo dominado','پوری حروفِ تہجی پکی'),mastered('letter:'),letters.length),
  badge('recall-10',text('10 words built from memory','याद से 10 शब्द बनाए','بناء 10 كلمات من الذاكرة','মনে রেখে ১০টি শব্দ গড়া','10 palabras formadas de memoria','یاد سے 10 الفاظ بنائے'),recalled,10),
  badge('words-25',text('25 words mastered','25 शब्द पक्के','إتقان 25 كلمة','২৫টি শব্দ আয়ত্ত','25 palabras dominadas','25 الفاظ پکے'),mastered('word:'),25),
 ];
}
