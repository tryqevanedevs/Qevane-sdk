export { buildCapsule } from '@qevane/protocol';
export { verifyCapsule } from '@qevane/verifier';
import type { Capsule } from '@qevane/protocol';
export class ArchiveClient { constructor(baseUrl:string,options?:{transport?:typeof fetch}); store(capsule:Capsule):Promise<string>; retrieve(id:string):Promise<Capsule>; }
