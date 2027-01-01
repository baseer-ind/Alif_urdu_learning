import {describe,expect,it} from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {urduUI} from '@/lib/urdu-ui';
import {copy,text} from '@/lib/learning';
import {resumedCopy} from '@/lib/lesson-resume';

// Every interface string in the six guide languages: each present, each in its own script.
// Course content (curriculum.ts, stories.ts) and single-word meanings keep English meanings for Urdu by design:
// the Urdu word itself is what the learner is reading.
const lit=String.raw`'(?:[^'\\]|\\.)*'`;
const call=new RegExp(String.raw`\btext\(\s*(${lit})\s*,\s*(${lit})\s*,\s*(${lit})\s*,\s*(${lit})\s*,\s*(${lit})\s*(?:,\s*(${lit}))?\s*\)`,'g');
const script={hi:/[\u0900-\u097F]/,ar:/[\u0600-\u06FF]/,bn:/[\u0980-\u09FF]/,ur:/[\u0600-\u06FF]/};
// Not reachable in a production build: cloud narration is refused there, and joining is a review-only lesson.
const reviewOnly=['Cloud narration needs the tester access code','The narration limit is reached for now','joining.ts'];
const files=(dir:string):string[]=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='test'?[]:files(path.join(dir,d.name))):/\.tsx?$/.test(d.name)?[path.join(dir,d.name)]:[]);
const unq=(s:string)=>s.slice(1,-1).replace(/\\'/g,"'");
const calls=files('src').flatMap(f=>[...fs.readFileSync(f,'utf8').matchAll(call)].map(m=>({f,v:m.slice(1).map(x=>x===undefined?undefined:unq(x))})));

describe('translations',()=>{
  it('finds the interface strings', ()=>{expect(calls.length).toBeGreaterThan(1000);});
  it('each language is written in its own script', ()=>{
    const bad=calls.flatMap(({f,v})=>(['hi','ar','bn','ur'] as const).flatMap((k,i)=>{const s=v[[1,2,3,5][i]!];return s!==undefined&&s.replace(/\$\{[^}]*\}/g,'').trim()&&!script[k].test(s)?[`${f}: ${k} "${s}"`]:[];}));
    expect(bad).toEqual([]);
  });
  it('no interface screen falls back to English for Urdu learners', ()=>{
    const content=/src[\\/]lib[\\/](curriculum|stories)\.ts$/;
    const missing=calls.filter(({f,v})=>!content.test(f)&&v[5]===undefined&&!(v[0]! in urduUI)&&/\s/.test(v[0]!)&&!reviewOnly.some(r=>f.endsWith(r)||v[0]!.startsWith(r))).map(({f,v})=>`${f}: ${v[0]}`);
    expect(missing).toEqual([]);
  });
  it('the launch strings exist in all six languages', ()=>{
    for(const t of [copy.offlineNote,resumedCopy]){for(const k of ['en','hi','ar','bn','es','ur'] as const)expect(t[k]?.trim(),k).toBeTruthy();expect(t.ur).not.toBe(t.en);}
    expect(text('Privacy','','','','').ur).toBe('رازداری');
  });
  it('the offline page has every language and uses the app’s words', ()=>{
    const html=fs.readFileSync('public/offline.html','utf8');
    for(const k of ['en','hi','ar','bn','es','ur'])expect(html).toMatch(new RegExp(`\\b${k}:\\{title:`));
    expect(html).toContain('ऑफ़लाइन पढ़ें');expect(html).toContain('آف لائن پڑھیں');expect(html).toContain('Estudia sin conexión');
  });
});
