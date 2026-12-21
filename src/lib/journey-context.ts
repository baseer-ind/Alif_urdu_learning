import {createContext} from 'react';
import type {BuildWord} from './joining';

// Set only inside the letters journey: the one set of letters and words every stage uses,
// where a finished stage goes, and a log of what the learner actually tried (for the summary).
export type JourneyAttempt={kind:'letter'|'guided'|'recall'|'trace'|'write'|'look';glyph:string;clean:boolean};
export type Journey={letters:string[];words:BuildWord[];next:{label:string;go:()=>void};log:(a:JourneyAttempt)=>void};
export const JourneyContext=createContext<Journey|null>(null);
