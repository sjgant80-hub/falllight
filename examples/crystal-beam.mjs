// ════════════════════════════════════════════════════════════════
// The lattice — a build checked from THREE independent angles AT ONCE, then recombined.
//
//                        ┌─ lens:shape      (is it well-formed?)      ─┐
//   sig ──▶ crystal ─────┼─ lens:roundtrip  (is the recipe a quine?)  ─┼──▶ certify ──▶ ◊
//                        └─ lens:stability  (does it close, κ?)       ─┘
//                          (fan out, parallel)      (recombine)
//
// The three lenses run concurrently over the SAME signature (constructive interference — independent
// checks reinforce into one verdict). The crystal is NON-MASKING (destructive interference): it certifies
// only if ALL THREE agree. The keystone case below is a build that is well-formed AND round-trips but
// RUNS AWAY — 2 of 3 lenses pass, and the lattice still absorbs it. A majority is not a pass.
//
// Requires siblings: ../foldsig ../fallhardened.  Run:  node examples/crystal-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, crystal, connect, refract } from '../light.mjs';
import * as F from '../../foldsig/foldsig.mjs';
import { clamp01 } from '../../fallhardened/hardened.mjs';

// ── three independent verification lenses, each a LIGHT node ──
const shape = node('lens:shape',
  (sig) => ({ sig, ok: F.isValidShape(sig) }),
  (x) => x.ok === true);

const roundtrip = node('lens:roundtrip',
  (sig) => ({ sig, ok: F.roundTrip(sig) }),
  (x) => x.ok === true);

const stability = node('lens:stability',
  (sig) => ({ sig, w: F.witness(sig) }),
  (x) => x.w.stable === true);                        // resolves ≥ κ of what it generates, or it's dark

// ── fan out to all three at once; recombine only if every facet agrees ──
const inspect = crystal(shape, roundtrip, stability);

// ── the recombine node: turns three agreeing facets into one certificate ──
const certify = node('certify',
  (facets) => {
    const sig = facets[0].sig;
    const w = facets[2].w;
    return { name: F.hash(sig), receipt: `◊ ${F.hash(sig)} · 3/3 lenses agree · κ:${clamp01(w.ratio).toFixed(3)}` };
  },
  (x) => /^[0-9a-f]{32}$/.test(x.name) && !!x.receipt);

// ── the lattice: crystal → certify (a fan-out feeding a beam) ──
const lattice = connect(inspect, certify);

// a valid build: generates depth, resolves enough on axis 17 to close
const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };

// a RUNAWAY build: perfectly well-formed and round-trips (2 lenses pass) but never resolves → stability dark
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 3, angleK: 0, depth: 100 }, { axis: 17, angleK: 0, depth: 1 }] };

const good = await refract(lattice, valid);
const bad = await refract(lattice, runaway);

console.log('LATTICE: crystal(shape ∥ roundtrip ∥ stability) → certify');
console.log('  crystal spectrum (entangled facets):', inspect.spectrum().hash, `· ${inspect.spectrum().bound} facets bound`);
console.log('');

// prove the runaway really does pass 2 of the 3 lenses in isolation — the non-masking point
const rShape = await refract(shape, runaway);
const rRound = await refract(roundtrip, runaway);
const rStab = await refract(stability, runaway);
console.log('  runaway build, lens-by-lens:  shape', rShape.passed ? '✓' : '✗',
  '· roundtrip', rRound.passed ? '✓' : '✗', '· stability', rStab.passed ? '✓' : '✗', '  → 2 of 3 pass');
console.log('');

if (good.passed) {
  console.log('  ✓ valid build → CERTIFIED (all three lenses agreed)');
  console.log('      ' + good.value.receipt);
} else {
  console.log('  ✗ valid build unexpectedly absorbed:', good.reason);
}
console.log('  runaway build →', bad.passed ? 'CERTIFIED (WRONG)' : 'ABSORBED — the one dark lens cancelled the lattice');
console.log('');
console.log(good.passed && !bad.passed
  ? '✓ the beam branched: one build checked from three angles at once, certified only when all agree.\n  A build that passed the majority (2/3) was still absorbed — the mesh routes AND stays non-masking.'
  : '✗ unexpected');
