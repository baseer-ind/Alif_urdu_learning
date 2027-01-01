import {normalizeProgress,type Progress} from '@/lib/learning';

// Merges two copies of a learner's progress (this device and the account) so nothing earned on either is lost:
// lessons, tasks and study days are unioned, XP and per-item practice keep the larger, and settings come from the
// copy with more XP, falling back to the other for anything unset. The result is normalised, so it is safe to store.
// The learner's name is never stored on the account (data minimisation), so it is dropped from what is sent.
export function mergeProgress(a:Progress,b:Progress):Progress{
 const [main,other]=(a.xp-b.xp||a.completed.length-b.completed.length||(JSON.stringify(a)>=JSON.stringify(b)?1:-1))>0?[a,b]:[b,a];
 const skills={...other.skills};
 for(const [id,s] of Object.entries(main.skills??{})){const o=skills[id];skills[id]=!o||s.n>=o.n?s:o;}
 const challenge=[a.challengeDate,b.challengeDate].filter(Boolean).sort().pop();
 return normalizeProgress({...other,...Object.fromEntries(Object.entries(main).filter(([,v])=>v!==undefined&&v!==null)),
  xp:Math.max(a.xp,b.xp),completed:[...new Set([...a.completed,...b.completed])].sort((x,y)=>x-y),tasks:[...new Set([...a.tasks,...b.tasks])].sort(),dates:[...new Set([...a.dates,...b.dates])].sort(),
  planStart:a.planStart&&b.planStart?Math.min(a.planStart,b.planStart):a.planStart??b.planStart,
  skills:Object.keys(skills).length?skills:undefined,challengeDate:challenge});
}
export const forAccount=(p:Progress):Progress=>{const {name:_drop,...rest}=p;return rest as Progress;};
