import {beforeEach, describe, expect, it} from 'vitest';
import {lastSpoken, noteSpoken, readReview, reportPronunciation, writeReview} from '@/lib/pronunciation-report';

describe('in-app pronunciation reports', () => {
  beforeEach(() => localStorage.clear());
  it('marks the last narration incorrect in the shared review store, keeping earlier notes', () => {
    noteSpoken('اس@اس نے ایک گھڑا دیکھا۔');
    expect(lastSpoken()).toBe('اس@اس نے ایک گھڑا دیکھا۔');
    writeReview({'کوا': {status: 'correct', note: 'fine at normal speed'}});
    reportPronunciation('کوا', '/story/crow');
    const m = readReview()['کوا']!;
    expect(m.status).toBe('incorrect');
    expect(m.note).toMatch(/^fine at normal speed; Reported in app \(\/story\/crow, \d{4}-\d{2}-\d{2}\)$/);
  });
});

describe('mergeReview', () => {
  it('keeps the newest mark, and never lets an undated copy undo a committed decision', async () => {
    const {mergeReview} = await import('@/lib/pronunciation-report');
    const committed = {ٹ: {status: 'correct' as const, choice: 'candidate' as const}};
    expect(mergeReview(committed, {ٹ: {status: 'incorrect', choice: 'neither'}})['ٹ']!.status).toBe('correct'); // stale device copy or old export
    expect(mergeReview(committed, {ٹ: {status: 'incorrect', at: 5}})['ٹ']!.status).toBe('incorrect'); // a real later mark
    expect(mergeReview({ٹ: {status: 'correct', at: 9}}, {ٹ: {status: 'incorrect', at: 5}})['ٹ']!.status).toBe('correct');
    expect(mergeReview({}, {با: {status: 'correct'}})['با']!.status).toBe('correct'); // new texts are always taken
  });
});
