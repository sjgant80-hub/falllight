// ════════════════════════════════════════════════════════════════
// The lattice — a build checked from THREE independent angles AT ONCE, now from the PALETTE.
//
//                        ┌─ foldShape      (well-formed?)          ─┐
//   sig ──▶ crystal ─────┼─ foldRoundtrip  (an unambiguous quine?) ─┼──▶ certify ──▶ ◊
//                        └─ foldStability  (closes, live, κ?)      ─┘
//                          (fan out, parallel)      (recombine)
//
// The three verification lenses (foldShape ∥ foldRoundtrip ∥ foldStability) are named imports now. They run
// concurrently over the SAME signature; the crystal is NON-MASKING, so it certifies only if all three
// agree. Keystone: a runaway build that is well-formed AND round-trips (2 of 3 lenses pass) is still
// absorbed — one dark facet cancels the lattice. A majority is not a pass.
//
// Run:  node examples/crystal-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, crystal, connect, refract } from '../light.mjs';
import { foldShape, foldRoundtrip, foldStability, F } from './nodes.mjs';

// fan out to all three at once; the crystal recombines only if every facet agrees
const inspect = crystal(foldShape, foldRoundtrip, foldStability);

// recombine three agreeing facets ([shapeOut, roundtripOut, stabilityOut]) into one certificate
const certify = node('certify',
  (facets) => {
    const sig = facets[0].sig, w = facets[2].w;
    return { name: F.hash(sig), receipt: `◊ ${F.hash(sig)} · 3/3 lenses agree · κ:${w.ratio.toFixed(3)}` };
  },
  (x) => /^[0-9a-f]{32}$/.test(x.name) && !!x.receipt);

const lattice = connect(inspect, certify);

const valid = { seed: 'fold-0', spine: F.SPINE.slice(),
  folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(),        // well-formed + round-trips, never resolves
  folds: [{ axis: 3, angleK: 0, depth: 100 }, { axis: 17, angleK: 0, depth: 1 }] };

const good = await refract(lattice, valid);
const bad = await refract(lattice, runaway);

console.log('LATTICE: crystal(foldShape ∥ foldRoundtrip ∥ foldStability) → certify');
console.log('  crystal spectrum (entangled facets):', inspect.spectrum().hash, `· ${inspect.spectrum().bound} facets bound`);
console.log('');
const rShape = await refract(foldShape, runaway);
const rRound = await refract(foldRoundtrip, runaway);
const rStab = await refract(foldStability, runaway);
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
  ? '✓ one build checked from three angles at once, certified only when all agree. A build that passed\n  the majority (2/3) was still absorbed — the mesh routes AND stays non-masking, all from the palette.'
  : '✗ unexpected');
