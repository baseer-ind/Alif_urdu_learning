import {createContext} from 'react';
import type {BuildWord} from './joining';

// Set only inside the letters journey: the one set of letters and words every stage uses,
// where a finished stage goes, and a log of what the learner actually tried (for the summary).
export type JourneyAttempt={kind:'letter'|'guided'|'recall'|'trace'|'write'|'look';glyph:string;clean:boolean};
// home: the lesson's back arrow leads to the public site (the sample lesson), not to the day plan.
export type Journey={letters:string[];words:BuildWord[];next:{label:string;go:()=>void};log:(a:JourneyAttempt)=>void;home?:boolean};
export const JourneyContext=createContext<Journey|null>(null);

// Where the learner is, which stages they actually completed, and what they tried.
// Moving along the path never completes a stage; only that stage's own completion event does.
export type JourneyState={stage:number;done:number[];log:JourneyAttempt[]};
export const freshJourney:JourneyState={stage:0,done:[],log:[]};
export const moveTo=(s:JourneyState,stage:number):JourneyState=>({...s,stage});
export const completeStage=(s:JourneyState,stage:number,counts=true):JourneyState=>
 ({...s,stage:stage+1,done:counts&&!s.done.includes(stage)?[...s.done,stage]:s.done});
// A saved state from this session, or null when missing or not this shape.
export function parseJourney(raw:string|null,last:number):JourneyState|null{
 try{const v=JSON.parse(raw??'null') as JourneyState|null;
  const stageOk=(n:unknown)=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<=last;
  return v&&stageOk(v.stage)&&Array.isArray(v.done)&&v.done.every(stageOk)&&Array.isArray(v.log)?v:null;}catch{return null;}
}
