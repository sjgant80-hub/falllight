// ════════════════════════════════════════════════════════════════
// The first beam — the minimal real LIGHT path, three nodes from the palette.
//
//   foldValidate  →  address  →  seal
//   (foldsig)        (foldsig)    (fallhardened)
//
// A valid fold-signature propagates and comes out the far end as a sealed, content-addressed receipt.
// A runaway signature is ABSORBED at the first node — the beam never reaches the sealer (non-masking).
//
// The smallest illustration of the contract; certify-beam.mjs grows this to five nodes with real crypto.
// Requires the sibling estate repos next to falllight: ../foldsig and ../fallhardened.
// Run:  node examples/first-beam.mjs
// ════════════════════════════════════════════════════════════════

import { connect, refract } from '../light.mjs';
import { foldValidate, address, seal, F } from './nodes.mjs';

const beam = connect(foldValidate, address, seal);

// a VALID recipe: generates a little, resolves enough to close (resolve ≥ κ·forge)
const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
// a RUNAWAY recipe: all generation, no resolver — never closes
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 3, angleK: 0, depth: 100 }] };

const good = await refract(beam, valid);
const bad = await refract(beam, runaway);

console.log('BEAM: foldValidate → address → seal');
console.log('  path spectrum (entangled):', beam.spectrum().hash, `(${beam.spectrum().bound} nodes bound)`);
console.log('');
console.log('  valid recipe   →', good.passed ? 'PASSED · ' + good.value.receipt : 'absorbed');
console.log('  runaway recipe →', bad.passed ? 'passed (WRONG)' : 'ABSORBED at node 1 — the sealer never saw it');
console.log('');
console.log(good.passed && !bad.passed
  ? '✓ the beam lit: a valid build flowed through three estate nodes and came out sealed; the runaway was absorbed before the sealer ever saw it.'
  : '✗ unexpected');
