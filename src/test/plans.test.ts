import {describe,expect,it} from 'vitest';
import {tierOf,can,features} from '@/lib/plans';
const day=86_400_000,now=Date.UTC(2027,0,1);
describe('entitlements',()=>{
 it('the licensed core course is free for everyone, and never premium-only',()=>{
  for(const f of ['course','stories','review','writing','offline','certificate'] as const)expect(can('free',f)).toBe(true);
  expect(features.premium.filter(f=>!features.free.includes(f as never))).toEqual(['sync','dashboard','export','insights','worksheets.custom','stories.original','family']);
 });
 it('tiers follow sign-in and subscription state',()=>{
  expect(tierOf(false,{status:'active',current_end:now+day,paid:true},now)).toBe('free');
  expect(tierOf(true,null,now)).toBe('registered');
  expect(tierOf(true,{status:'active',current_end:now+day,paid:true},now)).toBe('premium');
  expect(tierOf(true,{status:'pending',current_end:now+day,paid:true},now)).toBe('premium');
  expect(tierOf(true,{status:'cancelled',current_end:now+day,paid:true},now)).toBe('premium');
  expect(tierOf(true,{status:'cancelled',current_end:now-1},now)).toBe('registered');
  expect(tierOf(true,{status:'halted',current_end:now+day},now)).toBe('registered');
  expect(tierOf(true,{status:'active',current_end:now-1},now)).toBe('registered');
  expect(tierOf(true,{status:'created',current_end:null},now)).toBe('registered');
  expect(tierOf(true,{status:'active',current_end:now+day,paid:false},now)).toBe('registered'); // refunded or unpaid
  expect(tierOf(true,{status:'active',current_end:now+day},now)).toBe('registered');
 });
});
