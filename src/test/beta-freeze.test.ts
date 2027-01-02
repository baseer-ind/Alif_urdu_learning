import {describe,expect,it} from 'vitest';

describe('beta freeze', () => {
  it('keeps the 67-item pronunciation backlog, every item withheld from learners', async () => {
    const {default: backlog} = await import('@/lib/pronunciation-backlog.json');
    const {withheld} = await import('@/lib/pronunciation');
    expect(backlog.length).toBe(67);
    for (const b of backlog) expect(withheld(b.key), b.key).toBe(true);
  });
  it('never approves a recording the reviewer marked incorrect', async () => {
    const {default: review} = await import('@/lib/pronunciation-review.json');
    const {default: overrides} = await import('@/lib/pronunciation-overrides.json');
    const marks = review as Record<string, {status: string; choice?: string}>;
    for (const k of Object.keys(overrides)) expect(marks[k.split('@')[0]!]?.status, k).not.toBe('incorrect');
    for (const [k, m] of Object.entries(marks)) if (m.choice && m.choice !== 'neither') expect(m.status, k).toBe('correct');
  });
});
