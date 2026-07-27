// ════════════════════════════════════════════════════════════════
// The rail — a RAW REPO off disk flows the estate's own digestive tract, now from the PALETTE.
//
//   repoPath ──▶ assess ──────────▶ witness ─────────▶ certify ──▶ ◊ organ
//                (structure gut)     (behaviour gut,     (graft to
//                                     baseline-aware)     the mesh)
//
// `guts()` returns the two gut nodes wired to the real acg-assessor + proof-of-play (structure) and the
// witness mutation gate (behaviour). A structurally-sound, behaviourally-witnessed repo flows all the way
// through and comes out grafted to the mesh with a core score and a mutation score. A repo whose tests are
// GREEN BUT HOLLOW (test-theatre) is ABSORBED at the witness gut — it never reaches certify.
//
// Requires siblings: ../foldsig ../acg-assessor ../proof-of-play ../witness ../konomify.
// Run:  node examples/rail-beam.mjs
// ════════════════════════════════════════════════════════════════

import { node, connect, refract } from '../light.mjs';
import { guts } from './nodes.mjs';
import { fileURLToPath } from 'node:url';
import { basename, join } from 'node:path';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

const { assess, witness } = await guts();

const certify = node('certify · graft to the mesh',
  (x) => ({
    repo: basename(x.repoPath),
    receipt: `◊ ${basename(x.repoPath)} · core ${x.proof.verdict?.core ?? '?'} · witness ${x.behaviour.score} · admitted to niceassos-mesh`,
  }),
  (x) => !!x.receipt);

const rail = connect(assess, witness, certify);

console.log('RAIL (raw repo → mesh): assess → witness → certify');
console.log('  rail spectrum (entangled guts):', rail.spectrum().hash, `· ${rail.spectrum().bound} nodes bound`);
console.log('');

// good case: a real clean repo (foldsig) flows the whole rail
const foldsigPath = fileURLToPath(new URL('../../foldsig', import.meta.url));
console.log('  feeding a real repo:', basename(foldsigPath), '…  (acg-assessor + the mutation gate — a few seconds)');
const good = await refract(rail, foldsigPath);
console.log(good.passed ? '  ✓ ' + good.value.receipt : '  ✗ real repo unexpectedly absorbed: ' + good.reason);
console.log('');

// bad case: manufacture a test-theatre repo (green tests that assert nothing) and feed the rail's guts
const dir = mkdtempSync(join(tmpdir(), 'falllight-theatre-'));
writeFileSync(join(dir, 'package.json'), JSON.stringify(
  { name: 'theatre', type: 'module', main: 'theatre.mjs', scripts: { test: 'node --test theatre.test.mjs' } }, null, 2));
writeFileSync(join(dir, 'theatre.mjs'),
  'export function isAdult(age) { return age >= 18; }\nexport function between(x, lo, hi) { return x > lo && x < hi; }\n');
writeFileSync(join(dir, 'theatre.test.mjs'),
  "import { test } from 'node:test';\nimport { isAdult, between } from './theatre.mjs';\n" +
  "test('isAdult runs', () => { isAdult(20); });\ntest('between runs', () => { between(5, 1, 10); });\n");

console.log('  feeding a test-theatre repo (green tests that assert nothing) …');
const bad = await refract(connect(witness, certify), { repoPath: dir, proof: { admissible: true, verdict: {} } });
console.log(bad.passed
  ? '  ✗ test-theatre repo wrongly CERTIFIED: ' + bad.value?.receipt
  : '  ✓ ABSORBED at the witness gut — a hollow-tested repo never reaches the mesh');
rmSync(dir, { recursive: true, force: true });
console.log('');
console.log(good.passed && !bad.passed
  ? '✓ the estate ran itself: a real repo went in as a PATH and came out grafted to the mesh, verified\n  structurally and behaviourally — one LIGHT beam from the palette. A hollow repo was absorbed at the gut.'
  : '✗ unexpected');
