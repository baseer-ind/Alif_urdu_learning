import {notFound} from '@tanstack/react-router';

// Lessons whose content still awaits educator review are built into the app only for the isolated
// review preview (VITE_ALIF_REVIEW=1, set in preview.yml) and local development. Production builds
// answer these routes with Not Found, whatever link or URL is used.
export const reviewBuild=import.meta.env.DEV||import.meta.env['VITE_ALIF_REVIEW']==='1';
export const reviewOnly=()=>{if(!reviewBuild)throw notFound();};
