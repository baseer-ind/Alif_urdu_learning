import {describe,expect,it} from 'vitest';
import {followReading} from '@/lib/learning';

const page='ایک لومڑی نے دیکھا کہ باغ میں ایک بہت اونچی بیل ہے'.split(' ');
describe('followReading', () => {
  it('moves word by word as the learner reads', () => {
    expect(followReading(page,['ایک','لومڑی','نے'])).toEqual({next:3,wrong:[]});
  });
  it('marks a misread word when the reader moves on', () => {
    expect(followReading(page,['ایک','لوٹا','نے','دیکھا'])).toEqual({next:4,wrong:[1]});
  });
  it('waits on a word it has not heard yet (a misreading alone is not a mistake yet)', () => {
    expect(followReading(page,['ایک','لوٹا'])).toEqual({next:1,wrong:[]});
  });
  it('never jumps ahead to a later copy of a common word', () => {
    expect(followReading(page,['ایک','ایک']).next).toBe(1);
  });
  it('ignores diacritics, Arabic letter forms, punctuation and case', () => {
    expect(followReading(['Fox,','saw'],['fox','SAW']).next).toBe(2);
    expect(followReading(['ایک'],['ايك']).next).toBe(1);
  });
  it('starts from a given word after the learner skips with Next word', () => {
    expect(followReading(page,['دیکھا'],3)).toEqual({next:4,wrong:[]});
  });
});
