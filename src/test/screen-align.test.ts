import {describe, expect, it} from 'vitest';
import {align} from '../../scripts/screen-align';

describe('screening alignment', () => {
  const w = ['پانی', 'روٹی', 'گھر'];
  it('scores each packed word by the edits inside it', () => {
    expect(align(w, 'پانیروٹیگھر').map(a => a.score)).toEqual([0, 0, 0]);
    expect(align(w, 'پانیرومیگھر').map(a => a.score)).toEqual([0, 0.25, 0]);
    const missing = align(w, 'پانیگھر').map(a => a.score); // ties may spill one letter into a neighbour
    expect(missing[1]).toBeGreaterThanOrEqual(0.5);
    expect(Math.max(...missing)).toBe(missing[1]);
    expect(align(w, '').map(a => a.score)).toEqual([1, 1, 1]);
  });
});
