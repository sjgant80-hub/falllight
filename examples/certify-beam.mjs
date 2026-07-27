// ════════════════════════════════════════════════════════════════
// The build-certification beam — now composed from the PALETTE (examples/nodes.mjs), not inlined.
//
//   foldValidate → address → seal → signer(id) → encryptor(key)
//   (foldsig)      (foldsig)  (hardened) (fallineage)  (konomium-vault)
//
// A valid fold-signature flows all the way through and comes out validated, content-addressed (its true
// name), sealed with its confidence κ, PROVENANCE-SIGNED (Ed25519) and ENCRYPTED at rest (AES-GCM) — one
// certificate, which then decrypts back to prove the round-trip. A runaway signature is ABSORBED at node 1
// (non-masking) — it never gets a name, a signature, or a ciphertext. Same five estate tools as before, but
// each is now a named import from the palette: `connect(...)` instead of hand-written adapters.
//
// Run:  node examples/certify-beam.mjs
// ════════════════════════════════════════════════════════════════

import { connect, refract } from '../light.mjs';
import { foldValidate, address, seal, signer, encryptor,
  generateIdentity, deriveKey, decrypt, randomBytes, F } from './nodes.mjs';

const identity = await generateIdentity();                          // Ed25519 signing identity
const key = await deriveKey('demo-master-seed', randomBytes(16));   // AES-GCM at-rest key

const beam = connect(foldValidate, address, seal, signer(identity), encryptor(key));

const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 3, angleK: 0, depth: 100 }] };

const good = await refract(beam, valid);
const bad = await refract(beam, runaway);

console.log('CERTIFY BEAM (5 palette nodes): foldValidate → address → seal → sign → encrypt');
console.log('  path spectrum (entangled):', beam.spectrum().hash, `· ${beam.spectrum().bound} nodes bound`);
console.log('');

if (good.passed) {
  const c = good.value;
  console.log('  ✓ valid build → CERTIFIED');
  console.log('      name      ', c.name);
  console.log('      signed by ', c.record.author.slice(0, 24) + '…  (seq ' + c.record.seq + ')');
  console.log('      encrypted ', 'iv+ct ' + c.sealed.ct.length + ' bytes');
  const back = await decrypt(key, c.sealed);
  console.log('      decrypts →', back, '(round-trip', back.startsWith('◊') ? 'OK ✓)' : 'FAILED)');
} else {
  console.log('  ✗ valid build unexpectedly absorbed:', good.reason);
}
console.log('  runaway build →', bad.passed ? 'passed (WRONG)' : 'ABSORBED at node 1 — never signed, never encrypted');
console.log('');
console.log(good.passed && !bad.passed
  ? '✓ five estate tools, one beam, from the palette — a build came out validated, named, sealed,\n  provenance-signed and encrypted. The runaway was absorbed at the gate.'
  : '✗ unexpected');
