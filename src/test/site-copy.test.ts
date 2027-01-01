import {describe,expect,it} from 'vitest';
import {site,siteLang} from '@/lib/site-copy';
import type {Text} from '@/lib/learning';

const all=(v:unknown):Text[]=>v&&typeof v==='object'?('en' in v&&typeof (v as Text).en==='string'?[v as Text]:Object.values(v).flatMap(all)):[];
const slots=(s:string)=>(s.match(/\{\w+\}/g)??[]).sort().join();

describe('website copy', () => {
  it('has every sentence in all six languages, with the same {slots} as English', () => {
    const texts=all(site);expect(texts.length).toBeGreaterThan(80);
    for (const x of texts) for (const l of ['hi','ar','bn','es','ur'] as const) {
      expect(x[l], x.en).toBeTruthy();expect(x[l], `${l} left in English`).not.toBe(x.en);
      expect(slots(x[l]!), `${l}: ${x.en}`).toBe(slots(x.en));
    }
  });
  it('reads only supported languages from the address', () => {
    expect(siteLang('ur')).toBe('ur');expect(siteLang('en')).toBe('en');
    for (const v of [null,undefined,'zz','UR',['ur'],'null']) expect(siteLang(v)).toBe('en');
  });
});
