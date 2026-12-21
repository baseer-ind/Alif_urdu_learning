import {createFileRoute} from '@tanstack/react-router';
import {LearningJourney} from '@/components/alif/learning-journey';

// Integration preview: letter lesson, joining and handwriting practice as one path.
export const Route=createFileRoute('/lesson/journey')({head:()=>({meta:[{title:'Letters journey — Alif'},{name:'robots',content:'noindex'}]}),component:LearningJourney});
