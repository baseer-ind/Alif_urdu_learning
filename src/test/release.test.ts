import {readFileSync} from 'node:fs';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {award,normalizeProgress} from '@/lib/learning';
import {parseAssist} from '@/lib/handwriting';
import * as handwriting from '@/lib/handwriting';
import {nonJoining,positionsOf} from '@/lib/joining';
import {recordAttempt} from '@/lib/mastery';

describe('release candidate: combined safeguards',()=>{
 afterEach(()=>{vi.unstubAllEnvs();vi.resetModules();});

 it('answers provisional lessons with Not Found outside the review build',async()=>{
  vi.stubEnv('DEV',false);vi.stubEnv('VITE_ALIF_REVIEW','');
  const prod=await import('@/lib/review');expect(prod.reviewBuild).toBe(false);
  expect(()=>prod.reviewOnly()).toThrow();
  vi.resetModules();vi.stubEnv('VITE_ALIF_REVIEW','1');
  const review=await import('@/lib/review');expect(review.reviewBuild).toBe(true);
  expect(()=>review.reviewOnly()).not.toThrow();
 });

 it('keeps an older saved record and the new word skills side by side',()=>{
  const letter=recordAttempt(undefined,'letter:ب',{kind:'find',wrong:0,hints:0},'2026-12-01');
  const word=recordAttempt(undefined,'word:پانی',{kind:'recall',wrong:0,hints:0},'2026-12-02');
  const old={language:'ur',placement:'beginner',xp:120,completed:[1,2],tasks:['lesson-1','lesson-2'],dates:['2026-12-01'],curriculumVersion:3,skills:letter};
  const p=normalizeProgress(JSON.parse(JSON.stringify({...old,skills:{...letter,...word}})));
  expect(p).toMatchObject({xp:120,completed:[1,2],tasks:['lesson-1','lesson-2']});
  expect(p.skills).toEqual({...letter,...word});
 });

 it('never awards XP twice for the same task',()=>{
  const p=normalizeProgress({});const once=award(p,'lesson-1',50,1);
  expect(award(once,'lesson-1',50,1).xp).toBe(50);
 });

 it('ignores damaged writing-help settings instead of using them',()=>{
  for(const raw of [null,'','not json','"x"','[1,2]','null','7'])expect(parseAssist(raw)).toEqual({});
  expect(parseAssist(JSON.stringify({'ب:letter':2,'ا:letter':9,'ت:end':'3','ن:start':-1,'پ:word':1.5}))).toEqual({'ب:letter':2});
 });

 it('has one shared source for joining rules',()=>{
  expect('formsOf' in handwriting||'formText' in handwriting).toBe(false);
  for(const g of nonJoining)expect(positionsOf(g)).toEqual(['alone','end']);
 });
});

