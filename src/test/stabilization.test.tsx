import {act,renderHook,waitFor} from '@testing-library/react';
import {Blob as NodeBlob} from 'node:buffer';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {pruneNarrationCache} from '@/lib/urdu-tts-client';
import {backupKey,progressKey,saveProgress,unreadablePrefix} from '@/lib/progress';
import {initialProgress} from '@/lib/learning';
import {cloudSttSupported,resetCloudSttState,startCloudRecognition} from '@/lib/urdu-stt-client';
import {useReadAloud} from '@/hooks/use-read-aloud';

// A Storage with a byte budget, like a browser's ~5 MB localStorage, that throws
// QuotaExceededError when a write would go over it.
class QuotaStorage implements Storage {
 private data=new Map<string,string>();
 constructor(private capacity:number){}
 private used(except?:string){let n=0;for(const [k,v] of this.data)if(k!==except)n+=k.length+v.length;return n;}
 get length(){return this.data.size;}
 key(i:number){return [...this.data.keys()][i]??null;}
 getItem(k:string){return this.data.get(k)??null;}
 setItem(k:string,v:string){if(this.used(k)+k.length+v.length>this.capacity)throw new DOMException('Quota exceeded','QuotaExceededError');this.data.set(k,String(v));}
 removeItem(k:string){this.data.delete(k);}
 clear(){this.data.clear();}
 [name:string]:unknown;
}
const narration=(text:string)=>`alif-urdu-audio-v2:ur-IN-Chirp3-HD-Algieba:${text}`;
const signed=(expires=Date.now()+1e6)=>JSON.stringify({url:'https://audio.example/a.mp3',expires});
const inline=(size:number)=>JSON.stringify({url:'data:audio/mp3;base64,'+'A'.repeat(size),expires:Date.now()+1e6});
const progress={...initialProgress,language:'en' as const,xp:250,completed:[1,2,3],tasks:['lesson-1','lesson-2','lesson-3']};

describe('Narration cache never crowds out learner progress',()=>{
 it('prunes only expired, inline, oversized or unreadable narration and never other keys',()=>{
  const s=new QuotaStorage(1e7);
  s.setItem(progressKey,'{"xp":1}');s.setItem(backupKey,'{"xp":1}');s.setItem(`${unreadablePrefix}1`,'broken');s.setItem('someone-else','keep');
  s.setItem(narration('a'),signed());s.setItem(narration('b'),signed(Date.now()-1));s.setItem(narration('c'),inline(10));
  s.setItem(narration('d'),inline(100000));s.setItem(narration('e'),'not json');s.setItem(narration('f'),JSON.stringify({url:'javascript:alert(1)',expires:Date.now()+1e6}));
  expect(pruneNarrationCache(s)).toBe(5);
  expect([...Array(s.length)].map((_,i)=>s.key(i)).sort()).toEqual([progressKey,backupKey,`${unreadablePrefix}1`,narration('a'),'someone-else'].sort());
  expect(pruneNarrationCache(s,{all:true})).toBe(1);
  expect(s.getItem(progressKey)).toBe('{"xp":1}');expect(s.getItem(backupKey)).toBe('{"xp":1}');expect(s.getItem('someone-else')).toBe('keep');
 });
 it('saves progress into storage that old inline narration had filled, keeping everything else',()=>{
  const s=new QuotaStorage(59800);
  s.setItem('someone-else','keep');
  for(let i=0;i<5;i++)s.setItem(narration(`w${i}`),inline(11800));
  expect(()=>s.setItem('probe','x'.repeat(300))).toThrow();
  expect(saveProgress(s,progress)).toBe(true);
  expect(JSON.parse(s.getItem(progressKey)!).xp).toBe(250);expect(JSON.parse(s.getItem(backupKey)!).completed).toEqual([1,2,3]);
  expect(s.getItem('someone-else')).toBe('keep');
  expect([...Array(s.length)].map((_,i)=>s.key(i)).filter(k=>k!.startsWith('alif-urdu-audio-v1:'))).toEqual([]);
 });
 it('reports a failed save without deleting saved progress when nothing can be freed',()=>{
  const s=new QuotaStorage(1200);
  s.setItem(progressKey,'{"xp":10}');s.setItem('someone-else','x'.repeat(900));
  expect(saveProgress(s,{...progress,name:'x'.repeat(60)})).toBe(false);
  // Nothing was deleted: the main copy holds old or new progress, never nothing.
  expect(JSON.parse(s.getItem(progressKey)!).xp).toBeGreaterThan(0);expect(s.getItem('someone-else')).toBe('x'.repeat(900));
 });
});

