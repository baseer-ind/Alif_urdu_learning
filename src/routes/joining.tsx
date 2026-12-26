import {createFileRoute} from '@tanstack/react-router';
import {JoiningLab} from '@/components/alif/joining-lab';

export const Route=createFileRoute('/joining')({head:()=>({meta:[{title:'How letters join — Alif'}]}),component:JoiningLab});
