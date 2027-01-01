export async function registerOfflineShell() {
 if(!('serviceWorker' in navigator))return;
 const host=window.location.hostname;
 const refused=!import.meta.env.PROD||window.self!==window.top||host.startsWith('id-preview--')||host.startsWith('preview--')||['lovableproject.com','lovableproject-dev.com','beta.lovable.dev'].some(domain=>host===domain||host.endsWith(`.${domain}`))||new URLSearchParams(window.location.search).get('sw')==='off';
 if(refused){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.filter(r=>[r.active,r.waiting,r.installing].some(w=>w&&new URL(w.scriptURL).pathname==='/sw.js')).map(r=>r.unregister()));return;}
 const {Workbox}=await import('workbox-window');const wb=new Workbox('/sw.js');await wb.register();
 await warmPages(core);
}
// Pages are cached when visited under the offline worker, but the first visit comes before it takes over.
// So once it is ready, fetch the main pages into its page cache: a cold start offline then still opens them.
const core=['/','/learn','/practice','/stories','/profile','/revise','/joining'];
// Warm-up waits until the page has loaded and the browser is idle, so on a slow connection it never competes with
// what the learner is opening. With Data Saver or a 2G connection it is skipped (pages are still cached as they are visited).
const quiet=()=>new Promise<void>(done=>{const idle=()=>('requestIdleCallback' in window?window.requestIdleCallback(()=>done(),{timeout:8000}):setTimeout(done,3000));
 if(document.readyState==='complete')setTimeout(idle,2000);else window.addEventListener('load',()=>setTimeout(idle,2000),{once:true});});
const frugal=()=>{const c=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;return !!c&&(c.saveData===true||/2g/.test(c.effectiveType??''));};
export async function warmPages(paths:string[]){
 if(!import.meta.env.PROD||!('serviceWorker' in navigator)||!('caches' in window)||frugal())return;
 try{await navigator.serviceWorker.ready;await quiet();const cache=await caches.open('alif-pages');
  await Promise.all([...new Set([...paths,window.location.pathname])].map(async p=>{if(!(await cache.match(p)))await cache.add(p).catch(()=>{});}));}catch{/* offline warm-up is best effort */}
}
