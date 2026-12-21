import {describe,expect,it} from 'vitest';
import {demoStrokes,feedSegment,nextAssist,replay,startTrace,traced,type Pt} from '@/lib/handwriting';
import {formOf,positionsOf} from '@/lib/joining';

const be=demoStrokes.find(m=>m.glyph==='ب')!;
const along=(cps:Pt[])=>cps.map(p=>[p[0]+3,p[1]-2] as Pt);

describe('handwriting engine',()=>{
 it('labels every stroke model as a demonstration placeholder until a teacher approves it',()=>{
  for(const m of demoStrokes)expect(m.status).toBe('demo-placeholder');
 });
 it('completes a trace that follows the path in order, then the dot',()=>{
  const s=replay(be,[along(be.strokes[0]!.cps),[[160,186]]]);
  expect(s).toMatchObject({done:true,off:0,wrongStart:false});expect(traced(be,s)).toBe(1);
 });
 it('does not accept the path in the wrong direction',()=>{
  const s=replay(be,[[...be.strokes[0]!.cps].reverse()]);
  expect(s.done).toBe(false);expect(s.wrongStart).toBe(true);expect(s.cp).toBe(0);
 });
 it('does not skip checkpoints on a fast swipe',()=>{
  const cps=be.strokes[0]!.cps;const s=feedSegment(be,{...startTrace(),cp:1},cps[0]!,cps[3]!);
  expect(s.cp).toBe(4);
 });
 it('counts leaving the path once per pen-down',()=>{
  const s=replay(be,[[be.strokes[0]!.cps[0]!,[262,10],[200,10],[100,10]]]);
  expect(s.off).toBe(1);
 });
 it('removes assistance one step at a time and adds it back after a shaky trace',()=>{
  expect(nextAssist(0,{off:0,wrongStart:false})).toBe(1);expect(nextAssist(3,{off:0,wrongStart:false})).toBe(3);
  expect(nextAssist(2,{off:1,wrongStart:false})).toBe(2);expect(nextAssist(2,{off:2,wrongStart:false})).toBe(1);
  expect(nextAssist(0,{off:0,wrongStart:true})).toBe(0);
 });
 it('takes positional forms from the font, and gives non-joiners only two',()=>{
  expect(positionsOf('ا')).toEqual(['alone','end']);expect(positionsOf('ب')).toHaveLength(4);
  expect(formOf('ب','middle')).toBe('\u200Dب\u200D');
 });
});