// Browser recording stand-ins: a microphone track, getUserMedia and MediaRecorder.
const recorders:FakeRecorder[]=[];
class FakeRecorder {
 static isTypeSupported=(mime:string)=>mime.includes('webm');
 state:'inactive'|'recording'='inactive';
 ondataavailable:((e:{data:Blob})=>void)|null=null;onstop:(()=>void)|null=null;onerror:(()=>void)|null=null;
 constructor(){recorders.push(this);}
 start(){this.state='recording';}
 stop(){if(this.state==='inactive')return;this.state='inactive';this.ondataavailable?.({data:new NodeBlob(['x'.repeat(300)]) as unknown as Blob});queueMicrotask(()=>this.onstop?.());}
}
let track:{stop:ReturnType<typeof vi.fn>};
let getUserMedia:ReturnType<typeof vi.fn>;
const flush=async()=>{for(let i=0;i<10;i++)await new Promise(r=>setTimeout(r,0));};
const handlers=()=>({onTranscript:vi.fn(),onUnavailable:vi.fn(),onError:vi.fn()});
const fired=(h:ReturnType<typeof handlers>)=>h.onTranscript.mock.calls.length+h.onUnavailable.mock.calls.length+h.onError.mock.calls.length;
// Starts a session, lets the mic open, then ends the recording so the upload runs.
const record=async(h:ReturnType<typeof handlers>)=>{const s=startCloudRecognition(h);await flush();s.stop();await flush();return s;};

beforeEach(()=>{
 resetCloudSttState();recorders.length=0;localStorage.setItem('alif-cloud-speech-consent','yes');localStorage.setItem('alif-progress-v1',JSON.stringify({learner:'adult'}));
 track={stop:vi.fn()};getUserMedia=vi.fn().mockResolvedValue({getTracks:()=>[track]});
 vi.stubGlobal('MediaRecorder',FakeRecorder);vi.stubGlobal('Blob',NodeBlob);
 Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia},configurable:true});
});
afterEach(()=>{localStorage.removeItem('alif-cloud-speech-consent');localStorage.removeItem('alif-progress-v1');vi.unstubAllGlobals();vi.restoreAllMocks();Object.defineProperty(navigator,'mediaDevices',{value:undefined,configurable:true});});

