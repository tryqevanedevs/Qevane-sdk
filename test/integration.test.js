import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { buildCapsule,verifyCapsule,ArchiveClient } from '../src/index.js';
const h='0x'+'a'.repeat(64);
const observation={number:42,timestamp:16000,date:'1970-01-01 00:00',hash:h,stateRoot:h,receiptsRoot:h,transactionCount:1,gasUsed:2,gasLimit:3};
test('protocol-verifier-archive transport round trip',async()=>{
 const objects=new Map();
 const transport=async(url,options={})=>{
  if(options.method==='POST'){
   const id=createHash('sha256').update(options.body).digest('hex');
   objects.set(id,options.body);
   return Response.json({objectId:id},{status:201});
  }
  const body=objects.get(url.split('/').at(-1));
  return new Response(body??'',{status:body?200:404});
 };
 const capsule=buildCapsule(observation,{source:'synthetic-fixture'});
 assert.equal(verifyCapsule(capsule).integrityValid,true);
 const client=new ArchiveClient('http://localhost:8080',{transport});
 const id=await client.store(capsule);
 assert.deepEqual(await client.retrieve(id),capsule);
 objects.set(id,'{}');
 await assert.rejects(()=>client.retrieve(id),/integrity/);
});
