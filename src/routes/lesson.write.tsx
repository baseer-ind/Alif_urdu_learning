import {createFileRoute} from '@tanstack/react-router';
import {WritingLesson} from '@/components/alif/writing-lesson';

// Prototype route: not linked from the app yet.
export const Route=createFileRoute('/lesson/write')({head:()=>({meta:[{title:'Handwriting practice — Alif'},{name:'robots',content:'noindex'}]}),component:WritingLesson});
