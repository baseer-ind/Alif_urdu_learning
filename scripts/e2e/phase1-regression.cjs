// Phase 1 browser regression run (not part of CI).
// Needs Playwright with Chromium available to Node (it is not a project dependency)
// and the app running locally, e.g. `bun run dev`.
// Usage: node scripts/e2e/phase1-regression.cjs http://127.0.0.1:5173 [screenshot-dir]
const {chromium}=require('playwright');
const base=process.argv[2]||'http://127.0.0.1:5173';
const shotDir=process.argv[3];const OUT=shotDir?require('path').join(shotDir,'phase1-'):null;
const sizes={mobile:{viewport:{width:360,height:740},isMobile:true,hasTouch:true},desktop:{viewport:{width:1280,height:800}}};
const R={};
const shot=async(p,path)=>{if(path)await p.screenshot({path});};
(async()=>{const b=await chromium.launch();
const mk=async(state,size='mobile',init)=>{const ctx=await b.newContext({...sizes[size],deviceScaleFactor:1});
 if(state)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('alif-progress-v1',s);sessionStorage.setItem('seeded','1');}},JSON.stringify(state));
 await ctx.addInitScript(()=>localStorage.setItem('alif-auto-continue','0'));
 if(init)await ctx.addInitScript(init);
 const p=await ctx.newPage();await p.route(/api\/public\//,r=>r.fulfill({status:503,body:''}));return p;};
const go=async(p,u)=>{await p.goto(base+u,{waitUntil:'networkidle'});await p.waitForTimeout(1500);};
const st=(o={})=>({language:'en',placement:'beginner',planStart:1,xp:0,completed:Array.from({length:13},(_,i)=>i+1).filter(n=>n<(o.upto??14)),tasks:[],dates:[],curriculumVersion:3,...o.extra});
// Interactive letter lesson: answer every step by trying tiles in order (auto-continue off).
const solveLetterLesson=async p=>{
 for(let guard=0;guard<80&&!(await p.locator('.result-xp').count());guard++){
  const cont=p.locator('.il-actions button.ledge');
  if(await cont.count()){await cont.last().click();await p.waitForTimeout(250);continue;}
  if(await p.locator('.il-match').count()){
   for(const g of await p.locator('.il-match .il-tile').all()){
    for(const n of await p.locator('.il-name').all()){if(await g.getAttribute('aria-disabled'))break;if(await n.getAttribute('aria-disabled'))continue;await g.click();await n.click();await p.waitForTimeout(120);}}
   continue;}
  const tiles=await p.locator('.il-tiles .il-tile').all();
  for(const t of tiles){if(await p.locator('.il-tile.right').count())break;if(!(await t.getAttribute('aria-disabled')))await t.click();await p.waitForTimeout(120);}
 }};
// 1. first-option-always-correct across letter lessons 1-13 (first find question of each)
let firstCorrect=0,tried=0;
for(let L=1;L<=13;L++){const p=await mk({...st({upto:L})});await go(p,`/lesson/${L}`);
 await p.locator('.il-actions button.ledge').last().click();await p.waitForTimeout(300);
 await p.locator('.il-tiles .il-tile').first().click();await p.waitForTimeout(150);
 tried++;if(await p.locator('.il-tile.right').count())firstCorrect++;await p.context().close();}
R.firstOptionCorrect=`${firstCorrect}/${tried}`;
// 2. full lesson 5 for XP message + screenshots of a find question
{const p=await mk(st({upto:5}));await go(p,'/lesson/5');
 await p.locator('.il-actions button.ledge').last().click();await p.waitForTimeout(300);await shot(p,OUT&&OUT+'mobile-letter-quiz.png');
 await solveLetterLesson(p);
 await p.waitForTimeout(500);R.doneXp=(await p.locator('.result-xp').innerText()).trim();await shot(p,OUT&&OUT+'mobile-lesson-done.png');await p.context().close();}
// 3. language selector with Hindi, mobile + desktop
for(const size of ['mobile','desktop']){const p=await mk(st({extra:{language:'hi'}}),size);await go(p,'/');await shot(p,OUT&&OUT+size+'-home-hindi.png');
 R['lang-'+size]=await p.evaluate(()=>{const s=document.querySelector('.language-select select');if(s)return 'select='+s.value;return [...document.querySelectorAll('.language-toggle button')].map(b=>b.innerText+':'+b.getAttribute('aria-pressed')).join(',');});
 R['topbarH-'+size]=await p.evaluate(()=>Math.round(document.querySelector('.topbar')?.getBoundingClientRect().height));
 R['htmlLangShell-'+size]=await p.evaluate(()=>document.querySelector('.app-shell')?.getAttribute('lang'));await p.context().close();}
// 4. stories weekly card
for(const size of ['mobile','desktop']){const p=await mk(st(),size);await go(p,'/stories');await shot(p,OUT&&OUT+size+'-stories.png');
 R['weeklyCardH-'+size]=await p.evaluate(()=>Math.round(document.querySelector('.weekly-banner')?.getBoundingClientRect().height));await p.context().close();}
// 5. storage blocked
{const p=await mk(null,'mobile',()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});await go(p,'/welcome');await shot(p,OUT&&OUT+'mobile-storage-blocked.png');
 R.storageWarning=await p.locator('.storage-warning').count();await p.context().close();}
