// What tells one Urdu letter from its look-alikes, and how to explain a mix-up.
// Only orthography is described here: dots and marks on the isolated letter form.
// It makes no claims about pronunciation beyond the curriculum's own sound labels.
import {letters,text,type Letter,type Text} from './learning';
import {soundKey,seedOf} from './quiz';

export type Mark = 'none'|'dot1below'|'dot3below'|'dot2above'|'dot3above'|'dot1above'|'toe'|'dot1curve'|'dot3curve'|'gaf';
// The isolated form of each letter, by glyph. ی and ے have no dots in Urdu when written alone.
export const markOf:Record<string,Mark> = {
 'ا':'none','ب':'dot1below','پ':'dot3below','ت':'dot2above','ٹ':'toe','ث':'dot3above',
 'ج':'dot1curve','چ':'dot3curve','ح':'none','خ':'dot1above','د':'none','ڈ':'toe','ذ':'dot1above',
 'ر':'none','ڑ':'toe','ز':'dot1above','ژ':'dot3above','س':'none','ش':'dot3above','ص':'none','ض':'dot1above',
 'ط':'none','ظ':'dot1above','ع':'none','غ':'dot1above','ف':'dot1above','ق':'dot2above','ک':'none','گ':'gaf',
 'ل':'none','م':'none','ن':'dot1above','و':'none','ہ':'none','ھ':'none','ی':'none','ے':'none','ں':'none',
};
// Letters that share one base shape and differ only by their dots or marks.
export const families:string[][] = [['ب','پ','ت','ٹ','ث'],['ج','چ','ح','خ'],['د','ڈ','ذ'],['ر','ڑ','ز','ژ'],['س','ش'],['ص','ض'],['ط','ظ'],['ع','غ'],['ک','گ'],['ن','ں']];
export const familyOf = (glyph:string):string[] => families.find(f=>f.includes(glyph))??[glyph];

export const markText:Record<Mark,Text> = {
 none:text('no dots','कोई नुक़्ता नहीं','بلا نقاط','কোনো বিন্দু নেই','sin puntos','کوئی نقطہ نہیں'),
 dot1below:text('1 dot below','नीचे 1 नुक़्ता','نقطة واحدة تحت','নিচে ১টি বিন্দু','1 punto debajo','نیچے ایک نقطہ'),
 dot3below:text('3 dots below','नीचे 3 नुक़्ते','ثلاث نقاط تحت','নিচে ৩টি বিন্দু','3 puntos debajo','نیچے تین نقطے'),
 dot2above:text('2 dots above','ऊपर 2 नुक़्ते','نقطتان فوق','উপরে ২টি বিন্দু','2 puntos arriba','اوپر دو نقطے'),
 dot3above:text('3 dots above','ऊपर 3 नुक़्ते','ثلاث نقاط فوق','উপরে ৩টি বিন্দু','3 puntos arriba','اوپر تین نقطے'),
 dot1above:text('1 dot above','ऊपर 1 नुक़्ता','نقطة واحدة فوق','উপরে ১টি বিন্দু','1 punto arriba','اوپر ایک نقطہ'),
 toe:text('a small ط on top','ऊपर छोटा ط','طاء صغيرة فوق','উপরে ছোট ط','una ط pequeña arriba','اوپر چھوٹا ط'),
 dot1curve:text('1 dot inside its curve','घुमाव के अंदर 1 नुक़्ता','نقطة واحدة داخل الانحناء','বাঁকের ভেতরে ১টি বিন্দু','1 punto dentro de la curva','گولائی کے اندر ایک نقطہ'),
 dot3curve:text('3 dots inside its curve','घुमाव के अंदर 3 नुक़्ते','ثلاث نقاط داخل الانحناء','বাঁকের ভেতরে ৩টি বিন্দু','3 puntos dentro de la curva','گولائی کے اندر تین نقطے'),
 gaf:text('two lines on top','ऊपर दो लकीरें','خطّان في الأعلى','উপরে দুটি রেখা','dos rayas arriba','اوپر دو لکیریں'),
};

const glyphIndex = (glyph:string):number => letters.findIndex(l=>l.glyph===glyph);
const at = (i:number):Letter => letters[i]!;

