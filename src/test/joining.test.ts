// Slice 3 prototype: joining positions, word pieces and arrangement feedback.
import {describe,expect,it} from 'vitest';
import {letters} from '@/lib/learning';
import {buildWords,checkNext,formOf,joinsForward,nonJoining,piecesOf,positionIn,positionsOf} from '@/lib/joining';
import {normalizeSkills,recordAttempt} from '@/lib/mastery';

describe('joining',()=>{
 it('has exactly the ten curriculum letters checked against the font as non-joining',()=>{
  expect([...nonJoining].sort()).toEqual(['ا','د','ڈ','ذ','ر','ڑ','ز','ژ','و','ے'].sort());
  for(const g of nonJoining)expect(letters.some(l=>l.glyph===g),g).toBe(true);
  expect(letters.filter(l=>joinsForward(l.glyph))).toHaveLength(28);
 });
 it('works out each letter position from its neighbours',()=>{
  const w=[...'پانی'];expect(w.map((_,i)=>positionIn(w,i))).toEqual(['start','end','start','end']);
  const k=[...'کتاب'];expect(k.map((_,i)=>positionIn(k,i))).toEqual(['start','middle','end','alone']);
  const r=[...'روٹی'];expect(r.map((_,i)=>positionIn(r,i))).toEqual(['alone','alone','start','end']);
 });
 it('asks the font for a form with zero-width joiners, and only offers real positions',()=>{
  expect(formOf('ت','middle')).toBe('\u200dت\u200d');expect(formOf('ت','alone')).toBe('ت');
  expect(positionsOf('ر')).toEqual(['alone','end']);expect(positionsOf('ب')).toHaveLength(4);
 });
 it('splits words into pieces after each non-joining letter',()=>{
  expect(piecesOf([...'انار'])).toEqual(['ا','نا','ر']);expect(piecesOf([...'چاند'])).toEqual(['چا','ند']);
 });
 it('uses curriculum words only, in order of difficulty',()=>{
  for(const w of buildWords)expect(letters.some(l=>l.word===w.glyph),w.glyph).toBe(true);
  expect(buildWords.map(w=>w.level)).toEqual([0,1,2,3,4]);
 });
 it('explains a letter tapped too early and a letter not in the word',()=>{
  const w=buildWords[0]!;// پانی
  expect(checkNext(w,0,'پ').kind).toBe('ok');
  expect(checkNext(w,0,'ن')).toMatchObject({kind:'later'});
  expect(checkNext(w,0,'ن').text.en).toBe('ن is in پانی, but later. Urdu is read from the right: پ comes next.');
  expect(checkNext(w,1,'ب').text.en).toBe('پانی has no ب. Look for ا.');
  for(const v of Object.values(checkNext(w,1,'ب').text))expect(v).not.toMatch(/\{/);
 });
 it('stores word building in the mastery record without breaking saved data',()=>{
  const s=recordAttempt(undefined,'word:پانی',{kind:'build',wrong:0,hints:0},'2026-12-20');
  expect(normalizeSkills(s)).toEqual(s);
 });
});
