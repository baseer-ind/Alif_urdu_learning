import {describe, expect, it} from 'vitest';
import {fill, shapeScore, traceGood, type Pt} from '@/lib/handwriting';

// A 100x60 "letter": a horizontal bar (y 28-32, x 10-90) and a dot at (50, 50).
const w = 100, h = 60, mask = new Uint8Array(w * h);
for (let y = 28; y <= 32; y++) for (let x = 10; x <= 90; x++) mask[y * w + x] = 1;
for (let y = 48; y <= 52; y++) for (let x = 48; x <= 52; x++) mask[y * w + x] = 1;
const line = (a: Pt, b: Pt) => [a, ...fill(a, b)];

describe('tracing over the letter shape', () => {
  it('accepts a trace that follows the bar and the dot', () => {
    const s = shapeScore(mask, w, h, [...line([10, 30], [90, 30]), [50, 50]], 6);
    expect(traceGood(s)).toBe(true);
  });
  it('notices ink off the letter', () => {
    const s = shapeScore(mask, w, h, line([10, 5], [90, 5]), 6);
    expect(s.inside).toBe(0);
    expect(traceGood(s)).toBe(false);
  });
  it('notices a letter only half traced', () => {
    const s = shapeScore(mask, w, h, line([10, 30], [45, 30]), 6);
    expect(s.inside).toBe(1);
    expect(s.covered).toBeLessThan(0.6);
  });
});
