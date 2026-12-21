import {createFileRoute} from '@tanstack/react-router';
import {SentenceReading} from '@/components/alif/sentence-reading';

// Prototype route for review; reached from the Practise hub.
export const Route=createFileRoute('/lesson/read')({head:()=>({meta:[{title:'Read and understand — Alif'},{name:'robots',content:'noindex'}]}),component:SentenceReading});
