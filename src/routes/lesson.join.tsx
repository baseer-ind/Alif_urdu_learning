import {createFileRoute} from '@tanstack/react-router';
import {JoiningLesson} from '@/components/alif/joining-lesson';

// Prototype of the joining and word-building lesson (Phase 2, slice 3), for review before rollout.
export const Route=createFileRoute('/lesson/join')({head:()=>({meta:[{title:'Join letters and build words — Alif'},{name:'robots',content:'noindex'}]}),component:JoiningLesson});
