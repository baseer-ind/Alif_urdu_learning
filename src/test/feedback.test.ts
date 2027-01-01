import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {validateSubmission,visibleSteps} from '@/lib/feedback-flow';
import {handleFeedback} from '@/lib/feedback.server';
import {Q} from '@/lib/feedback-copy';

const id='3f2b8c1e-9a4d-4e2f-8b1a-0c9d8e7f6a5b';
const good={id,code:'ALIF-ABCDEF1234',role:'parent',lang:'ur',consent:true,answers:{clear:'4',days:12,best:['stories','games'],words:[{word:'کتاب',where:'Day 3'}],nps:9,change:'=HYPERLINK("x")'}};
const post=(b:unknown)=>handleFeedback(new Request('http://x/api/public/feedback',{method:'POST',body:typeof b==='string'?b:JSON.stringify(b)}));

describe('feedback validation',()=>{
 it('accepts a valid parent submission and keeps only allowed values',()=>{
  const v=validateSubmission(good);expect(v.ok).toBe(true);
  if(v.ok)expect(v.value.answers).toMatchObject({clear:4,days:12,nps:9,words:[{word:'کتاب',where:'Day 3'}]});});
 it.each([
  ['consent',{...good,consent:false}],['id',{...good,id:'1'}],['role',{...good,role:'admin'}],['code',{...good,code:'abc'}],
  ['unknown:x',{...good,answers:{x:1}}],['role:harder',{...good,answers:{harder:'3'}}],['clear',{...good,answers:{clear:'9'}}],
  ['nps',{...good,answers:{nps:11}}],['best',{...good,answers:{best:['letters','hack']}}],['words',{...good,answers:{words:[{word:'a',where:'b',x:1}]}}],
  ['change',{...good,answers:{change:'x'.repeat(501)}}],
 ])('rejects %s',(err,b)=>{const v=validateSubmission(b);expect(v.ok).toBe(false);if(!v.ok)expect(v.error).toBe(err);});
 it('children answer on a 3-face scale only',()=>{
  expect(validateSubmission({...good,role:'child',answers:{clear:'2'}}).ok).toBe(false);
  expect(validateSubmission({...good,role:'child',answers:{clear:'5'}}).ok).toBe(true);});
 it('every visible question has wording for every role',()=>{
  for(const r of ['child','teen','adult','parent','educator'] as const)for(const s of visibleSteps(r,{clear:1,silent:'yes',broke:'yes',content:['forms']}))
   expect(Q[s.id]?.[r]??Q[s.id]?.d,`${r}:${s.id}`).toBeTruthy();});
 it('branches: a child never sees adult-only questions; clear answers skip the confusion question',()=>{
  const kid=visibleSteps('child',{}).map(s=>s.id);expect(kid).not.toContain('round');expect(kid).not.toContain('harder');expect(kid).toContain('handoff');
  expect(visibleSteps('adult',{clear:5}).map(s=>s.id)).not.toContain('stuck');expect(visibleSteps('adult',{clear:2}).map(s=>s.id)).toContain('stuck');});
});

describe('feedback route',()=>{
 const script=vi.fn();
 beforeEach(()=>{vi.stubEnv('FEEDBACK_SCRIPT_URL','https://script.example/exec');vi.stubEnv('FEEDBACK_SECRET','s3cret-value');vi.stubGlobal('fetch',script);script.mockReset();});
 afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});
 const answer=(o:unknown)=>script.mockResolvedValueOnce(new Response(JSON.stringify(o)));

 it('is off without its secrets',async()=>{vi.stubEnv('FEEDBACK_SECRET','');expect((await post(good)).status).toBe(503);expect(script).not.toHaveBeenCalled();});
 it('forwards a valid submission with the secret and reports success only on confirmation',async()=>{
  answer({ok:true,status:'saved'});const r=await post(good);expect(r.status).toBe(200);expect(await r.json()).toEqual({ok:true,status:'saved'});
  const sent=JSON.parse(script.mock.calls[0]![1].body);expect(sent).toMatchObject({action:'submit',secret:'s3cret-value',id,role:'parent'});});
 it('treats a duplicate as received',async()=>{answer({ok:true,status:'duplicate'});expect(await (await post(good)).json()).toEqual({ok:true,status:'duplicate'});});
 it('rejects missing consent and invalid bodies without calling the script',async()=>{
  expect((await post({...good,consent:false})).status).toBe(400);expect((await post('{nope')).status).toBe(400);expect((await post('x'.repeat(40000))).status).toBe(413);
  expect(script).not.toHaveBeenCalled();});
 it('passes the script refusing a code or a role for that code',async()=>{
  answer({ok:false,error:'role'});const r=await post(good);expect(r.status).toBe(403);expect(await r.json()).toMatchObject({error:'role'});});
 it('reports failure when the script is unreachable or answers badly',async()=>{
  script.mockRejectedValueOnce(new TypeError('network'));expect((await post(good)).status).toBe(502);
  script.mockResolvedValueOnce(new Response('<html>'));expect((await post(good)).status).toBe(502);
  answer({ok:false,error:'auth'});expect((await post(good)).status).toBe(502);answer({ok:false,error:'write'});expect((await post(good)).status).toBe(502);});
 it('checks a code for a role',async()=>{answer({ok:true,invite:'family'});const r=await post({check:true,code:'ALIF-ABCDEF1234',role:'child'});
  expect(await r.json()).toEqual({ok:true,invite:'family'});expect(JSON.parse(script.mock.calls[0]![1].body)).toMatchObject({action:'check',role:'child'});});
 it('stops at the daily limit',async()=>{
  const db=(globalThis as {__env__?:{PREVIEW_USAGE?:unknown}}).__env__!;const real=db.PREVIEW_USAGE;
  db.PREVIEW_USAGE={prepare:()=>({bind:()=>({first:async()=>({n:301})})})};
  try{expect((await post(good)).status).toBe(429);}finally{db.PREVIEW_USAGE=real;}expect(script).not.toHaveBeenCalled();});
});
