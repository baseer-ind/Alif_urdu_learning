import {describe,expect,it} from 'vitest';

describe('beta freeze', () => {
  it('keeps the 78-item pronunciation backlog, every item withheld from learners', async () => {
    const {default: backlog} = await import('@/lib/pronunciation-backlog.json');
    const {withheld} = await import('@/lib/pronunciation');
    expect(backlog.length).toBe(78);
    for (const b of backlog) expect(withheld(b.key), b.key).toBe(true);
  });
});
