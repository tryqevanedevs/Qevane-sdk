import { buildCapsule } from '@qevane/protocol';
import { verifyCapsule } from '@qevane/verifier';
import { createHash } from 'node:crypto';

export { buildCapsule, verifyCapsule };
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const validId = id => typeof id === 'string' && /^[0-9a-f]{64}$/.test(id);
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
    const expected = hash(body);
    const response = await this.transport(this.base+'/objects',{method:'POST',headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('Archive write failed: '+response.status);
    const result = await response.json();
    if (result.objectId !== expected) throw new Error('Archive returned incorrect object ID');
    return expected;
  }
  async retrieve(id) {
    if (!validId(id)) throw new TypeError('Invalid object ID');
    const response = await this.transport(this.base+'/objects/'+id,{signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('Archive read failed: '+response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 2*1024*1024 || hash(bytes) !== id) throw new Error('Archive object integrity failure');
    const capsule = JSON.parse(bytes.toString('utf8'));
    if (!verifyCapsule(capsule).integrityValid) throw new Error('Invalid capsule digest');
    return capsule;
  }
}
