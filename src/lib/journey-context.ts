import {createContext} from 'react';
// Set by the integrated journey: a lesson's last screen offers "Continue" to the next stage instead of its own exit.
export const JourneyNext=createContext<{label:string;go:()=>void}|null>(null);
