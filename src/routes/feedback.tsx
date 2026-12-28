import {createFileRoute,Link} from '@tanstack/react-router';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,Check,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Mascot} from '@/components/alif/shell';
import {useProgress} from '@/lib/progress';
import {currentDay} from '@/lib/plan';

// Beta feedback (PROTOTYPE): conversational, one question at a time, adapted per respondent.
// Source of truth: docs/beta/feedback-questionnaire.md. Nothing is sent yet; answers stay on this device.
export const Route=createFileRoute('/feedback')({head:()=>({meta:[{title:'Share your feedback — Alif'},{name:'robots',content:'noindex'}]}),component:Feedback});

type Role='child'|'teen'|'adult'|'parent'|'educator';
type Answers=Record<string,unknown>;
type Opt={v:string;label:string;emoji?:string;sub?:string};
type Step={id:string;kind:'consent'|'single'|'scale'|'multi'|'text'|'days'|'nps'|'words'|'handoff';
 q:string|((r:Role)=>string);hint?:string|((r:Role)=>string);opts?:Opt[]|((r:Role)=>Opt[]);roles?:Role[];when?:(a:Answers)=>boolean;optional?:boolean};

const draftKey='alif-feedback-draft-v1';
const kid=(r:Role)=>r==='child';
const activities:Opt[]=[
 {v:'letters',label:'Letters',emoji:'🔤'},{v:'joining',label:'Joining letters',emoji:'🔗'},{v:'writing',label:'Tracing & writing',emoji:'✍️'},
 {v:'stories',label:'Stories',emoji:'📖'},{v:'games',label:'Games',emoji:'🎲'},{v:'revise',label:'Revise',emoji:'🔁'},
 {v:'readaloud',label:'Reading aloud',emoji:'🎙️'},{v:'listening',label:'Listening',emoji:'🎧'}];
const roles:{v:Role;label:string;sub:string;emoji:string}[]=[
 {v:'child',label:'A child',sub:'With a grown-up nearby',emoji:'🧒'},
 {v:'teen',label:'A teenager',sub:'13 to 17',emoji:'🎧'},
 {v:'adult',label:'An adult learner',sub:'Learning for yourself',emoji:'☕'},
 {v:'parent',label:'A parent or guardian',sub:'About your child’s learning',emoji:'🫶'},
 {v:'educator',label:'An Urdu teacher',sub:'Content and teaching',emoji:'📚'}];

