import {planDay,activityDone,currentDay,revisionQueue,nextActivity,type Activity} from '@/lib/plan';
import type {Progress,Goal} from '@/lib/learning';

// Rough minutes per activity, used only to fit a day to the learner's daily goal.
const cost=(kind:Activity['kind']|'revise')=>kind==='lesson'?6:kind==='story'?5:3;
export type TodayItem={kind:Activity['kind']|'revise';index:number;done:boolean;minutes:number};

// Today's plan: revision first when something is due (spaced repetition beats new material), then the
// current day's activities in order, until the daily goal in minutes is filled. Always at least one item.
// Learners who never set a goal keep the whole day, as before.
export function todayPlan(p:Progress,date:string){
 const day=currentDay(p);const acts=planDay(day)?.activities??[];
 const reviseDone=p.tasks.includes(`revise:${date}`);const due=revisionQueue(p.skills,date).length>0;
 const all:TodayItem[]=[...(due||reviseDone?[{kind:'revise' as const,index:-1,done:reviseDone,minutes:cost('revise')}]:[]),
  ...acts.map((a,index)=>({kind:a.kind,index,done:activityDone(a,day,p),minutes:cost(a.kind)}))];
 if(!p.minutes)return {day,items:all,budget:undefined as number|undefined};
 const items:TodayItem[]=[];let used=0;
 for(const it of all){if(items.length&&used+it.minutes>p.minutes)break;items.push(it);used+=it.minutes;}
 return {day,items,budget:p.minutes};
}
export const planProgress=(items:TodayItem[])=>({done:items.filter(i=>i.done).length,total:items.length,minutes:items.filter(i=>!i.done).reduce((n,i)=>n+i.minutes,0)});

// Extra practice that fits why the learner is here.
export const goalPractice:Record<Goal,'/stories'|'/read'|'/writing'|'/practice'>={read:'/stories',heritage:'/stories',family:'/read',school:'/writing',curious:'/practice'};
export {nextActivity};
