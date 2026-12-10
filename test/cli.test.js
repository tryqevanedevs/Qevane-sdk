import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const entry = fileURLToPath(new URL('../bin/qevane.js',import.meta.url));
const run = (args, input) => spawnSync(process.execPath,[entry,...args],{input,encoding:'utf8'});
const h='0x'+'a'.repeat(64);
const observation={number:42,timestamp:16000,date:'1970-01-01 00:00',hash:h,stateRoot:h,receiptsRoot:h,transactionCount:1,gasUsed:2,gasLimit:3};
test('CLI build and verify through stdin',()=>{
  const built=run(['build','-','--source','synthetic-fixture'],JSON.stringify(observation));
  assert.equal(built.status,0,built.stderr);
  const capsule=JSON.parse(built.stdout);
  assert.equal(capsule.payload.source,'synthetic-fixture');
  const verified=run(['verify','-',capsule.integrity],built.stdout);
  assert.equal(verified.status,0,verified.stderr);
  assert.equal(JSON.parse(verified.stdout).chainAuthenticated,false);
  capsule.payload.state.gasUsed++;
  assert.equal(run(['verify','-'],JSON.stringify(capsule)).status,1);
});
test('CLI requires explicit provenance and rejects oversized input',()=>{
  assert.equal(run(['build','-'],JSON.stringify(observation)).status,1);
  assert.match(run(['verify','-'],'x'.repeat(2*1024*1024+1)).stderr,/size limit|exceeds/);
});
