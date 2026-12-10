#!/usr/bin/env node
import { openSync, readSync, closeSync } from 'node:fs';
import { buildCapsule, verifyCapsule, ArchiveClient } from '../src/index.js';

const MAX = 2 * 1024 * 1024;
const HELP = `Qevane CLI (local development)
  qevane build <observation.json|-> --source <synthetic-fixture|rpc-observation>
  qevane verify <capsule.json|-> [expected-digest]
  qevane store <capsule.json|-> <archive-url>
  qevane retrieve <object-id> <archive-url>
  qevane help
JSON is printed to stdout; diagnostics go to stderr. No chain authentication is performed.`;

function readJson(path) {
  const fd = path === '-' ? 0 : openSync(path, 'r');
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const b = Buffer.allocUnsafe(Math.min(65536, MAX + 1 - size));
      const count = readSync(fd, b, 0, b.length, null);
      if (!count) break;
      size += count;
      if (size > MAX) throw Error('Input exceeds 2 MiB');
      chunks.push(b.subarray(0, count));
    }
    return JSON.parse(Buffer.concat(chunks, size).toString('utf8'));
  } finally {
    if (fd !== 0) closeSync(fd);
  }
}

async function main(args) {
  const [cmd, first, second, third] = args;
  const print = v => console.log(JSON.stringify(v, null, 2));
  if (args.length === 0 || (cmd === 'help' && args.length === 1) || (cmd === '--help' && args.length === 1)) {
    console.log(HELP); return;
  }
  if (cmd === 'build' && args.length === 4 && second === '--source' &&
      ['synthetic-fixture','rpc-observation'].includes(third)) {
    print(buildCapsule(readJson(first), {source:third})); return;
  }
  if (cmd === 'verify' && (args.length === 2 || args.length === 3)) {
    if (second !== undefined && !/^[0-9a-f]{64}$/i.test(second)) throw Error('Expected a 64-character hex digest');
    const r = verifyCapsule(readJson(first), second);
    print(r);
    if (!r.schemaValid || !r.integrityValid || r.expectedDigestMatches === false) process.exitCode = 1;
    return;
  }
  if (cmd === 'store' && args.length === 3) {
    print({objectId:await new ArchiveClient(second).store(readJson(first))}); return;
  }
  if (cmd === 'retrieve' && args.length === 3) {
    print(await new ArchiveClient(second).retrieve(first)); return;
  }
  throw Error('Invalid arguments. Run qevane help.');
}
main(process.argv.slice(2)).catch(e=>{ console.error(e.message); process.exitCode=1; });
