// ════════════════════════════════════════════════════════════════
// The grown beam — a build-certification pipeline across FIVE estate nodes.
//
//   foldsig.validate → foldsig.hash → fallhardened.seal → fallineage.sign → konomium.encrypt
//   (filter)           (lens)         (lens)              (async lens+     (async lens)
//                                                          verify filter)
//
// A valid fold-signature flows all the way through and comes out as a certificate that is: validated,
// content-addressed (its true name), sealed with its confidence, PROVENANCE-SIGNED (Ed25519), and
// ENCRYPTED at rest (AES-GCM). A runaway signature is ABSORBED at node 1 — it never gets a name, a
// signature, or a ciphertext (non-masking). Then we decrypt the certificate to prove the round-trip.
//
// Real crypto, real estate tools, one LIGHT beam. Requires siblings: ../foldsig ../fallhardened
// ../fallineage ../konomium-vault.  Run:  node examples/certify-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, connect, refract } from '../light.mjs';
import * as F from '../../foldsig/foldsig.mjs';
import { clamp01 } from '../../fallhardened/hardened.mjs';
import { generateIdentity, mint, verifyRecord } from '../../fallineage/lineage.mjs';
import { deriveKey, encrypt, decrypt, randomBytes } from '../../konomium-vault/vault.mjs';

const identity = await generateIdentity();                 // the mesh's signing identity (Ed25519)
const key = await deriveKey('demo-master-seed', randomBytes(16));  // an at-rest key (AES-GCM)

// ── five real tools, each a LIGHT node ──
const validate = node('foldsig.validate',
  (sig) => ({ sig, report: F.validate(sig) }),
  (x) => x.report.valid === true);                         // absorb anything invalid or runaway

const address = node('foldsig.hash',
  (x) => ({ ...x, name: F.hash(x.sig) }),
  (x) => /^[0-9a-f]{32}$/.test(x.name));

const seal = node('fallhardened.seal',
  (x) => ({ ...x, receipt: `◊ ${x.name} · κ:${clamp01(x.report.witness.ratio).toFixed(3)}` }),
  (x) => !!x.receipt);

const sign = node('fallineage.sign',
  async (x) => ({ ...x, record: await mint(x.receipt, identity) }),   // Ed25519 provenance record
  async (x) => { try { return (await verifyRecord(x.record)).valid === true; } catch { return false; } });

const encryptN = node('konomium.encrypt',
  async (x) => ({ name: x.name, record: x.record, sealed: await encrypt(key, x.receipt) }),  // AES-GCM at rest
  (x) => !!(x.sealed && x.sealed.ct));

// ── the beam ──
const beam = connect(validate, address, seal, sign, encryptN);

const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 3, angleK: 0, depth: 100 }] };

const good = await refract(beam, valid);
const bad = await refract(beam, runaway);

console.log('BEAM (5 nodes): validate → hash → seal → sign → encrypt');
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
  ? '✓ the beam grew: a real build flowed through FIVE estate tools and came out validated, named,\n  sealed, provenance-signed and encrypted — one certificate. The runaway was absorbed at the gate.'
  : '✗ unexpected');
