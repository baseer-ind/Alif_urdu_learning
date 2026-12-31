import {render,cleanup,fireEvent,act,screen} from '@testing-library/react';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {ProgressProvider} from '@/lib/progress';
import {stories,bookPageTask} from "@/lib/stories";

vi.mock('@tanstack/react-router',async orig=>({...(await orig<object>()),Link:({children,to,...rest}:{children:React.ReactNode;to:string})=><a href={to} {...rest}>{children}</a>}));
vi.mock('@/lib/urdu-tts-client',async orig=>({...(await orig<object>()),requestUrduAudio:async()=>undefined,prewarmUrduAudio:async()=>{}}));
const {BookReader}=await import('@/components/alif/book-reader');

beforeEach(()=>{vi.useFakeTimers();localStorage.setItem('alif-progress-v1',JSON.stringify({language:'en',placement:'beginner',xp:0,completed:[],tasks:[],dates:[],curriculumVersion:3,learner:'adult'}));});
afterEach(()=>{cleanup();vi.useRealTimers();localStorage.clear();});

// Finishing a page turns it 0.8 s later. A Next tap in that window used to turn it twice:
// a page was skipped (and its XP lost), and on a short book the reader ran past the end and crashed.
it('a Next tap while the page turns by itself neither skips a page nor crashes', async()=>{
  const story=stories.find(s=>s.id==='my-family')!;
  render(<ProgressProvider><BookReader story={story}/></ProgressProvider>);
  const words=()=>[...document.querySelectorAll<HTMLButtonElement>('.book-line-words button')];
  for(let i=0;i<words().length;i++)fireEvent.click(words()[i]!);
  // the meaning check: pick the right answer by trying each option
  for(const o of [...document.querySelectorAll<HTMLButtonElement>('.book-check-options button')]){if(!document.querySelector('.book-check-options'))break;fireEvent.click(o);}
  fireEvent.click(screen.getByLabelText(/next/i));
  await act(async()=>{vi.advanceTimersByTime(1000);});
  expect(document.body.textContent).toContain('2 / 2');
  expect(JSON.parse(localStorage.getItem('alif-progress-v1')!).xp).toBe(20);
});

// The completion screen names what this reading earned: a page read before earns nothing again.
it('the completion screen shows the XP this reading earned', async()=>{
  const story=stories.find(s=>s.id==='my-family')!;
  const seed=JSON.parse(localStorage.getItem('alif-progress-v1')!);
  localStorage.setItem('alif-progress-v1',JSON.stringify({...seed,xp:100,tasks:[bookPageTask(story.id,0)]}));
  render(<ProgressProvider><BookReader story={story}/></ProgressProvider>);
  await act(async()=>{});
  fireEvent.click(screen.getByLabelText('Page 2'));
  for(const w of [...document.querySelectorAll<HTMLButtonElement>('.book-line-words button')])fireEvent.click(w);
  for(const o of [...document.querySelectorAll<HTMLButtonElement>('.book-check-options button')]){if(!document.querySelector('.book-check-options'))break;fireEvent.click(o);}
  await act(async()=>{vi.advanceTimersByTime(1000);});
  expect(document.body.textContent).toContain('+20 XP');
  expect(JSON.parse(localStorage.getItem('alif-progress-v1')!).xp).toBe(120);
});
