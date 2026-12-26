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
const core=['/','/practice','/stories','/profile','/revise','/joining'];
export async function warmPages(paths:string[]){
 if(!import.meta.env.PROD||!('serviceWorker' in navigator)||!('caches' in window))return;
 try{await navigator.serviceWorker.ready;const cache=await caches.open('alif-pages');
  await Promise.all([...new Set([...paths,window.location.pathname])].map(async p=>{if(!(await cache.match(p)))await cache.add(p).catch(()=>{});}));}catch{/* offline warm-up is best effort */}
}
