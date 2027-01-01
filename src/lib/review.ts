import {notFound} from '@tanstack/react-router';

// Lessons whose content still awaits educator review are built into the app only for the isolated
// review preview (VITE_ALIF_REVIEW=1, set in preview.yml) and local development. Production builds
// answer these routes with Not Found, whatever link or URL is used.
export const reviewBuild=import.meta.env.DEV||import.meta.env['VITE_ALIF_REVIEW']==='1';
export const reviewOnly=()=>{if(!reviewBuild)throw notFound();};

// Tester access code for cloud speech in the preview. Stored on this device only; sent only to
// this app's own speech routes, which check it on the server.
export const accessKey='alif-preview-access';
export const readAccess=():string=>{if(!reviewBuild)return '';try{return (localStorage.getItem(accessKey)??'').trim();}catch{return '';}};
export const accessHeaders=():Record<string,string>=>{const code=readAccess();return code?{'x-alif-access-key':code}:{};};
