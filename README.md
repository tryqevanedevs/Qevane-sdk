![Qevane Lens](assets/banner.svg)

# Qevane SDK

Node.js integration library for constructing, inspecting and preserving State Capsules.

## Usage

```js
import { buildCapsule, verifyCapsule, ArchiveClient } from '@qevane/sdk';
const capsule = buildCapsule(observation, { source: 'rpc-observation' });
const result = verifyCapsule(capsule);
const archive = new ArchiveClient('http://127.0.0.1:8080');
const id = await archive.store(capsule);
const restored = await archive.retrieve(id);
```

Install dependencies with `npm install --ignore-scripts` and run `npm test`. Protocol and Verifier are pinned Git dependencies. This package is not published on npm. Run the Archive service separately; the automated integration test uses a mock transport rather than a running service.

## Ecosystem

[lens](https://github.com/tryqevanedevs/qevane-lens) · [core](https://github.com/tryqevanedevs/Qevane-core) · [protocol](https://github.com/tryqevanedevs/Qevane-protocol) · [verifier](https://github.com/tryqevanedevs/Qevane-verifier) · [indexer](https://github.com/tryqevanedevs/Qevane-indexer) · [sdk](https://github.com/tryqevanedevs/Qevane-sdk) · [archive](https://github.com/tryqevanedevs/Qevane-archive) · [contracts](https://github.com/tryqevanedevs/Qevane-contracts) · [docs](https://github.com/tryqevanedevs/Qevane-docs)

Content integrity only; no production deployment or authenticated chain proof.

Official project domain: [qevane.com](https://qevane.com).

[Developer portal source](https://github.com/tryqevanedevs/Qevane-docs) · Intended hostname: `docs.qevane.com` (activation pending).
