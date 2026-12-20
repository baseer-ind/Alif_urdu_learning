// Redesign phase 1: the learner type is stored safely, old saves stay valid,
// and the shared learning components expose the right roles.
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {useState} from 'react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {initialProgress,normalizeProgress,type Learner} from '@/lib/learning';
import {FeedbackPanel,Sheet} from '@/components/alif/learning-ui';
import {LogoMark,MascotArt} from '@/components/alif/brand';

vi.mock('@/lib/urdu-audio',()=>({initializeUrduAudio:vi.fn(),subscribeUrduAudio:vi.fn(()=>()=>{}),getUrduAudioStatus:vi.fn(()=>'ready'),getServerAudioStatus:vi.fn(()=>'ready'),playUrduAudio:vi.fn(()=>'started'),stopUrduAudio:vi.fn(),primeUrduRecording:vi.fn()}));
afterEach(()=>{cleanup();localStorage.clear();});

describe('learner type in saved progress',()=>{
 it('keeps child or adult and drops anything else',()=>{
  expect(normalizeProgress({...initialProgress,learner:'adult'}).learner).toBe('adult');
  expect(normalizeProgress({...initialProgress,learner:'child'}).learner).toBe('child');
  expect('learner' in normalizeProgress({...initialProgress,learner:'admin'})).toBe(false);
 });
 it('leaves an existing save without a learner type unchanged',()=>{
  const old={language:'hi',placement:'beginner',planStart:5,xp:420,completed:[1,2,3],tasks:['lesson-1'],dates:['2026-12-01'],avatar:'fox',curriculumVersion:initialProgress.curriculumVersion};
  const n=normalizeProgress(old);
  expect(n).toEqual(old);
 });
});

describe('FeedbackPanel',()=>{
 it('announces the result as a status and marks good or retry',()=>{
  const {rerender}=render(<FeedbackPanel good>Well done</FeedbackPanel>);
  expect(screen.getByRole('status').className).toContain('good');
  rerender(<FeedbackPanel good={false}>Try again</FeedbackPanel>);
  expect(screen.getByRole('status').className).toContain('retry');
  expect(screen.getByRole('status').textContent).toContain('Try again');
 });
});

describe('Sheet',()=>{
 it('opens as a labelled dialog and closes from its button',()=>{
  function Host(){const[open,setOpen]=useState(true);return <><span data-testid="state">{String(open)}</span><Sheet open={open} onClose={()=>setOpen(false)} title="Settings" closeLabel="Close"><p>Body</p></Sheet></>;}
  render(<Host/>);
  const dialog=document.querySelector('dialog')!;
  expect(dialog.hasAttribute('open')).toBe(true);
  expect(dialog.getAttribute('aria-labelledby')).toBe('sheet-title');
  fireEvent.click(screen.getByRole('button',{name:'Close',hidden:true}));
  expect(screen.getByTestId('state').textContent).toBe('false');
  expect(dialog.hasAttribute('open')).toBe(false);
 });
});

describe('brand art',()=>{
 it('hides the logo mark from screen readers and names the mascot',()=>{
  const {container}=render(<><LogoMark/><MascotArt/></>);
  expect(container.querySelector('.logo-mark')?.getAttribute('aria-hidden')).toBe('true');
  expect(screen.getByRole('img',{name:'Alif'})).toBeTruthy();
 });
 it('gives two mascots on one page separate gradient ids',()=>{
  const {container}=render(<><MascotArt/><MascotArt/></>);
  const ids=[...container.querySelectorAll('radialGradient')].map(g=>g.id);
  expect(new Set(ids).size).toBe(ids.length);
 });
});

// Type-level check that Learner stays a closed set.
const _learners:Learner[]=['child','adult'];void _learners;
