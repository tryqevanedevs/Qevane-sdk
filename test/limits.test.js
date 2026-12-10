import test from 'node:test';
import assert from 'node:assert/strict';
import { ArchiveClient } from '../src/index.js';
test('rejects oversized streamed archive responses',async()=>{
 const transport=async()=>new Response(new Uint8Array(2*1024*1024+1));
 const client=new ArchiveClient('http://localhost:8080',{transport});
 await assert.rejects(()=>client.retrieve('a'.repeat(64)),/size limit/);
});
test('rejects malformed identifiers before transport',async()=>{
 const client=new ArchiveClient('http://localhost:8080',{transport:async()=>{throw Error('unexpected network')}});
 await assert.rejects(()=>client.retrieve('../bad'),/Invalid object ID/);
});