// Each step maps to a questionnaire item (Qn). Steps a role doesn't need are skipped, so nobody sees all 25.
const steps:Step[]=[
 {id:'consent',kind:'consent',q:r=>kid(r)?'Grown-up check':r==='teen'?'Before we start':'Before we start',
  hint:r=>kid(r)||r==='teen'?'For a parent or guardian to answer.':'Just so we know who’s answering.'},                                   // Q1
 {id:'round',kind:'single',roles:['teen','adult','parent','educator'],q:'Is this your first check-in, or the last one?',
  opts:[{v:'week1',label:'After the first week',emoji:'🌱'},{v:'end',label:'End of the beta',emoji:'🏁'}]},                               // Q3
 {id:'days',kind:'days',roles:['teen','adult','parent','educator'],q:r=>r==='parent'?'How far has your child got?':'How far have you got?',hint:'We filled this in from Alif. Change it if it’s not right.'}, // Q5
 {id:'before',kind:'single',roles:['teen','adult','parent'],q:r=>r==='parent'?'How much Urdu did your child know before?':'How much Urdu did you know before Alif?',
  opts:[{v:'none',label:'None',emoji:'🌑'},{v:'little',label:'A little',emoji:'🌓'},{v:'some',label:'Could read some',emoji:'🌕'}]},          // Q6
 {id:'clear',kind:'scale',roles:['child','teen','adult','parent'],q:r=>kid(r)?'Did you know what to do?':r==='parent'?'Could your child tell what to do next?':'Was it clear what to do next?'}, // Q7
 {id:'stuck',kind:'text',optional:true,roles:['teen','adult','parent'],when:a=>Number(a['clear'])<=3,q:'Where did it get confusing?',hint:'A day or a screen is enough.'}, // Q9
 {id:'tap',kind:'scale',roles:['teen','adult','parent'],q:'Were buttons and letters easy to tap and read?'},                                 // Q8
 {id:'learned',kind:'scale',roles:['child','teen','adult','parent'],q:r=>kid(r)?'Can you read more letters now?':r==='parent'?'Can your child recognise more Urdu letters or words?':'Can you recognise more Urdu letters or words than before?'}, // Q10
 {id:'harder',kind:'scale',roles:['teen','adult'],q:'Did the exercises get harder as you improved?'},                                          // Q11
 {id:'best',kind:'multi',roles:['child','teen','adult','parent'],q:r=>kid(r)?'What was the most fun?':r==='parent'?'What helped your child most?':'What helped you learn most?',hint:r=>kid(r)?'Tap one or more.':'Pick up to three.',opts:activities}, // Q12/15
 {id:'least',kind:'multi',optional:true,roles:['teen','adult','parent'],q:'And what felt boring or unhelpful?',hint:'Skip if nothing.',opts:activities}, // Q12/15
 {id:'content',kind:'multi',roles:['educator'],q:'Where did you see content problems?',hint:'Choose any that apply.',opts:[
  {v:'forms',label:'Letter forms',emoji:'🔤'},{v:'joining',label:'Joining rules',emoji:'🔗'},{v:'meanings',label:'Meanings & Roman spelling',emoji:'📝'},
  {v:'stories',label:'Story questions',emoji:'📖'},{v:'level',label:'Difficulty & pace',emoji:'📈'},{v:'none',label:'Nothing wrong',emoji:'✅'}]}, // Q13
 {id:'contentNote',kind:'text',roles:['educator'],when:a=>!(a['content'] as string[]|undefined)?.includes('none'),q:'What should change? Please give the day or story.'}, // Q13
 {id:'back',kind:'scale',roles:['child','teen','adult','parent'],q:r=>kid(r)?'Do you want to play again tomorrow?':r==='parent'?'Did your child want to come back the next day?':'Did you want to come back the next day?'}, // Q14
 {id:'audio',kind:'scale',roles:['child','teen','adult','parent','educator'],q:r=>kid(r)?'Did Alif’s voice sound right?':'Did the recorded Urdu sound correct and natural?'}, // Q16
 {id:'handoff',kind:'handoff',roles:['child'],q:'Thank you, superstar!',hint:'Please pass the phone back to your grown-up for a few quick questions.'},
 {id:'words',kind:'words',optional:true,roles:['child','teen','adult','parent','educator'],q:r=>r==='educator'?'Which words were pronounced wrongly?':'Did any word sound wrong?',hint:'Add the word and where you heard it. Skip if none.'}, // Q17
 {id:'silent',kind:'single',roles:['child','teen','adult','parent','educator'],q:r=>kid(r)?'Did a missing sound stop your child at any point?':'Did a word with no sound ever stop you?',hint:'Some words are silent on purpose while a teacher checks them.',
  opts:[{v:'no',label:'No',emoji:'👍'},{v:'yes',label:'Yes',emoji:'🔇'}]},                                                               // Q18
 {id:'silentWhere',kind:'text',when:a=>a['silent']==='yes',q:'Where was it?',hint:'The day or story.'},                                           // Q19
 {id:'cloud',kind:'single',roles:['adult'],when:()=>{try{return localStorage.getItem('alif-cloud-speech-consent')==='yes';}catch{return false;}},q:'How accurate was the pronunciation check?', // Q20
  opts:[{v:'right',label:'Usually right',emoji:'🎯'},{v:'sometimes',label:'Sometimes wrong',emoji:'🤏'},{v:'often',label:'Often wrong',emoji:'🙃'}]},
 {id:'broke',kind:'single',roles:['child','teen','adult','parent','educator'],q:r=>kid(r)?'Did anything break or freeze?':'Did anything break, freeze or lose progress?', // Q21
  opts:[{v:'no',label:'All good',emoji:'✨'},{v:'yes',label:'Something went wrong',emoji:'🐞'}]},
 {id:'brokeWhat',kind:'multi',when:a=>a['broke']==='yes',q:'What happened?',hint:'Choose any, then tell us more if you like.',opts:[      // Q22/23
  {v:'froze',label:'Froze or stopped',emoji:'🧊'},{v:'lost',label:'Progress lost',emoji:'💾'},{v:'offline',label:'Offline didn’t work',emoji:'📴'},
  {v:'backup',label:'Backup or restore failed',emoji:'🗂️'},{v:'audio',label:'Sound didn’t play',emoji:'🔈'},{v:'other',label:'Something else',emoji:'❓'}]},
 {id:'brokeNote',kind:'text',optional:true,when:a=>a['broke']==='yes',q:'Tell us what you did just before.',hint:'The day number helps us find it.'}, // Q22
 {id:'change',kind:'text',optional:true,roles:['child','teen','adult','parent','educator'],q:r=>r==='educator'?'One thing we should change first for learners?':'If you could change one thing, what would it be?'}, // Q24
 {id:'nps',kind:'nps',roles:['child','teen','adult','parent','educator'],q:r=>r==='educator'?'Would you recommend Alif to your students?':'How likely are you to recommend Alif to someone learning Urdu?'}, // Q25
];