// "Tap Te": the target plus three look-alikes. Same-shape letters come first (those taught in this
// lesson before earlier ones), because telling them apart is the skill; then the lesson's other
// letters; then neighbours in the alphabet.
// Deterministic for a given seed. The seed is mixed first: seedOf's low bits repeat for neighbouring
// lesson and letter numbers, which left the answer out of the first slot in every lesson. Never includes a second letter with the target's name.
export function findOptions(target:number,lesson:number[],seed:number,count=4):number[] {
 const glyph=at(target).glyph;const pool:number[]=[];
 const add=(i:number)=>{if(i>=0&&i<letters.length&&i!==target&&!pool.includes(i))pool.push(i);};
 const family=familyOf(glyph).map(glyphIndex);family.filter(i=>lesson.includes(i)).forEach(add);family.forEach(add);lesson.forEach(add);
 for(let k=1;pool.length<count-1&&k<letters.length;k++){add(target+k);add(target-k);}
 const wrong=pool.slice(0,count-1);const mixed=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0;const slot=(mixed^(mixed>>>13))%count;const options=[...wrong];options.splice(slot,0,target);return options;
}

export type Mistake = {kind:'dots'|'sound'|'other';text:Text};
const tDots=text("That's {wg} ({wn}): {wm}. {tn} ({tg}) has {tm}.","यह {wg} ({wn}) है: {wm}। {tn} ({tg}) में {tm}।","هذا {wg} ({wn}): {wm}. أمّا {tn} ({tg}) ففيه {tm}.","এটা {wg} ({wn}): {wm}। {tn} ({tg})-এ {tm}।","Esa es {wg} ({wn}): {wm}. {tn} ({tg}) tiene {tm}.","یہ {wg} ({wn}) ہے: {wm}۔ {tn} ({tg}) میں {tm}۔");
const tOther=text("That's {wg} ({wn}). Look for {tn}: {tm}.","यह {wg} ({wn}) है। {tn} ढूँढें: {tm}।","هذا {wg} ({wn}). ابحث عن {tn}: {tm}.","এটা {wg} ({wn})। {tn} খোঁজো: {tm}।","Esa es {wg} ({wn}). Busca {tn}: {tm}.","یہ {wg} ({wn}) ہے۔ {tn} ڈھونڈیں: {tm}۔");
const tSound=text('{wg} ({wn}) says “{ws}”. Listen again for the sound you heard.','{wg} ({wn}) की आवाज़ “{ws}” है। जो आवाज़ सुनी, उसे फिर सुनें।','{wg} ({wn}) صوته «{ws}». استمع مرة أخرى إلى الصوت.','{wg} ({wn})-এর ধ্বনি “{ws}”। শোনা ধ্বনিটা আবার শোনো।','{wg} ({wn}) suena «{ws}». Escucha otra vez el sonido.','{wg} ({wn}) کی آواز “{ws}” ہے۔ جو آواز سنی، اسے دوبارہ سنیں۔');

// Explain why the picked letter is not the target, in terms the learner can check by eye or ear.
// Each language gets its own mark words (markText), so every translation reads naturally.
export function explainMistake(target:number,picked:number,mode:'look'|'listen'):Mistake {
 const t=at(target),w=at(picked);
 const build=(template:Text):Text=>Object.fromEntries((Object.keys(template) as (keyof Text)[]).map(l=>[l,(template[l]??'').replace(/\{(\w+)\}/g,(_,v:string)=>({tg:t.glyph,tn:t.name,wg:w.glyph,wn:w.name,ws:w.sound,tm:markText[markOf[t.glyph]??'none'][l]??'',wm:markText[markOf[w.glyph]??'none'][l]??''} as Record<string,string>)[v]??'')])) as Text;
 if(mode==='listen')return {kind:'sound',text:build(tSound)};
 return familyOf(t.glyph).includes(w.glyph)?{kind:'dots',text:build(tDots)}:{kind:'other',text:build(tOther)};
}

// Same sound in the curriculum's own labels (س ص ث, ز ذ ض ظ, ت ط, ح ہ ھ, ا ع).
export const sameSound = (a:number,b:number):boolean => soundKey(at(a))===soundKey(at(b));
export {seedOf};
