// Privacy correction: the first-use microphone notice and the policy text.
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {readFileSync} from 'node:fs';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import type {ReactNode} from 'react';

const record=vi.fn();
vi.mock('@/hooks/use-read-aloud',()=>({useReadAloud:()=>({transcript:null,supported:true,listening:false,error:false,detail:null,start:record,stop:vi.fn(),result:null,words:['سلام']})}));
vi.mock('@/lib/progress',()=>({useProgress:()=>({t:(x:{en:string})=>x.en})}));
vi.mock('@/components/alif/listen-button',()=>({ListenButton:({children}:{children?:ReactNode})=><span>{children}</span>}));
vi.mock('@tanstack/react-router',()=>({Link:({children,to}:{children:ReactNode;to:string})=><a href={to}>{children}</a>}));

import {ReadAloudPractice,micNoticeKey} from '@/components/alif/read-aloud-practice';

const sentence={urdu:'سلام',roman:'salaam',meaning:{en:'hello',hi:'',ar:'',bn:'',es:'',ur:''}};
const micButton=()=>screen.getByRole('button',{name:'Start reading'});
beforeEach(()=>{localStorage.clear();record.mockClear();});
afterEach(cleanup);

describe('first microphone use',()=>{
 it('shows the notice before recording and records only after the learner agrees',()=>{
  render(<ReadAloudPractice sentence={sentence} onPerfect={()=>{}}/>);
  fireEvent.click(micButton());
  expect(record).not.toHaveBeenCalled();
  expect(screen.getByText(/sent to Google/)).toBeTruthy();
  expect(screen.getByRole('link',{name:'Read the privacy policy'}).getAttribute('href')).toBe('/privacy');
  fireEvent.click(screen.getByRole('button',{name:'Use the microphone'}));
  expect(record).toHaveBeenCalledTimes(1);
  expect(localStorage.getItem(micNoticeKey)).toBe('1');
 });
 it('"Not now" records nothing and the notice returns next time',()=>{
  render(<ReadAloudPractice sentence={sentence} onPerfect={()=>{}}/>);
  fireEvent.click(micButton());
  fireEvent.click(screen.getByRole('button',{name:'Not now'}));
  expect(record).not.toHaveBeenCalled();
  expect(screen.queryByText(/sent to Google/)).toBeNull();
  fireEvent.click(micButton());
  expect(screen.getByText(/sent to Google/)).toBeTruthy();
 });
 it('skips the notice once it has been accepted',()=>{
  localStorage.setItem(micNoticeKey,'1');
  render(<ReadAloudPractice sentence={sentence} onPerfect={()=>{}}/>);
  fireEvent.click(micButton());
  expect(record).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(/sent to Google/)).toBeNull();
 });
});

describe('privacy policy text',()=>{
 const page=readFileSync('src/routes/privacy.tsx','utf8');
 it('has no placeholders or the old inaccurate microphone claim',()=>{
  expect(page).not.toMatch(/\[[^\]]*(email|EMAIL|date)[^\]]*\]/);
  expect(page).not.toMatch(/does not record, keep, or upload/);
  expect(page).not.toMatch(/nothing leaves the device/);
 });
 it('covers every required topic',()=>{
  for(const topic of ['offline copy','links to narration audio','Google Cloud Speech-to-Text','speech recognition built into your browser','Google Cloud Text-to-Speech','Supabase','backup copy','Cloudflare','technical logs','Children and parents','Google Fonts'])expect(page).toContain(topic);
 });
});
