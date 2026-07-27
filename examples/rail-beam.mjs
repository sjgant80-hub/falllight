// ════════════════════════════════════════════════════════════════
// The rail — a RAW REPO off disk flows through the estate's own digestive tract, as one LIGHT beam.
//
//   repoPath ──▶ assess ──────────▶ witness ─────────▶ certify ──▶ ◊ organ
//                (structure gut:     (behaviour gut:    (graft to
//                 acg-assessor +      witness mutation   the mesh)
//                 proof-of-play)      gate, every module)
//
// Every earlier beam carried a hand-built photon (a fold-signature). This one takes a REPO PATH and runs
// the real tools: konomify's own two guts, each wrapped as a LIGHT node. A structurally-sound, behaviourally-
// witnessed repo flows all the way through and comes out grafted to the mesh with a core score and a
// mutation score. A repo whose tests are GREEN BUT HOLLOW (test-theatre) is ABSORBED at the witness gut —
// it never reaches certify (non-masking: a clean structure cannot carry an unproven behaviour).
//
// This is the estate metabolising itself through LIGHT: the digestive tract IS a beam.
// Requires siblings: ../foldsig ../acg-assessor ../proof-of-play ../witness ../konomify.
// Run:  node examples/rail-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, connect, refract } from '../light.mjs';
import { defaultStages } from '../../konomify/konomify.mjs';
import { fileURLToPath } from 'node:url';
import { basename, join } from 'node:path';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

// Wire the REAL tools (acg-assessor + proof-of-play as `prove`; witness mutation gate as `verify`),
// resolved relative to konomify.mjs — no forge needed for the rail.
const { prove, verify } = await defaultStages();

// ── konomify's two guts, each a LIGHT node ──
const assess = node('assess · structure gut (acg-assessor + proof-of-play)',
  (repoPath) => ({ repoPath, proof: prove(repoPath) }),
  (x) => x.proof && x.proof.admissible === true);            // not admissible → absorbed, back to the pan

const witnessNode = node('witness · behaviour gut (mutation gate, every module)',
  (x) => ({ ...x, behaviour: verify(x.repoPath) }),
  (x) => x.behaviour && x.behaviour.clean === true && x.behaviour.skipped !== true); // test-theatre → absorbed

const certify = node('certify · graft to the mesh',
  (x) => ({
    repo: basename(x.repoPath),
    core: x.proof.verdict?.core ?? null,
    mutation: x.behaviour.score,
    receipt: `◊ ${basename(x.repoPath)} · core ${x.proof.verdict?.core ?? '?'} · witness ${x.behaviour.score} · admitted to niceassos-mesh`,
  }),
  (x) => !!x.receipt);

// ── the rail ──
const rail = connect(assess, witnessNode, certify);

console.log('RAIL (raw repo → mesh): assess → witness → certify');
console.log('  rail spectrum (entangled guts):', rail.spectrum().hash, `· ${rail.spectrum().bound} nodes bound`);
console.log('');

// ── good case: a REAL clean repo (foldsig) flows the whole rail ──
const foldsigPath = fileURLToPath(new URL('../../foldsig', import.meta.url));
console.log('  feeding a real repo:', basename(foldsigPath), '…  (running acg-assessor + the mutation gate — a few seconds)');
const good = await refract(rail, foldsigPath);
if (good.passed) {
  console.log('  ✓ ' + good.value.receipt);
} else {
  console.log('  ✗ real repo unexpectedly absorbed — where:', good.reason);
}
console.log('');

// ── bad case: manufacture a TEST-THEATRE repo (green tests that assert nothing) and feed the rail ──
const dir = mkdtempSync(join(tmpdir(), 'falllight-theatre-'));
writeFileSync(join(dir, 'package.json'), JSON.stringify(
  { name: 'theatre', type: 'module', main: 'theatre.mjs', scripts: { test: 'node --test theatre.test.mjs' } }, null, 2));
writeFileSync(join(dir, 'theatre.mjs'),                     // real decision logic — boundaries that matter
  'export function isAdult(age) { return age >= 18; }\nexport function between(x, lo, hi) { return x > lo && x < hi; }\n');
writeFileSync(join(dir, 'theatre.test.mjs'),               // runs the code, checks NOTHING — the classic hollow test
  "import { test } from 'node:test';\nimport { isAdult, between } from './theatre.mjs';\n" +
  "test('isAdult runs', () => { isAdult(20); });\ntest('between runs', () => { between(5, 1, 10); });\n");

console.log('  feeding a test-theatre repo:', basename(dir), '(green tests that assert nothing) …');
const bad = await refract(connect(witnessNode, certify), { repoPath: dir, proof: { admissible: true, verdict: {} } });
if (!bad.passed) {
  console.log('  ✓ ABSORBED at the witness gut — a hollow-tested repo never reaches the mesh');
} else {
  console.log('  ✗ test-theatre repo wrongly CERTIFIED:', bad.value?.receipt);
}
rmSync(dir, { recursive: true, force: true });
console.log('');

console.log(good.passed && !bad.passed
  ? '✓ the estate ran itself: a real repo went in as a PATH and came out grafted to the mesh, verified\n  structurally and behaviourally — one LIGHT beam. A green-but-hollow repo was absorbed at the gut.'
  : '✗ unexpected');
