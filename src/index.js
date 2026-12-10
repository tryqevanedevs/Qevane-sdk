import { buildCapsule } from '@qevane/protocol';
import { verifyCapsule } from '@qevane/verifier';
import { createHash } from 'node:crypto';

export { buildCapsule, verifyCapsule };
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const validId = id => typeof id === 'string' && /^[0-9a-f]{64}$/.test(id);
const MAX_BYTES = 2 * 1024 * 1024;
async function boundedBytes(response, limit) {
  const announced = Number(response.headers.get('content-length'));
  if (announced > limit) { await response.body?.cancel(); throw new Error('Response exceeds size limit'); }
  if (!response.body) throw new Error('Empty response body');
  const reader = response.body.getReader();
  const parts = [];
  let total = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) { await reader.cancel(); throw new Error('Response exceeds size limit'); }
      parts.push(Buffer.from(value));
    }
    return Buffer.concat(parts, total);
  } finally { reader.releaseLock(); }
}
export class ArchiveClient {
  constructor(baseUrl, { transport = fetch } = {}) {
    const url = new URL(baseUrl);
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new TypeError('Invalid archive URL');
    this.base = url.href.replace(/\/$/,'');
    this.transport = transport;
  }
  async store(capsule) {
    if (!verifyCapsule(capsule).integrityValid) throw new Error('Invalid capsule digest');
    const body = JSON.stringify(capsule);
    if (Buffer.byteLength(body) > MAX_BYTES) throw new Error('Capsule exceeds size limit');
    const expected = hash(body);
    const response = await this.transport(this.base+'/objects',{method:'POST',headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('Archive write failed: '+response.status);
    const result = JSON.parse((await boundedBytes(response, 4096)).toString('utf8'));
    if (result.objectId !== expected) throw new Error('Archive returned incorrect object ID');
    return expected;
  }
  async retrieve(id) {
    if (!validId(id)) throw new TypeError('Invalid object ID');
    const response = await this.transport(this.base+'/objects/'+id,{signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('Archive read failed: '+response.status);
    const bytes = await boundedBytes(response, MAX_BYTES);
    if (hash(bytes) !== id) throw new Error('Archive object integrity failure');
    const capsule = JSON.parse(bytes.toString('utf8'));
    if (!verifyCapsule(capsule).integrityValid) throw new Error('Invalid capsule digest');
    return capsule;
  }
}
