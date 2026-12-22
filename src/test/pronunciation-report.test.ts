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
