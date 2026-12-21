// Letters journey: moving along the path must never mark a stage completed.
import {describe,expect,it} from 'vitest';
import {completeStage,freshJourney,moveTo,parseJourney} from '@/lib/journey-context';

describe('journey stage completion',()=>{
 it('jumping from Meet to Remember and back completes nothing',()=>{
  const s=moveTo(moveTo(freshJourney,3),0);
  expect(s).toEqual({stage:0,done:[],log:[]});
 });
 it('completing a skipped stage marks only that stage',()=>{
  const s=completeStage(moveTo(freshJourney,3),3);
  expect(s.done).toEqual([3]);expect(s.stage).toBe(4);
  const back=completeStage(moveTo(s,1),1);
  expect(back.done).toEqual([3,1]);expect(back.stage).toBe(2);
 });
 it('a completion that does not count moves on without marking',()=>{
  expect(completeStage(moveTo(freshJourney,2),2,false)).toEqual({stage:3,done:[],log:[]});
 });
 it('repeating a completed stage does not duplicate it',()=>{
  expect(completeStage(moveTo(completeStage(freshJourney,0),0),0).done).toEqual([0]);
 });
 it('reload restores a valid saved state and rejects the old or broken shapes',()=>{
  const s={stage:3,done:[0],log:[{kind:'letter',glyph:'ا',clean:true}]};
  expect(parseJourney(JSON.stringify(s),4)).toEqual(s);
  expect(parseJourney(JSON.stringify({stage:2,reached:2,log:[]}),4)).toBeNull();// old navigation-based shape
  expect(parseJourney(JSON.stringify({stage:9,done:[],log:[]}),4)).toBeNull();
  expect(parseJourney(JSON.stringify({stage:1,done:[7],log:[]}),4)).toBeNull();
  expect(parseJourney('{bad',4)).toBeNull();expect(parseJourney(null,4)).toBeNull();
 });
});