describe('tester access to paid speech routes',()=>{
 afterEach(()=>{vi.unstubAllEnvs();});
 const req=(code?:string)=>new Request('http://x/api',{method:'POST',headers:code?{'x-alif-access-key':code}:{}});
 it('production builds refuse paid speech outright, even with keys and a code configured',async()=>{
  vi.stubEnv('DEV',false);vi.stubEnv('VITE_ALIF_REVIEW','');vi.stubEnv('PREVIEW_ACCESS_CODE','tester-code-123');vi.stubEnv('GOOGLE_TTS_API_KEY','k');
  const {previewDenied}=await import('@/lib/preview-access.server');
  expect(previewDenied(req('tester-code-123'))?.status).toBe(503);
  const fetchSpy=vi.spyOn(globalThis,'fetch');const {handleUrduTts}=await import('@/lib/urdu-tts.server');
  expect((await handleUrduTts(new Request('http://x/api',{method:'POST',body:JSON.stringify({text:'پانی'})}))).status).toBe(503);
  expect(fetchSpy).not.toHaveBeenCalled();fetchSpy.mockRestore();
 });
 it('refuses a missing or wrong code and accepts the right one',async()=>{
  vi.stubEnv('PREVIEW_ACCESS_CODE','tester-code-123');const {previewDenied}=await import('@/lib/preview-access.server');
  for(const c of [undefined,'','tester-code-12','tester-code-1234','TESTER-CODE-123'])expect(previewDenied(req(c))?.status).toBe(401);
  expect(previewDenied(req('tester-code-123'))).toBeNull();expect(previewDenied(req(' tester-code-123 '))).toBeNull();
 });
 it('guards both paid handlers before any work',async()=>{
  vi.stubEnv('PREVIEW_ACCESS_CODE','tester-code-123');vi.stubEnv('GOOGLE_TTS_API_KEY','k');vi.stubEnv('GOOGLE_STT_API_KEY','k');
  const {handleUrduTts}=await import('@/lib/urdu-tts.server');const {handleUrduStt}=await import('@/lib/urdu-stt.server');
  const body=(b:object)=>new Request('http://x',{method:'POST',body:JSON.stringify(b)});
  expect((await handleUrduTts(body({text:'ا'}))).status).toBe(401);
  expect((await handleUrduStt(body({audio:'A'.repeat(200)}))).status).toBe(401);
 });
 it('in production, refuses the speech check without adult consent and never calls Google',async()=>{
  vi.stubEnv('PREVIEW_ACCESS_CODE','');vi.stubEnv('GOOGLE_STT_API_KEY','k');const google=vi.fn();vi.stubGlobal('fetch',google);
  const {handleUrduStt}=await import('@/lib/urdu-stt.server');
  const audio=readFileSync('src/test/fixtures/short3.ogg').toString('base64');
  expect((await handleUrduStt(new Request('http://x',{method:'POST',body:JSON.stringify({audio})}))).status).toBe(403);
  expect((await handleUrduStt(new Request('http://x',{method:'POST',headers:{'x-alif-cloud-consent':'adult'},body:JSON.stringify({audio:readFileSync('src/test/fixtures/long17.ogg').toString('base64')})}))).status).toBe(413);
  expect(google).not.toHaveBeenCalled();vi.unstubAllGlobals();
 });
 it('uses the cloud check only for an adult who turned it on',async()=>{
  const {cloudAllowed,cloudConsentKey}=await import('@/lib/urdu-stt-client');
  const as=(learner:string,consent:boolean)=>{localStorage.setItem('alif-progress-v1',JSON.stringify({learner}));if(consent)localStorage.setItem(cloudConsentKey,'yes');else localStorage.removeItem(cloudConsentKey);return cloudAllowed();};
  expect([as('adult',true),as('adult',false),as('teen',true),as('child',true)]).toEqual([true,false,false,false]);
  localStorage.clear();
 });
 it('counts paid calls per day and kind, refuses past the limit, and fails closed without the database',async()=>{
  vi.stubEnv('PREVIEW_ACCESS_CODE','tester-code-123');const {previewOverLimit,previewLimits}=await import('@/lib/preview-access.server');
  const g=globalThis as {__env__?:unknown};const before=g.__env__;
  try{
   g.__env__={};expect((await previewOverLimit('stt'))?.status).toBe(503);
   const rows=new Map<string,number>();
   g.__env__={PREVIEW_USAGE:{prepare:(sql:string)=>({bind:(day:string,kind:string)=>({first:async()=>{expect(sql).toMatch(/ON CONFLICT/);const n=(rows.get(day+kind)??0)+1;rows.set(day+kind,n);return {n};}})})}};
   const day=new Date('2026-12-21T10:00:00Z');
   for(let i=0;i<previewLimits.stt;i++)expect(await previewOverLimit('stt',day)).toBeNull();
   expect((await previewOverLimit('stt',day))?.status).toBe(429);
   expect(await previewOverLimit('tts',day)).toBeNull(); // separate budget
   expect(await previewOverLimit('stt',new Date('2026-12-22T00:00:01Z'))).toBeNull(); // new UTC day
   g.__env__={PREVIEW_USAGE:{prepare:()=>({bind:()=>({first:async()=>{throw new Error('down');}})})}};
   expect((await previewOverLimit('tts',day))?.status).toBe(503);
   vi.stubEnv('PREVIEW_ACCESS_CODE','');g.__env__={};expect((await previewOverLimit('stt',day))?.status).toBe(503); // production: limited too, closed without the database
  }finally{g.__env__=before;}
 });
 it('caps tester recordings near 15 s and checks the limit before calling Google',async()=>{
  vi.stubEnv('PREVIEW_ACCESS_CODE','tester-code-123');vi.stubEnv('GOOGLE_STT_API_KEY','k');
  const {previewMaxBase64}=await import('@/lib/preview-access.server');const {handleUrduStt}=await import('@/lib/urdu-stt.server');
  const g=globalThis as {__env__?:unknown};const before=g.__env__;g.__env__={};
  const fetchSpy=vi.spyOn(globalThis,'fetch');
  try{
   const post=(audio:string)=>handleUrduStt(new Request('http://x',{method:'POST',headers:{'x-alif-access-key':'tester-code-123','x-alif-cloud-consent':'adult'},body:JSON.stringify({audio})}));
   expect((await post('A'.repeat(previewMaxBase64+5000))).status).toBe(413);
   const fx=(f:string)=>readFileSync('src/test/fixtures/'+f).toString('base64');
   expect((await post('A'.repeat(200))).status).toBe(400); // not a recording
   for(const f of ['chrome17.webm','long17.ogg'])expect((await post(fx(f))).status).toBe(413); // over 15 s, small files
   for(const f of ['chrome3.webm','short3.ogg'])expect((await post(fx(f))).status).toBe(503); // no usage database: refused before Google
   expect(fetchSpy).not.toHaveBeenCalled();
  }finally{g.__env__=before;fetchSpy.mockRestore();}
 });
 it('reads recording length from the container, not the file size',async()=>{
  const {audioSeconds}=await import('@/lib/audio-duration');
  const sec=(f:string)=>audioSeconds(new Uint8Array(readFileSync('src/test/fixtures/'+f)));
  expect(sec('chrome3.webm')).toBeCloseTo(2.9,0);expect(sec('chrome17.webm')).toBeCloseTo(16.9,0);
  expect(sec('long17.ogg')).toBeCloseTo(17,0);expect(sec('short3.ogg')).toBeCloseTo(3,0);
  expect(audioSeconds(new Uint8Array(64))).toBeUndefined();
  expect(audioSeconds(new Uint8Array(readFileSync('src/test/fixtures/chrome3.webm')).slice(0,40))).toBeUndefined();
 });
});