const faces5:Opt[]=[{v:'1',emoji:'😣',label:'Not at all'},{v:'2',emoji:'😕',label:'Not really'},{v:'3',emoji:'😐',label:'Somewhat'},{v:'4',emoji:'🙂',label:'Mostly'},{v:'5',emoji:'🤩',label:'Completely'}];
const faces3:Opt[]=[{v:'1',emoji:'😕',label:'No'},{v:'3',emoji:'😐',label:'A bit'},{v:'5',emoji:'😄',label:'Yes!'}];
const say=(s:string|((r:Role)=>string)|undefined,r:Role)=>typeof s==='function'?s(r):s??'';
const daysBands=['1–5','6–15','16–30','31–60','61–90'];
const band=(d:number)=>d<=5?0:d<=15?1:d<=30?2:d<=60?3:4;

function cheer(role:Role,step:Step,a:Answers):string{
 const v=Number(a[step.id]);
 if(step.kind==='scale'||step.kind==='nps'){const low=step.kind==='nps'?v<=6:v<=2;const hi=step.kind==='nps'?v>=9:v>=4;
  if(kid(role))return low?'Thanks for telling me! I’ll try harder.':hi?'Yay! That makes my feathers happy!':'Okay! Thank you!';
  if(role==='teen')return low?'Fair. That’s exactly what we need to hear.':hi?'Nice, noted.':'Got it.';
  return low?'Thank you for being honest. It helps us fix it.':hi?'Good to hear.':'Thanks, noted.';}
 return kid(role)?'Great choice!':role==='teen'?'Noted.':'Thanks.';
}

