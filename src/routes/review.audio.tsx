import {createFileRoute} from '@tanstack/react-router';
import {reviewOnly} from '@/lib/review';
import {AudioReview} from '@/components/alif/audio-review';

// Tester-only review of the narration library (absent from production builds).
export const Route=createFileRoute('/review/audio')({beforeLoad:reviewOnly,head:()=>({meta:[{title:'Audio review — Alif'},{name:'robots',content:'noindex'}]}),component:AudioReview});
