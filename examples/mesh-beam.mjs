// ════════════════════════════════════════════════════════════════
// mesh-beam — the whole palette in one place. Three compositions, every node a named import from
// examples/nodes.mjs, proving the estate is now one library of LIGHT nodes you connect() and crystal().
//
//   A · CERTIFY LATTICE   crystal(shape ∥ roundtrip ∥ stability) → recombine → address → seal → sign → encrypt
//                         (foldsig × fallhardened × fallineage × konomium-vault — a lattice feeding a beam, real crypto)
//   B · LIVENESS GATE     attractor.classify — pass a live bounded regime, absorb a flatline or a runaway
//   C · ROUTER            fallherd — route builds across mesh lanes; a complete routing passes, an empty swarm absorbs
//
// Run:  node examples/mesh-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, crystal, connect, refract } from '../light.mjs';
import {
  foldShape, foldRoundtrip, foldStability, address, seal, signer, encryptor, liveness, router,
  generateIdentity, deriveKey, decrypt, randomBytes, F,
} from './nodes.mjs';

const identity = await generateIdentity();
const key = await deriveKey('demo-master-seed', randomBytes(16));

// ── A · the certification lattice: a fan-out of three lenses feeding a five-tool crypto beam ──
const recombine = node('recombine', (facets) => ({ sig: facets[0].sig, w: facets[2].w }), (x) => !!x.sig);
const certifyLattice = connect(
  crystal(foldShape, foldRoundtrip, foldStability), recombine, address, seal, signer(identity), encryptor(key));

const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(), folds: [{ axis: 3, angleK: 0, depth: 100 }] };

console.log('A · CERTIFY LATTICE  crystal(shape ∥ roundtrip ∥ stability) → recombine → address → seal → sign → encrypt');
const gA = await refract(certifyLattice, valid);
const bA = await refract(certifyLattice, runaway);
if (gA.passed) {
  console.log('    ✓ valid build → CERTIFIED:', gA.value.name);
  console.log('        signed seq', gA.value.record.seq, '· encrypted', gA.value.sealed.ct.length, 'bytes ·',
    'decrypts →', (await decrypt(key, gA.value.sealed)).startsWith('◊') ? 'OK ✓' : 'FAILED');
}
console.log('    runaway build →', bA.passed ? 'CERTIFIED (WRONG)' : 'ABSORBED at the crystal (stability facet dark)');
console.log('');

// ── B · the liveness gate (attractor) ──
console.log('B · LIVENESS GATE  attractor.classify — pass a live regime, absorb a flatline or a runaway');
const series = {
  'live oscillation': Array.from({ length: 48 }, (_, i) => Math.sin(i / 3) + 0.4 * Math.sin(i / 1.7)),
  'flatline (settled)': Array.from({ length: 48 }, (_, i) => Math.exp(-i / 4)),
  'escaped (runaway)': Array.from({ length: 48 }, (_, i) => Math.pow(1.25, i)),
};
for (const [name, s] of Object.entries(series)) {
  const r = await refract(liveness, s);
  console.log(`    ${r.passed ? '✓ passes' : '✗ absorbed'} — ${name.padEnd(20)} → class "${r.value.verdict.class}"`);
}
console.log('');

// ── C · the router (fallherd) ──
console.log('C · ROUTER  fallherd — route builds across mesh lanes (consistent-hash, order-independent)');
const builds = Array.from({ length: 12 }, (_, i) => ({ key: `build-${i}` }));
const routed = await refract(router(['lane-A', 'lane-B', 'lane-C']), builds);
console.log('    ✓ complete routing —', routed.value.assignments.length, 'builds across', routed.value.workers,
  'lanes · distribution', JSON.stringify(routed.value.distribution));
const dead = await refract(router([]), builds);
console.log('    empty swarm →', dead.passed ? 'passed (WRONG)' : 'ABSORBED — every build orphaned, nothing routes');
console.log('');

console.log(gA.passed && !bA.passed && !dead.passed
  ? '✓ one palette — foldsig, fallhardened, fallineage, konomium-vault, attractor and fallherd are all\n  LIGHT nodes now: import a name, connect() or crystal() it. The estate composes.'
  : '✗ unexpected');