type Draft={role?:Role;answers:Answers;at:number;id:string};
function Feedback(){
 const{progress}=useProgress();
 const[draft,setDraft]=useState<Draft>({answers:{},at:0,id:''});
 const[resume,setResume]=useState<Draft|null>(null);
 const[phase,setPhase]=useState<'who'|'q'|'review'|'done'|'declined'>('who');
 const[dir,setDir]=useState<1|-1>(1);
 const[bubble,setBubble]=useState('');
 const heading=useRef<HTMLHeadingElement>(null);
 const role=draft.role??'adult';
 useEffect(()=>{try{const d=JSON.parse(localStorage.getItem(draftKey)??'null') as Draft|null;if(d?.role&&d.at>0)setResume(d);}catch{/* no draft */}},[]);
 useEffect(()=>{if(draft.role)try{localStorage.setItem(draftKey,JSON.stringify(draft));}catch{/* still works in memory */}},[draft]);
 const visible=useMemo(()=>steps.filter(s=>(!s.roles||s.roles.includes(role))&&(!s.when||s.when(draft.answers))),[role,draft.answers]);
 const at=Math.min(draft.at,visible.length-1);const step=visible[at]!;
 useEffect(()=>{heading.current?.focus();},[at,phase]);

 const start=(r:Role)=>{const fresh:Draft={role:r,answers:{days:currentDay(progress)},at:0,id:crypto.randomUUID()};setDraft(fresh);setResume(null);setBubble('');setDir(1);setPhase('q');};
 const go=(to:number,b='')=>{setDir(to<at?-1:1);setBubble(b);if(to>=visible.length){setPhase('review');return;}if(to<0){setPhase('who');return;}setDraft(d=>({...d,at:to}));};
 const answer=(v:unknown,advance=true)=>{const next={...draft.answers,[step.id]:v};setDraft(d=>({...d,answers:next}));
  if(step.id==='consent'&&v===false){setPhase('declined');try{localStorage.removeItem(draftKey);}catch{/**/}return;}
  if(advance)window.setTimeout(()=>go(at+1,cheer(role,step,next)),matchMedia('(prefers-reduced-motion: reduce)').matches?0:320);};

 if(phase==='who')return <div className="fb" data-role="who">
  <div className="fb-top"><Button asChild variant="ghost" size="icon" aria-label="Close"><Link to="/profile"><X/></Link></Button></div>
  <div className="fb-hello"><Mascot className="fb-mascot fb-bob"/><div className="fb-bubble" role="status">Hi! I’m Alif. Help me get better at teaching Urdu. It takes about 3 minutes.</div></div>
  {resume&&<div className="fb-resume"><p><strong>Pick up where you left off?</strong> Your answers are saved on this device.</p>
   <div className="fb-row"><Button onClick={()=>{setDraft(resume);setPhase('q');}}>Continue</Button><Button variant="outline" onClick={()=>{setResume(null);try{localStorage.removeItem(draftKey);}catch{/**/}}}>Start again</Button></div></div>}
  <h1 ref={heading} tabIndex={-1} className="fb-q">Who’s giving feedback?</h1>
  <div className="fb-cards" role="radiogroup" aria-label="Who’s giving feedback?">{roles.map((r,i)=><button key={r.v} type="button" role="radio" aria-checked={draft.role===r.v} className="fb-card fb-stagger" style={{['--i' as string]:i}} onClick={()=>start(r.v)}>
   <span className="fb-emoji" aria-hidden>{r.emoji}</span><span><strong>{r.label}</strong><small>{r.sub}</small></span></button>)}</div>
  <p className="fb-note">No names, no recordings. <Link to="/privacy">How we handle feedback</Link></p>
 </div>;

 if(phase==='declined')return <div className="fb fb-end" data-role={role}><Mascot className="fb-mascot"/><h1 ref={heading} tabIndex={-1} className="fb-q">No problem</h1>
  <p className="fb-lead">Feedback needs a grown-up’s consent first, so nothing was saved. You can keep learning as usual.</p><Button asChild size="lg"><Link to="/">Back to learning</Link></Button></div>;

 if(phase==='review')return <Review role={role} answers={draft.answers} visible={visible} heading={heading}
  onEdit={i=>{setPhase('q');setDraft(d=>({...d,at:i}));}} onSent={()=>setPhase('done')}/>;

 if(phase==='done')return <div className="fb fb-end" data-role={role}><Mascot className="fb-mascot fb-bob"/><h1 ref={heading} tabIndex={-1} className="fb-q">Prototype: nothing was sent</h1>
  <p className="fb-lead">In the finished version, this screen appears only after Alif’s server confirms it received your answers. For now, they’re saved on this device only.</p>
  <div className="fb-row"><Button asChild size="lg"><Link to="/">Back to learning</Link></Button><Button variant="outline" size="lg" onClick={()=>{try{localStorage.removeItem(draftKey);}catch{/**/}setDraft({answers:{},at:0,id:''});setPhase('who');}}>Try another journey</Button></div></div>;

 const options=typeof step.opts==='function'?step.opts(role):step.opts??[];
 const value=draft.answers[step.id];
 return <div className="fb" data-role={role}>
  <div className="lesson-top fb-top"><Button variant="ghost" size="icon" aria-label="Back" onClick={()=>go(at-1)}><ArrowLeft/></Button>
   <div className="progress-track" role="progressbar" aria-label="Feedback progress" aria-valuemin={0} aria-valuemax={visible.length} aria-valuenow={at}><span style={{width:`${Math.round(at/visible.length*100)}%`}}/></div>
   <Button asChild variant="ghost" size="icon" aria-label="Save and close"><Link to="/profile"><X/></Link></Button></div>
  <div className="fb-guide"><Mascot className={`fb-mascot-sm ${bubble?'fb-react':''}`} key={`m${at}`}/>{bubble&&<div className="fb-bubble fb-bubble-sm" role="status" key={`b${at}`}>{bubble}</div>}</div>
  <section className={`fb-step ${dir<0?'fb-back':''}`} key={step.id} aria-labelledby="fb-q">
   <h1 id="fb-q" ref={heading} tabIndex={-1} className="fb-q">{say(step.q,role)}</h1>
   {step.hint&&<p className="fb-hint">{say(step.hint,role)}</p>}
   {step.kind==='consent'&&<Consent role={role} onAnswer={answer}/>}
   {step.kind==='single'&&<div className="fb-cards" role="radiogroup" aria-labelledby="fb-q">{options.map((o,i)=><button key={o.v} type="button" role="radio" aria-checked={value===o.v} className={`fb-card fb-stagger ${value===o.v?'selected':''}`} style={{['--i' as string]:i}} onClick={()=>answer(o.v)}>
    <span className="fb-emoji" aria-hidden>{o.emoji}</span><strong>{o.label}</strong>{value===o.v&&<Check className="fb-tick" aria-hidden/>}</button>)}</div>}
   {step.kind==='scale'&&<Faces options={kid(role)?faces3:faces5} value={value as string|undefined} big={kid(role)} onPick={v=>answer(v)}/>}
   {step.kind==='multi'&&<Multi options={options} value={(value as string[]|undefined)??[]} max={kid(role)?8:3} optional={step.optional}
    onChange={v=>answer(v,false)} onDone={()=>go(at+1,cheer(role,step,draft.answers))}/>}
   {step.kind==='text'&&<FreeText value={(value as string|undefined)??''} optional={step.optional} onChange={v=>answer(v,false)} onDone={()=>go(at+1)}/>}
   {step.kind==='days'&&<Days value={Number(value??1)} onChange={v=>answer(v,false)} onDone={()=>go(at+1,'Thanks!')}/>}
   {step.kind==='nps'&&<Nps value={value as number|undefined} onPick={v=>answer(v)}/>}
   {step.kind==='words'&&<Words value={(value as WordNote[]|undefined)??[]} day={currentDay(progress)} onChange={v=>answer(v,false)} onDone={()=>go(at+1)}/>}
   {step.kind==='handoff'&&<div className="fb-handoff"><span className="fb-emoji-xl fb-bob" aria-hidden>📱</span><Button size="lg" onClick={()=>go(at+1,'Hello again! Just a few for you.')}>I’m the grown-up</Button></div>}
  </section>
 </div>;
}