describe('Cloud recognition falls back instead of failing',()=>{
 it.each([[429,'cloud-429'],[500,'cloud-500'],[502,'cloud-502'],[504,'cloud-504'],[503,'cloud-503']])('HTTP %s hands over to the browser recognizer once, after the mic is released',async(status,reason)=>{
  const fetcher=vi.fn(async()=>{expect(track.stop).toHaveBeenCalled();return new Response('{}',{status});});vi.stubGlobal('fetch',fetcher);
  const h=handlers();await record(h);
  expect(h.onUnavailable).toHaveBeenCalledExactlyOnceWith(reason);expect(fired(h)).toBe(1);expect(fetcher).toHaveBeenCalledOnce();
  // The next attempt skips the cloud for a while instead of paying to fail again.
  expect(cloudSttSupported()).toBe(false);
 });
 it('lets the cloud be tried again once the cooldown ends',async()=>{
  vi.stubGlobal('fetch',vi.fn(async()=>new Response('{}',{status:502})));
  await record(handlers());expect(cloudSttSupported()).toBe(false);
  const later=Date.now()+2*60*1000+1;vi.spyOn(Date,'now').mockReturnValue(later);
  expect(cloudSttSupported()).toBe(true);
 });
 it('treats a network failure or an unreadable reply as unavailable',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new TypeError('Network failure')));
  const a=handlers();await record(a);expect(a.onUnavailable).toHaveBeenCalledExactlyOnceWith('cloud-network');
  resetCloudSttState();vi.stubGlobal('fetch',vi.fn(async()=>new Response('not json')));
  const b=handlers();await record(b);expect(b.onUnavailable).toHaveBeenCalledExactlyOnceWith('cloud-invalid-response');expect(fired(b)).toBe(1);
 });
 it('still reports a rejected recording (4xx) as an error, not a fallback',async()=>{
  vi.stubGlobal('fetch',vi.fn(async()=>new Response('{}',{status:400})));
  const h=handlers();await record(h);expect(h.onError).toHaveBeenCalledExactlyOnceWith('cloud-http-400');expect(fired(h)).toBe(1);
  expect(cloudSttSupported()).toBe(true);
 });
 it('delivers a transcript exactly once and sends a timeout signal with the upload',async()=>{
  const fetcher=vi.fn(async()=>Response.json({transcript:'یہ میرا گھر ہے'}));vi.stubGlobal('fetch',fetcher);
  const h=handlers();const s=await record(h);s.stop();await flush();
  expect(h.onTranscript).toHaveBeenCalledExactlyOnceWith('یہ میرا گھر ہے');expect(fired(h)).toBe(1);
  expect((fetcher.mock.calls[0] as unknown as [string,RequestInit])[1].signal).toBeInstanceOf(AbortSignal);
 });
 it('cancel releases the mic, never uploads and fires nothing',async()=>{
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  const h=handlers();const s=startCloudRecognition(h);await flush();s.cancel();await flush();
  expect(track.stop).toHaveBeenCalled();expect(fetcher).not.toHaveBeenCalled();expect(fired(h)).toBe(0);
 });
 it('stopping before the mic opens releases it and ends the session once',async()=>{
  let grant:(v:unknown)=>void=()=>{};getUserMedia.mockReturnValue(new Promise(r=>{grant=r;}));
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  const h=handlers();const s=startCloudRecognition(h);s.stop();grant({getTracks:()=>[track]});await flush();
  expect(track.stop).toHaveBeenCalled();expect(recorders).toHaveLength(0);expect(fetcher).not.toHaveBeenCalled();
  expect(h.onError).toHaveBeenCalledExactlyOnceWith('stopped-before-recording');expect(fired(h)).toBe(1);
 });
 it('a recorder error followed by its stop event reports once and uploads nothing',async()=>{
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  const h=handlers();startCloudRecognition(h);await flush();
  recorders[0]!.onerror?.();recorders[0]!.stop();await flush();
  expect(h.onError).toHaveBeenCalledExactlyOnceWith('recorder-error');expect(fired(h)).toBe(1);expect(fetcher).not.toHaveBeenCalled();
 });
});

class RecognitionMock {
 static instances:RecognitionMock[]=[];
 lang='';interimResults=false;continuous=false;
 onresult:((e:{results:{isFinal:boolean;0:{transcript:string}}[]})=>void)|null=null;
 onerror:((e:{error:string})=>void)|null=null;onend:(()=>void)|null=null;
 start=vi.fn();stop=vi.fn();abort=vi.fn();
 constructor(){RecognitionMock.instances.push(this);}
}
describe('Read-aloud runs one session at a time',()=>{
 beforeEach(()=>{RecognitionMock.instances=[];vi.stubGlobal('SpeechRecognition',RecognitionMock);});
 it('falls back to the browser recognizer once on a quota error, then skips the cloud',async()=>{
  const fetcher=vi.fn(async()=>new Response('{}',{status:429}));vi.stubGlobal('fetch',fetcher);
  const {result}=renderHook(()=>useReadAloud('یہ میرا گھر ہے۔',vi.fn()));
  act(()=>result.current.start());await act(flush);
  act(()=>result.current.stop());await act(flush);
  expect(fetcher).toHaveBeenCalledOnce();expect(RecognitionMock.instances).toHaveLength(1);expect(RecognitionMock.instances[0]!.start).toHaveBeenCalledOnce();
  expect(result.current.listening).toBe(true);expect(result.current.error).toBe(false);
  act(()=>RecognitionMock.instances[0]!.onresult?.({results:[{isFinal:true,0:{transcript:'یہ میرا گھر ہے'}}]}));
  expect(result.current.result?.score).toBe(4);
  act(()=>result.current.start());await act(flush);
  expect(fetcher).toHaveBeenCalledOnce();expect(getUserMedia).toHaveBeenCalledOnce();expect(RecognitionMock.instances).toHaveLength(2);
 });
 it('starting again during an upload drops the old session so it cannot start a second recognizer',async()=>{
  let answer:(r:Response)=>void=()=>{};const fetcher=vi.fn(()=>new Promise<Response>(r=>{answer=r;}));vi.stubGlobal('fetch',fetcher);
  const {result}=renderHook(()=>useReadAloud('یہ میرا گھر ہے۔',vi.fn()));
  act(()=>result.current.start());await act(flush);act(()=>result.current.stop());await act(flush);
  expect(fetcher).toHaveBeenCalledOnce();
  act(()=>result.current.start());await act(flush);
  answer(new Response('{}',{status:502}));await act(flush);
  expect(RecognitionMock.instances).toHaveLength(0);expect(recorders).toHaveLength(2);expect(recorders[1]!.state).toBe('recording');
 });
 it('leaving the sentence mid-recording releases the mic without uploading',async()=>{
  const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);
  const {result,unmount}=renderHook(()=>useReadAloud('یہ میرا گھر ہے۔',vi.fn()));
  act(()=>result.current.start());await act(flush);unmount();await flush();
  expect(track.stop).toHaveBeenCalled();expect(fetcher).not.toHaveBeenCalled();expect(RecognitionMock.instances).toHaveLength(0);
 });
});

