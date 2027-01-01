// Downloading a part of the course for offline study: its pages and the static recordings it uses,
// stored in the same caches the offline worker reads, so nothing is fetched twice.
import {plan,partDays,type Part} from './plan';
import {curriculum} from './curriculum';
import {letters,normalizeWords} from './learning';
import {stories} from './stories';
import {spokenWords} from './urdu-tts-content';
import {libraryFile,withheld} from './pronunciation';
import {audioLibrary} from './audio-library';

export type SectionId = 'part-1'|'part-2'|'part-3'|'stories';
export const sectionIds:SectionId[] = ['part-1','part-2','part-3','stories'];
// shortcut: pages are sized by an average, measured on the built app; recordings use their real sizes.
const pageBytes = 20_000;

export function sectionContent(id:SectionId):{pages:string[];texts:string[]} {
 if(id==='stories')return {pages:['/stories',...stories.map(s=>`/story/${s.id}`)],texts:stories.flatMap(s=>s.sentences.flatMap(x=>[x.urdu,...normalizeWords(x.urdu),...spokenWords(x.urdu)]))};
 const [from,to]=partDays[Number(id.slice(5)) as Part];const days=plan.slice(from-1,to);
 const lessons=days.flatMap(d=>d.activities.flatMap(a=>a.kind==='lesson'?[a.lesson]:[]));
 const texts=lessons.flatMap(n=>{const d=curriculum[n-1];if(!d)return [];
  return d.kind==='letters'?d.letters.flatMap(i=>{const l=letters[i];return l?[l.glyph,l.word]:[];}):d.items.flatMap(it=>[it.main,...(it.parts??[]),...normalizeWords(it.main)]);});
 return {pages:[...days.map(d=>`/day/${d.day}`),...lessons.map(n=>`/lesson/${n}`)],texts};
}

type Manifest = {items:{file:string;bytes:number}[]};
let manifest:Promise<Map<string,number>>|undefined;
const sizes = () => manifest ??= fetch(`${audioLibrary}/manifest.json`).then(r=>r.json() as Promise<Manifest>).then(m=>new Map(m.items.map(i=>[i.file,i.bytes])));

export type Plan = {id:SectionId;pages:string[];audio:string[];bytes:number};
export async function planSection(id:SectionId):Promise<Plan> {
 const {pages,texts}=sectionContent(id);const known=await sizes();
 // Only recordings that exist in the library; withheld ones are never played, so never stored.
 const files=new Set<string>();
 for(const text of new Set(texts)){if(withheld(text))continue;for(const slow of [false,true]){const f=await libraryFile(text,slow);if(known.has(f))files.add(f);}}
 const audio=[...files].map(f=>`${audioLibrary}/${f}`);
 return {id,pages,audio,bytes:pages.length*pageBytes+[...files].reduce((n,f)=>n+(known.get(f)??0),0)};
}

const stores = async () => ({pages:await caches.open('alif-pages'),audio:await caches.open('alif-audio')});
export async function storedCount(p:Plan):Promise<number> {
 const c=await stores();const hits=await Promise.all([...p.pages.map(u=>c.pages.match(u)),...p.audio.map(u=>c.audio.match(u))]);return hits.filter(Boolean).length;
}
export async function download(p:Plan,onStep:(done:number,total:number)=>void,signal?:AbortSignal):Promise<number> {
 const c=await stores();const jobs=[...p.pages.map(u=>[c.pages,u] as const),...p.audio.map(u=>[c.audio,u] as const)];let done=0,failed=0;
 // Four at a time: quick on a phone without flooding a weak connection.
 const next=async():Promise<void>=>{while(jobs.length&&!signal?.aborted){const [cache,u]=jobs.shift()!;try{if(!(await cache.match(u)))await cache.add(u);}catch{failed++;}onStep(++done,p.pages.length+p.audio.length);}};
 await Promise.all([0,1,2,3].map(next));return failed;
}
// Removing keeps whatever another downloaded section still needs.
export async function remove(p:Plan,keep:Plan[]):Promise<void> {
 const c=await stores();const kept=new Set(keep.flatMap(k=>[...k.pages,...k.audio]));
 await Promise.all([...p.pages.filter(u=>!kept.has(u)).map(u=>c.pages.delete(u)),...p.audio.filter(u=>!kept.has(u)).map(u=>c.audio.delete(u))]);
}
