import {describe,expect,it} from 'vitest';
import {adaptiveSession,assessment,families,familyResults,letterStats,weeklyReport,worksheetLines,weight} from '@/lib/plus';
import {letters} from '@/lib/learning';
import {recordAttempt} from '@/lib/mastery';
const today='2027-01-08';
describe('Alif Plus tools',()=>{
 it('families only use real alphabet letters, each letter once',()=>{const all=families.flat();expect(new Set(all).size).toBe(all.length);for(const g of all)expect(letters.some(l=>l.glyph===g)).toBe(true);});
 it('adaptive practice favours weak letters and uses look-alike distractors',()=>{
  let skills={};for(let i=0;i<5;i++)skills=recordAttempt(skills,'letter:ث',{kind:'find',wrong:2,hints:0},'2027-01-0'+(i+1));
  const stats=letterStats(skills,today);const weak=stats.find(s=>s.glyph==='ث')!;expect(weight(weak)).toBeGreaterThan(weight(stats.find(s=>s.glyph==='ا')!));
  const counts:Record<string,number>={};for(let seed=1;seed<=200;seed++)for(const q of adaptiveSession(stats,8,seed))counts[q.glyph]=(counts[q.glyph]??0)+1;
  expect(counts['ث']!).toBeGreaterThan(counts['ا']??0);
  const q=adaptiveSession(stats,8,3);expect(new Set(q.map(x=>x.glyph)).size).toBe(8);
  for(const x of q){expect(x.options).toContain(x.glyph);expect(new Set(x.options).size).toBe(4);}
 });
 it('assessment covers every family, is reproducible, and scores per family',()=>{
  const a=assessment(7);expect(a).toHaveLength(20);expect(assessment(7)).toEqual(a);
  for(const f of families)expect(a.some(q=>f.includes(q.glyph))).toBe(true);
  const res=familyResults(a,Object.fromEntries(a.map((_,i)=>[i,true])));expect(res.reduce((s,r)=>s+r.asked,0)).toBe(20);expect(res.every(r=>r.right===r.asked)).toBe(true);
 });
 it('weekly report counts only the last 7 days',()=>{
  let s={};s=recordAttempt(s,'letter:ب',{kind:'find',wrong:0,hints:0},'2026-12-20');s=recordAttempt(s,'letter:ب',{kind:'find',wrong:0,hints:0},'2027-01-05');s=recordAttempt(s,'letter:ت',{kind:'find',wrong:1,hints:0},'2027-01-07');
  const r=weeklyReport(s,['2026-12-20','2027-01-05','2027-01-07'],today);
  expect(r).toMatchObject({start:'2027-01-02',activeDays:2,answers:2,accuracy:.5});expect(r.needsWork.map(x=>x.glyph)).toEqual(['ت']);
  expect(weeklyReport(s,[],today).activeDays).toBe(2); // practice days count even with no lesson finished
 });
 it('worksheet keeps only Urdu script from what the learner typed',()=>{expect(worksheetLines('سلام, hello<script>\nپاکستان،  دوست ')).toEqual(['سلام','پاکستان','دوست']);expect(worksheetLines('a,b')).toEqual([]);});
});