function Consent({role,onAnswer}:{role:Role;onAnswer:(v:boolean)=>void}){
 const minor=role==='child'||role==='teen'||role==='parent';
 return <div className="fb-consent">
  <ul className="fb-facts"><li>No names and no voice recordings are collected.</li><li>Answers are used only to improve Alif.</li><li>You can stop at any time.</li></ul>
  <div className="fb-cards">
   <button type="button" className="fb-card fb-yes" onClick={()=>onAnswer(true)}><span className="fb-emoji" aria-hidden>✅</span><span><strong>{minor?'I’m the parent or guardian, and I’ve signed the consent form':'I’m an invited Alif beta tester'}</strong></span></button>
   <button type="button" className="fb-card" onClick={()=>onAnswer(false)}><span className="fb-emoji" aria-hidden>✋</span><span><strong>Not yet</strong></span></button>
  </div></div>;
}

function Faces({options,value,big,onPick}:{options:Opt[];value?:string|undefined;big:boolean;onPick:(v:string)=>void}){
 return <div className={`fb-faces ${big?'big':''}`} role="radiogroup" aria-labelledby="fb-q">{options.map((o,i)=><button key={o.v} type="button" role="radio" aria-checked={value===o.v} aria-label={o.label}
  className={`fb-face fb-stagger ${value===o.v?'selected':''}`} style={{['--i' as string]:i}} onClick={()=>onPick(o.v)}><span aria-hidden>{o.emoji}</span><small>{o.label}</small></button>)}</div>;
}