describe('Speech endpoints keep provider details out of the browser',()=>{
 const providerText='Cloud Speech-to-Text API has not been used in project 123456789012 before or it is disabled. key=secret-key AIzaSyA1234567890abcdefghijklmnop';
 it('STT returns a plain message and logs a redacted, bounded line without the recording',async()=>{
  vi.stubEnv('GOOGLE_STT_API_KEY','secret-key');
  const logger=vi.spyOn(console,'error').mockImplementation(()=>{});
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({error:{message:providerText}}),{status:403})));
  const {handleUrduStt}=await import('@/lib/urdu-stt.server');
  const audio=(await import('node:fs')).readFileSync('src/test/fixtures/short3.ogg').toString('base64');
  const res=await handleUrduStt(new Request('http://localhost/api/public/urdu-stt',{method:'POST',headers:{'x-alif-cloud-consent':'adult'},body:JSON.stringify({audio})}));
  expect(res.status).toBe(502);const body=await res.text();
  expect(body).toBe(JSON.stringify({error:'Speech checking is not available right now.'}));
  const line=String(logger.mock.calls[0]?.[0]);
  expect(line).not.toContain('secret-key');expect(line).not.toContain('AIzaSy');expect(line).not.toContain(audio);expect(line.length).toBeLessThan(400);
  vi.unstubAllEnvs();
 });
 it('TTS returns a plain message on a provider failure and a busy message on 429',async()=>{
  vi.stubEnv('GOOGLE_TTS_API_KEY','secret-key');
  vi.spyOn(console,'error').mockImplementation(()=>{});
  vi.doMock('@/integrations/supabase/client.server',()=>({supabaseAdmin:{storage:{from:()=>({list:async()=>({data:[],error:null}),upload:async()=>({error:null}),createSignedUrl:async()=>({data:null,error:{message:'no'}})})}}}));
  const {handleUrduTts}=await import('@/lib/urdu-tts.server');
  const ask=()=>handleUrduTts(new Request('http://localhost/api/public/urdu-tts',{method:'POST',body:JSON.stringify({text:'ب',voice:'ur-IN-Wavenet-A'})}));
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({error:{message:providerText}}),{status:403})));
  const failed=await ask();expect(failed.status).toBe(502);expect(await failed.text()).not.toMatch(/project|Google|AIza|secret/);
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({error:{message:'Quota exceeded'}}),{status:429})));
  const busy=await ask();expect(busy.status).toBe(429);expect(await busy.json()).toEqual({error:'Urdu narration is busy right now. Please try again later.'});
  vi.unstubAllEnvs();vi.doUnmock('@/integrations/supabase/client.server');
 });
});
