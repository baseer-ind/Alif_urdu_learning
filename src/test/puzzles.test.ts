import {describe,it,expect} from 'vitest';
import {plan} from '@/lib/plan';
import {clozeOf,mistakeOf} from '@/lib/puzzles';

const sentences = plan.flatMap(d => d.activities.flatMap(a => a.kind === 'cloze' || a.kind === 'mistake' ? a.items : []));
describe('sentence puzzles from course sentences', () => {
  it('blank one plain word, with the right word among three different options', () => {
    expect(sentences.length).toBeGreaterThan(0);
    for (const [k, s] of sentences.entries()) {
      const c = clozeOf(s, sentences, k)!; expect(c).not.toBeNull();
      expect(c.options).toContain(c.words[c.blank]); expect(new Set(c.options).size).toBe(3);
      expect(c.options.filter(o => o !== c.words[c.blank]).every(o => !c.words.includes(o))).toBe(true);
    }
  });
  it('swap exactly one word, and the swapped word is not in the real sentence', () => {
    for (const [k, s] of sentences.entries()) {
      const m = mistakeOf(s, sentences, k)!; const real = s.main.trim().split(/\s+/);
      expect(m.words.filter((w, i) => w !== real[i])).toHaveLength(1);
      expect(real).not.toContain(m.words[m.wrong]); expect(real[m.wrong]).toBe(m.right);
    }
  });
});
