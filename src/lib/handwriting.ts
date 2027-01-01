// Handwriting practice: a drawing engine that knows nothing about Urdu, and stroke data kept apart from it.
// The engine only checks that ink follows a given path, in order and direction. It never judges whether
// handwriting is correct: that needs educator-approved stroke data, and free writing is compared by eye.
import {text} from './learning';

export type Pt=[number,number];
// Coordinates are in a 320 x 220 box. A body stroke has checkpoints sampled along its path; a dot has one.
export type StrokeModel={path:string;cps:Pt[];kind:'body'|'dot'};
export type LetterModel={glyph:string;strokes:StrokeModel[];status:'demo-placeholder'|'educator-approved'};

// shortcut: hand-drawn demonstration paths for the prototype only, not verified Urdu stroke order.
// Replace with educator-approved data (same shape) before any learner-facing release.
const beBody='M 262 92 C 272 114 266 140 240 146 C 196 156 120 156 80 146 C 58 140 50 126 54 108';
const beCps:Pt[]=[[262,92],[265,122],[245,144],[214,150],[184,153],[152,153],[121,152],[90,148],[62,137],[54,108]];
const dot=(x:number,y:number):StrokeModel=>({path:`M ${x} ${y} l 0.1 0`,cps:[[x,y]],kind:'dot'});
export const demoStrokes:LetterModel[]=[
 {glyph:'ا',status:'demo-placeholder',strokes:[{path:'M 172 40 C 168 80 162 130 156 176',kind:'body',cps:[[172,40],[170,62],[167,86],[164,110],[161,134],[158,156],[156,176]]}]},
 {glyph:'ب',status:'demo-placeholder',strokes:[{path:beBody,cps:beCps,kind:'body'},dot(160,186)]},
 {glyph:'ت',status:'demo-placeholder',strokes:[{path:beBody,cps:beCps,kind:'body'},dot(176,112),dot(144,112)]},
 {glyph:'ن',status:'demo-placeholder',strokes:[{path:'M 238 70 C 262 112 252 168 180 172 C 112 176 76 150 80 104',kind:'body',cps:[[238,70],[249,100],[247,131],[228,157],[199,169],[167,172],[136,170],[106,159],[85,135],[80,104]]},dot(166,120)]},
];
export const placeholderNote=text('Demonstration path: not yet reviewed by a teacher','प्रदर्शन रेखा: अभी शिक्षक ने नहीं जाँची','مسار توضيحي: لم يراجعه معلّم بعد','প্রদর্শনী রেখা: এখনো শিক্ষক দেখেননি','Trazo de demostración: aún sin revisar por un docente','نمونے کی لکیر: ابھی استاد نے نہیں جانچی');

export type Trace={stroke:number;cp:number;off:number;wrongStart:boolean;penOff:boolean;done:boolean};
export const startTrace=():Trace=>({stroke:0,cp:0,off:0,wrongStart:false,penOff:false,done:false});
const dist=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const hit=30,offPath=48;

// One point of ink. Checkpoints must be reached in order, so the direction and order are checked too.
export function feedPoint(m:LetterModel,s:Trace,p:Pt):Trace{
 if(s.done)return s;const st=m.strokes[s.stroke]!;const next=st.cps[s.cp]!;
 // A stroke begun at the wrong end does not count; lifting the pen (penDown) starts afresh.
 if(s.wrongStart)return s;
 if(dist(p,next)<hit){const cp=s.cp+1;if(cp<st.cps.length)return {...s,cp};
  const stroke=s.stroke+1;return {...s,stroke,cp:0,done:stroke===m.strokes.length};}
 if(s.cp===0){return st.cps.length>1&&dist(p,st.cps.at(-1)!)<hit?{...s,wrongStart:true}:s;}
 // Off the path counts once per pen-down, so one wobble is not punished many times.
 if(!s.penOff&&Math.min(...st.cps.map(c=>dist(p,c)))>offPath)return {...s,off:s.off+1,penOff:true};
 return s;}

export const penDown=(s:Trace):Trace=>({...s,penOff:false,wrongStart:false});

