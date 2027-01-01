import {clearResume} from './lesson-resume';
import {useProgress,celebrate} from './progress';

// Shared lesson finish: 50 XP once, plus the weekly bonus on the fourth completed lesson.
// finish() returns what it earned, worked out before the award, so the done screen
// can say "+50 XP" on a first completion and "+0 XP" on a repeat.
export function useFinish(day:number){
 const{progress,reward}=useProgress();const already=progress.tasks.includes(`lesson-${day}`);
 return{already,finish:():number=>{clearResume(day);reward(`lesson-${day}`,50,day);if(progress.completed.length===4&&!already)reward('week-goal',150);void celebrate();return already?0:50;}};
}
