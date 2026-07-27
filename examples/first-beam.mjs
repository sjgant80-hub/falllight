// ════════════════════════════════════════════════════════════════
// The first beam — a real LIGHT path across three estate nodes.
//
// This adapts already-built estate tools as LIGHT nodes and fires a beam through them:
//
//   foldsig.validate  →  foldsig.hash  →  fallhardened.clamp01 + a seal
//   (validate: filter)   (address: lens)  (seal: lens)
//
// A valid fold-signature propagates and comes out the far end as a sealed, content-addressed receipt.
// A runaway signature is ABSORBED at the first node — the beam never reaches the sealer (non-masking).
//
// Requires the sibling estate repos next to falllight: ../foldsig and ../fallhardened.
// Run:  node examples/first-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, connect, refract, entangle } from '../light.mjs';
import * as F from '../../foldsig/foldsig.mjs';
import { clamp01 } from '../../fallhardened/hardened.mjs';

// ── adapt three real tools as LIGHT nodes (lens · filter · spectrum) ──
const validate = node('foldsig.validate',
  (sig) => ({ sig, report: F.validate(sig) }),           // lens: run the real validator
  (out) => out.report.valid === true);                   // filter: absorb anything that isn't valid

const address = node('foldsig.hash',
  (x) => ({ ...x, name: F.hash(x.sig) }),                // lens: content-address it (its true name)
  (x) => /^[0-9a-f]{32}$/.test(x.name));

const seal = node('fallhardened.seal',
  (x) => ({ name: x.name,
            stable: x.report.witness.stable,
            confidence: clamp01(x.report.witness.ratio), // fallhardened primitive
            receipt: `◊ ${x.name} · stable:${x.report.witness.stable} · κ:${clamp01(x.report.witness.ratio).toFixed(3)}` }),
  (x) => !!x.receipt);

// ── the beam ──
const beam = connect(validate, address, seal);

// a VALID recipe: generates a little, resolves enough to close (resolve ≥ κ·forge)
const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
// a RUNAWAY recipe: all generation, no resolver — never closes
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 3, angleK: 0, depth: 100 }] };

const good = refract(beam, valid);
const bad = refract(beam, runaway);

console.log('BEAM: foldsig.validate → foldsig.hash → fallhardened.seal');
console.log('  path spectrum (entangled):', beam.spectrum().hash, `(${beam.spectrum().bound} nodes bound)`);
console.log('');
console.log('  valid recipe   →', good.passed ? 'PASSED · ' + good.value.receipt : 'absorbed');
console.log('  runaway recipe →', bad.passed ? 'passed' : 'ABSORBED at ' + '"' + (bad.reason || 'a node') + '"');
console.log('');
console.log(good.passed && !bad.passed
  ? '✓ the beam lit: a valid build flowed through three estate nodes and came out sealed; the runaway was absorbed before the sealer ever saw it.'
  : '✗ unexpected');

export { beam, validate, address, seal };