function Multi({options,value,max,optional,onChange,onDone}:{options:Opt[];value:string[];max:number;optional?:boolean|undefined;onChange:(v:string[])=>void;onDone:()=>void}){
 const flip=(v:string)=>onChange(value.includes(v)?value.filter(x=>x!==v):value.length<max?[...value,v]:value);
 return <><div className="fb-tiles">{options.map((o,i)=>{const on=value.includes(o.v);return <button key={o.v} type="button" aria-pressed={on} className={`fb-tile fb-stagger ${on?'selected':''}`} style={{['--i' as string]:i}} onClick={()=>flip(o.v)}>
  <span className="fb-emoji" aria-hidden>{o.emoji}</span><span>{o.label}</span>{on&&<Check className="fb-tick" aria-hidden/>}</button>;})}</div>
  <div className="fb-actions"><Button size="lg" disabled={!value.length&&!optional} onClick={onDone}>{value.length||!optional?'Continue':'Skip'}</Button></div></>;
}

function FreeText({value,optional,onChange,onDone}:{value:string;optional?:boolean|undefined;onChange:(v:string)=>void;onDone:()=>void}){
 return <><textarea className="fb-text" value={value} maxLength={500} rows={4} aria-labelledby="fb-q" placeholder="Type here. Please don’t include names." onChange={e=>onChange(e.target.value)}/>
  <p className="fb-count" aria-live="polite">{value.length}/500</p>
  <div className="fb-actions"><Button size="lg" disabled={!value.trim()&&!optional} onClick={onDone}>{value.trim()||!optional?'Continue':'Skip'}</Button></div></>;
}

function Days({value,onChange,onDone}:{value:number;onChange:(v:number)=>void;onDone:()=>void}){
 return <div className="fb-days"><output className="fb-days-n" aria-live="polite"><strong>Day {value}</strong><small>of 90 · {daysBands[band(value)]}</small></output>
  <input type="range" min={1} max={90} value={value} aria-label="Days completed" aria-valuetext={`Day ${value} of 90`} onChange={e=>onChange(Number(e.target.value))}
   style={{['--p' as string]:`${(value-1)/89*100}%`}}/>
  <div className="fb-actions"><Button size="lg" onClick={onDone}>That’s right</Button></div></div>;
}

