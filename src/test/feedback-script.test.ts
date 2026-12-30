import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHmac} from 'node:crypto';

// Runs docs/beta/alif-feedback-backend.gs against an in-memory spreadsheet.
type Row=unknown[];
function sheet(rows:Row[]){let failAppend=false;const opened={n:0};
 const s={rows,failNext(){failAppend=true;},
  getLastRow:()=>rows.length,appendRow(r:Row){if(failAppend){failAppend=false;throw new Error('quota');}rows.push(r);},
  getDataRange:()=>({getValues:()=>rows.map(r=>[...r])}),
  getRange(a:string|number,_c?:number){if(typeof a==='string')return{createTextFinder:(t:string)=>({matchEntireCell:()=>({findNext:()=>rows.slice(1).some(r=>r[1]===t)})})};
   return{setValues:(v:Row[])=>{rows.push(...v);}};},opened};return s;}
function load(){
 const props:Record<string,string>={SHEET_ID:'x',FEEDBACK_SECRET:'s'.repeat(40),INVITE_PEPPER:'pepper',ADMIN_KEY:'k'.repeat(40)};let touched=0;
 const tabs:Record<string,ReturnType<typeof sheet>>={'App responses':sheet([['h']]),'Pronunciation notes':sheet([['h']]),Invites:sheet([['h']])};
 const g={PropertiesService:{getScriptProperties:()=>({getProperty:(k:string)=>props[k]??null,setProperty:(k:string,v:string)=>{props[k]=v;}})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  SpreadsheetApp:{openById:()=>{touched++;return{getSheetByName:(n:string)=>tabs[n]};},flush:()=>{}},
  ContentService:{createTextOutput:(s:string)=>({setMimeType:()=>JSON.parse(s)}),MimeType:{JSON:1}},
  Utilities:{computeHmacSha256Signature:(c:string,p:string)=>[...createHmac('sha256',p).update(c).digest()].map(b=>b>127?b-256:b),getUuid:()=>crypto.randomUUID()},
  Logger:{log:()=>{}},findForm_:()=>null,
  HtmlService:{createHtmlOutput:(h:string)=>({h,setTitle(){return this;},addMetaTag(){return this;}})},ScriptApp:{getService:()=>({getUrl:()=>'https://script.example/exec'})}};
 const api=new Function(...Object.keys(g),readFileSync('docs/beta/alif-feedback-backend.gs','utf8')+';return{doPost,doGet,hash_};')(...Object.values(g));
 const invite=(code:string,type:string,o:{active?:boolean;days?:number;test?:boolean}={})=>tabs['Invites']!.rows.push(['INV-'+code.slice(-4),api.hash_(code),type,o.active??true,new Date(Date.now()+(o.days??30)*864e5),o.test??false,'']);
 const post=(b:Record<string,unknown>)=>api.doPost({postData:{contents:JSON.stringify({secret:props['FEEDBACK_SECRET'],action:'submit',consent:true,id:crypto.randomUUID(),role:'parent',lang:'en',answers:{},...b})}});
 return{tabs,invite,post,api,touched:()=>touched};}

describe('Apps Script feedback backend',()=>{
 it('authenticates before touching the spreadsheet',()=>{const t=load();expect(t.post({secret:'wrong'})).toEqual({ok:false,error:'auth'});expect(t.touched()).toBe(0);});
 it('stores a hash and a reference, never the code, and flags test invites',()=>{const t=load();t.invite('ALIF-FAMILY00001','family',{test:true});
  const r=t.post({code:'ALIF-FAMILY00001',answers:{words:[{word:'کتاب',where:'Day 3'}]}});expect(r).toEqual({ok:true,status:'saved'});
  const all=JSON.stringify(Object.values(t.tabs).map(s=>s.rows));expect(all).not.toContain('ALIF-FAMILY00001');
  const row=t.tabs['App responses']!.rows[1]!;expect(row.slice(2,6)).toEqual(['parent','family','INV-0001',true]);expect(t.tabs['Pronunciation notes']!.rows).toHaveLength(2);});
 it('refuses wrong-type, revoked and expired codes',()=>{const t=load();t.invite('ALIF-ADULT000001','adult');t.invite('ALIF-REVOKED0001','family',{active:false});t.invite('ALIF-EXPIRED0001','family',{days:-1});
  expect(t.post({code:'ALIF-ADULT000001',role:'child'})).toEqual({ok:false,error:'role'});
  expect(t.post({code:'ALIF-REVOKED0001'})).toEqual({ok:false,error:'code'});expect(t.post({code:'ALIF-EXPIRED0001'})).toEqual({ok:false,error:'code'});
  expect(t.tabs['App responses']!.rows).toHaveLength(1);});
 it('a failed response write reports failure; the retry saves once without duplicating notes',()=>{const t=load();t.invite('ALIF-FAMILY00002','family');
  const id=crypto.randomUUID(),b={id,code:'ALIF-FAMILY00002',answers:{words:[{word:'پانی',where:'Day 4'},{word:'گھر',where:'Story 2'}]}};
  t.tabs['App responses']!.failNext();expect(t.post(b)).toEqual({ok:false,error:'write'});
  expect(t.post(b)).toEqual({ok:true,status:'saved'});expect(t.post(b)).toEqual({ok:true,status:'duplicate'});
  expect(t.tabs['App responses']!.rows).toHaveLength(2);expect(t.tabs['Pronunciation notes']!.rows).toHaveLength(3);});

 it('invite page: refused without the admin key; makes working links and stores only hashes',()=>{const t=load();
  expect(t.api.doGet({parameter:{admin:'wrong',type:'adult'}}).h).toBe('Not found.');expect(t.touched()).toBe(0);
  const page=t.api.doGet({parameter:{admin:'k'.repeat(40),type:'family',count:'2',days:'30',note:'CF-12'}}).h as string;
  const codes=[...page.matchAll(/feedback\?invite=(ALIF-[0-9A-F]{12})/g)].map(m=>m[1]!);expect(new Set(codes).size).toBe(2);
  expect(JSON.stringify(t.tabs['Invites']!.rows)).not.toContain(codes[0]);expect(t.tabs['Invites']!.rows[1]![6]).toBe('CF-12');
  expect(t.post({code:codes[0],role:'child'})).toEqual({ok:true,status:'saved'});});
});
