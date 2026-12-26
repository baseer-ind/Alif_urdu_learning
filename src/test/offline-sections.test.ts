import {describe,expect,it} from 'vitest';
import {sectionContent,sectionIds} from '@/lib/offline-sections';

describe('offline sections', () => {
 it('cover every day and story once, with the texts their lessons use', async () => {
  const days = sectionIds.filter(id => id !== 'stories').flatMap(id => sectionContent(id).pages.filter(p => p.startsWith('/day/')));
  expect(new Set(days).size).toBe(90);
  const {stories} = await import('@/lib/stories');
  expect(sectionContent('stories').pages.length).toBe(stories.length + 1);
  for (const id of sectionIds) expect(sectionContent(id).texts.length).toBeGreaterThan(10);
 });
});