function Nps({value,onPick}:{value?:number|undefined;onPick:(v:number)=>void}){
 return <div className="fb-nps"><div className="fb-nps-row" role="radiogroup" aria-labelledby="fb-q">{Array.from({length:11},(_,n)=><button key={n} type="button" role="radio" aria-checked={value===n}
  className={`fb-nps-n ${value===n?'selected':''}`} onClick={()=>onPick(n)}>{n}</button>)}</div>
  <div className="fb-nps-ends" aria-hidden><span>Not likely</span><span>Very likely</span></div></div>;
}

type WordNote={word:string;where:string};
function Words({value,day,onChange,onDone}:{value:WordNote[];day:number;onChange:(v:WordNote[])=>void;onDone:()=>void}){
 const[word,setWord]=useState('');const[where,setWhere]=useState(`Day ${day}`);
 const add=()=>{if(!word.trim())return;onChange([...value,{word:word.trim().slice(0,60),where:where.trim().slice(0,60)}].slice(0,10));setWord('');};
 return <div className="fb-words">
  {value.length>0&&<ul className="fb-chips">{value.map((w,i)=><li key={i}><span lang="ur" dir="auto">{w.word}</span><small>{w.where}</small>
   <button type="button" aria-label={`Remove ${w.word}`} onClick={()=>onChange(value.filter((_,j)=>j!==i))}><X size={14}/></button></li>)}</ul>}
  <div className="fb-word-form"><label><span>Word</span><input value={word} dir="auto" maxLength={60} placeholder="کتاب or kitaab" onChange={e=>setWord(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')add();}}/></label>
   <label><span>Where</span><input value={where} maxLength={60} onChange={e=>setWhere(e.target.value)}/></label>
   <Button variant="outline" onClick={add} disabled={!word.trim()}>Add word</Button></div>
  <div className="fb-actions"><Button size="lg" onClick={onDone}>{value.length?'Continue':'No wrong words'}</Button></div></div>;
}

function Review({role,answers,visible,heading,onEdit,onSent}:{role:Role;answers:Answers;visible:Step[];heading:React.RefObject<HTMLHeadingElement|null>;onEdit:(i:number)=>void;onSent:()=>void}){
 const shown=visible.map((s,i)=>({s,i,v:answers[s.id]})).filter(x=>x.s.kind!=='consent'&&x.s.kind!=='handoff'&&x.v!==undefined&&x.v!==''&&!(Array.isArray(x.v)&&!x.v.length));
 const fmt=(s:Step,v:unknown)=>{if(s.kind==='scale')return (kid(role)?faces3:faces5).find(f=>f.v===v)?.emoji??String(v);if(s.kind==='days')return `Day ${v}`;
  if(s.kind==='words')return (v as WordNote[]).map(w=>w.word).join('، ');const o=(typeof s.opts==='function'?s.opts(role):s.opts)??[];
  if(Array.isArray(v))return v.map(x=>o.find(y=>y.v===x)?.label??x).join(', ');return o.find(y=>y.v===v)?.label??String(v);};
 return <div className="fb" data-role={role}>
  <div className="fb-guide"><Mascot className="fb-mascot-sm fb-react"/><div className="fb-bubble fb-bubble-sm" role="status">{kid(role)?'All done! Let’s check it together.':'Here’s what you told us.'}</div></div>
  <h1 ref={heading} tabIndex={-1} className="fb-q">Ready to send?</h1>
  <ul className="fb-review">{shown.map(({s,i,v})=><li key={s.id}><button type="button" onClick={()=>onEdit(i)} aria-label={`Edit: ${say(s.q,role)}`}>
   <span>{say(s.q,role)}</span><strong dir="auto">{fmt(s,v)}</strong></button></li>)}</ul>
  <p className="fb-note">Tap any answer to change it. Prototype: sending is switched off and nothing leaves this device.</p>
  <div className="fb-actions"><Button size="lg" onClick={onSent}>Send feedback</Button></div>
 </div>;
}
