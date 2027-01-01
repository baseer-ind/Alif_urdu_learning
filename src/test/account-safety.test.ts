import {describe,expect,it} from 'vitest';
import fs from 'node:fs';
import {devEmailAllowed} from '@/lib/account.server';

describe('account safety',()=>{
 it('test-mode sign-in codes only work on a loopback address with the flag',()=>{
  for(const host of ['https://alif.arusa.app','https://baseer-ind-alif-urdu-learning.ataulnadeem.workers.dev','https://alif-preview-pr-26.ataulnadeem.workers.dev','https://localhost.evil.example'])
   expect(devEmailAllowed(host+'/api/account','1')).toBe(false);
  expect(devEmailAllowed('http://127.0.0.1:8788/api/account',undefined)).toBe(false);
  expect(devEmailAllowed('http://127.0.0.1:8788/api/account','1')).toBe(true);
 });
 it('no deploy or preview workflow sets the test-mode flag',()=>{
  for(const f of fs.readdirSync('.github/workflows'))expect(fs.readFileSync(`.github/workflows/${f}`,'utf8')).not.toMatch(/ALIF_DEV_EMAIL/);
 });
});