// Pointer events can be far apart on a fast swipe; step along the segment so no checkpoint is jumped.
export function feedSegment(m:LetterModel,s:Trace,a:Pt,b:Pt):Trace{
 const n=Math.max(1,Math.ceil(dist(a,b)/8));let r=s;
 for(let i=1;i<=n;i++)r=feedPoint(m,r,[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);return r;}

// Replays whole strokes: used after undo, so the trace state always matches the ink on screen.
export function replay(m:LetterModel,strokes:Pt[][]):Trace{
 let s=startTrace();for(const st of strokes){s=penDown(s);s=feedPoint(m,s,st[0]!);for(let i=1;i<st.length;i++)s=feedSegment(m,s,st[i-1]!,st[i]!);}return s;}

// Share of the guide followed so far, for the progress fill.
export function traced(m:LetterModel,s:Trace){const total=m.strokes.reduce((n,st)=>n+st.cps.length,0);
 const doneCps=m.strokes.slice(0,s.stroke).reduce((n,st)=>n+st.cps.length,0)+(s.done?0:s.cp);return doneCps/total;}

// Assistance is removed one step at a time: full guide, light guide, start point only, nothing.
// A clean trace removes one step; leaving the path twice or starting at the wrong end adds one back.
export type Assist=0|1|2|3;
export const nextAssist=(a:Assist,t:Pick<Trace,'off'|'wrongStart'>):Assist=>
 t.wrongStart||t.off>=2?Math.max(0,a-1) as Assist:t.off===0?Math.min(3,a+1) as Assist:a;

// Saved help levels (alif-writing-v1). A damaged or hand-edited value falls back to full help for that
// item only, never to an out-of-range level.
export function parseAssist(raw:string|null):Record<string,Assist>{
 let v:unknown;try{v=JSON.parse(raw??'{}');}catch{return {};}
 if(!v||typeof v!=='object'||Array.isArray(v))return {};
 return Object.fromEntries(Object.entries(v).filter((e):e is [string,Assist]=>[0,1,2,3].includes(e[1] as number)));}

// Smooth ink: quadratic curves through the midpoints of the sampled points.
export function inkPath(pts:Pt[]){if(!pts.length)return '';const [x0,y0]=pts[0]!;if(pts.length<3)return `M ${x0} ${y0} `+pts.map(p=>`L ${p[0]} ${p[1]}`).join(' ');
 let d=`M ${x0} ${y0}`;for(let i=1;i<pts.length-1;i++){const [x,y]=pts[i]!,[nx,ny]=pts[i+1]!;d+=` Q ${x} ${y} ${(x+nx)/2} ${(y+ny)/2}`;}const l=pts.at(-1)!;return d+` L ${l[0]} ${l[1]}`;}

// Tracing over the font's own letter, for every letter: no stroke order or direction is claimed, only
// whether the ink stays on the letter (inside) and how much of the letter, dots included, it covers.
// mask: 1 where the letter is drawn, row by row, w x h. ink: the learner's points, already spaced ~2px apart.
export function shapeScore(mask:Uint8Array,w:number,h:number,ink:Pt[],r=12):{inside:number;covered:number} {
 const stamp=(grid:Uint8Array,x0:number,y0:number)=>{for(let y=Math.max(0,y0-r);y<=Math.min(h-1,y0+r);y++)for(let x=Math.max(0,x0-r);x<=Math.min(w-1,x0+r);x++)if((x-x0)**2+(y-y0)**2<=r*r)grid[y*w+x]=1;};
 const near=new Uint8Array(w*h),inked=new Uint8Array(w*h);let letter=0,hit=0,on=0;
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(mask[y*w+x])stamp(near,x,y);
 for(const [x,y] of ink){const px=Math.round(x),py=Math.round(y);if(px<0||py<0||px>=w||py>=h)continue;stamp(inked,px,py);if(near[py*w+px])on++;}
 for(let i=0;i<w*h;i++)if(mask[i]){letter++;if(inked[i])hit++;}
 return {inside:ink.length?on/ink.length:0,covered:letter?hit/letter:0};
}
export const traceGood=(s:{inside:number;covered:number})=>s.inside>=.75&&s.covered>=.6;
// Points every ~2px along a segment, so a fast stroke leaves no gaps.
export const fill=(a:Pt,b:Pt):Pt[]=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n] as Pt);};