// 6. corrupt main, with and without backup
{const good=JSON.stringify(st({upto:5,extra:{xp:250}}));
 const p=await mk(null,'mobile',(g)=>{if(!sessionStorage.getItem('x')){localStorage.setItem('alif-progress-v1','{"language":"en","xp":5');localStorage.setItem('alif-progress-v1-backup',g);sessionStorage.setItem('x','1');}});
 await p.context().addInitScript(()=>{});await p.addInitScript(g=>{window.__g=g;},good);
 await p.goto(base+'/',{waitUntil:'networkidle'});await p.waitForTimeout(300);
 await p.evaluate(g=>{localStorage.setItem('alif-progress-v1','{"language":"en","xp":5');localStorage.setItem('alif-progress-v1-backup',g);},good);
 await p.reload({waitUntil:'networkidle'});await p.waitForTimeout(1500);await shot(p,OUT&&OUT+'mobile-restored.png');
 R.corruptWithBackup=await p.evaluate(()=>({xp:JSON.parse(localStorage.getItem('alif-progress-v1')).xp,stashed:Object.keys(localStorage).filter(k=>k.includes('unreadable')).length}));
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('alif-progress-v1','{"broken');});await p.reload({waitUntil:'networkidle'});await p.waitForTimeout(1500);
 R.corruptNoBackup=await p.evaluate(()=>({stashedRaw:Object.keys(localStorage).filter(k=>k.includes('unreadable')).map(k=>localStorage.getItem(k))}));await p.context().close();}
// 7. lang attr + 8. touch targets on day page and lesson
{const p=await mk(st({upto:5}));for(const u of ['/','/day/3','/lesson/5','/stories','/story/thirsty-crow']){await go(p,u);
  R['urduNoLang '+u]=await p.evaluate(()=>[...document.querySelectorAll('.urdu')].filter(e=>e.closest('[lang]')?.getAttribute('lang')!=='ur').length);
  R['small<44 '+u]=await p.evaluate(()=>[...document.querySelectorAll('.page-content button,.page-content a,.topbar a,.topbar select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<44;}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,18).replace(/\s+/g,' ')+' '+Math.round(e.getBoundingClientRect().height)).slice(0,8).join(' | '));}
 await go(p,'/day/3');await shot(p,OUT&&OUT+'mobile-day3.png');await p.context().close();}
for(const size of ['desktop']){const p=await mk(st({upto:5}),size);await go(p,'/lesson/5');await p.locator('.il-actions button.ledge').last().click();await p.waitForTimeout(300);await shot(p,OUT&&OUT+size+'-letter-quiz.png');await p.context().close();}
console.log(JSON.stringify(R,null,1));await b.close();
const fails=[];const check=(ok,msg)=>{if(!ok)fails.push(msg);};
const [right,total]=R.firstOptionCorrect.split('/').map(Number);
check(right<total,'letter find: tapping the first tile should not pass every lesson');
check(R.doneXp.includes('+50'),'first lesson completion should say +50 XP, got: '+R.doneXp);
for(const size of ['mobile','desktop']){check(R['lang-'+size]==='select=hi','language selector should show Hindi ('+size+')');check(R['htmlLangShell-'+size]==='hi','app shell lang should follow the guide language');}
check(R['topbarH-mobile']<=72,'mobile top bar should be one row');
check(R['weeklyCardH-mobile']<200,'weekly story card should not wrap one word per line');
check(R.storageWarning===1,'blocked storage should show a warning');
check(R.corruptWithBackup.xp===250,'damaged progress should be restored from the backup');
check(R.corruptNoBackup.stashedRaw.includes('{"broken'),'damaged progress should be kept aside, not deleted');
for(const k of Object.keys(R).filter(k=>k.startsWith('urduNoLang')))check(R[k]===0,k+' should be 0');
for(const k of Object.keys(R).filter(k=>k.startsWith('small<44')))check(!R[k].replace(/English[^|]*\d+/,'').trim(),k+': '+R[k]);
if(fails.length){console.error('FAILED:\n- '+fails.join('\n- '));process.exit(1);}console.log('All Phase 1 browser checks passed.');})().catch(e=>{console.error(e);process.exit(1);});
