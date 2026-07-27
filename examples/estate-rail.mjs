// ════════════════════════════════════════════════════════════════
// estate-rail — the estate metabolising ITSELF, routed by fallherd. The finale of "then the estate".
//
// fallherd routes a set of real estate repos across mesh lanes (consistent-hash, load-balancer-free), and
// each lane runs the rail on its repos — assess (acg-assessor + proof-of-play) → witness (mutation gate,
// baseline-aware) → certify. Every repo comes back either admitted to the mesh with a core + mutation score,
// or sent "back to the pan" with the stage and reason. A manufactured hollow repo is included so the gate is
// seen biting over the real sweep, not just the gold set.
//
// This is not the whole ~1000-repo estate — that is ~98% scaffold by count. It is the GOLD SAMPLE: the
// sovereign tools that should genuinely pass. Requires the sibling repos + acg-assessor/proof-of-play/witness.
// Run:  node examples/estate-rail.mjs
// ════════════════════════════════════════════════════════════════

import { node, connect, refract } from '../light.mjs';
import { guts, Swarm, dispatch } from './nodes.mjs';
import { fileURLToPath } from 'node:url';
import { basename, join } from 'node:path';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

const abs = (name) => fileURLToPath(new URL(`../../${name}`, import.meta.url));

const { assess, witness } = await guts();
const certify = node('certify · graft',
  (x) => ({ repo: basename(x.repoPath), core: x.proof.verdict?.core ?? '?', mutation: x.behaviour.score,
    receipt: `core ${x.proof.verdict?.core ?? '?'} · witness ${x.behaviour.score}` }),
  (x) => !!x.receipt);

// run one repo through the rail, reporting WHERE it is absorbed (structure vs behaviour) if it is
async function runRail(task) {
  const a = await refract(assess, task.path);
  if (!a.passed) return { repo: task.key, admitted: false, stage: 'structure', detail: a.value?.proof?.verdict?.dominantTell ?? 'inadmissible' };
  const w = await refract(witness, a.value);
  if (!w.passed) return { repo: task.key, admitted: false, stage: 'behaviour', detail: `test-theatre in ${w.value?.behaviour?.source}` };
  const c = await refract(certify, w.value);
  return { repo: task.key, admitted: c.passed, stage: 'admitted', detail: c.value?.receipt };
}

// the gold sample — sovereign tools that should pass — plus one manufactured hollow repo
const gold = ['foldsig', 'fallhardened', 'attractor', 'fallherd'].map((k) => ({ key: k, path: abs(k) }));
const hollow = mkdtempSync(join(tmpdir(), 'estate-theatre-'));
writeFileSync(join(hollow, 'package.json'), JSON.stringify({ name: 'theatre', type: 'module', main: 'theatre.mjs', scripts: { test: 'node --test theatre.test.mjs' } }, null, 2));
writeFileSync(join(hollow, 'theatre.mjs'), 'export function isAdult(age) { return age >= 18; }\nexport function between(x, lo, hi) { return x > lo && x < hi; }\n');
writeFileSync(join(hollow, 'theatre.test.mjs'), "import { test } from 'node:test';\nimport { isAdult, between } from './theatre.mjs';\ntest('a', () => { isAdult(20); });\ntest('b', () => { between(5,1,10); });\n");
const tasks = [...gold, { key: 'theatre(hollow)', path: hollow }];

// fallherd routes the repos across three mesh lanes; each lane runs the rail
const lanes = ['lane-A', 'lane-B', 'lane-C'];
const swarm = new Swarm(lanes);
console.log('ESTATE RAIL — fallherd routes', tasks.length, 'repos across', lanes.length, 'lanes; each lane runs assess → witness → certify');
console.log('  routing:', tasks.map((t) => `${t.key}→${swarm.route(t.key)}`).join('  '));
console.log('  (running the real assessor + mutation gate per repo — this takes a couple of minutes)\n');

const handlers = Object.fromEntries(lanes.map((l) => [l, runRail]));
const results = await dispatch(swarm, tasks, handlers, (t) => t.key);

let admitted = 0;
for (const r of results) {
  const v = r.result;
  if (!v) { console.log(`  ? ${r.task.key} — dispatch error: ${r.error}`); continue; }
  if (v.admitted) { admitted++; console.log(`  ✓ ${v.repo.padEnd(16)} [${r.worker}]  ADMITTED · ${v.detail}`); }
  else console.log(`  ✗ ${v.repo.padEnd(16)} [${r.worker}]  back to the pan · ${v.stage}: ${v.detail}`);
}
rmSync(hollow, { recursive: true, force: true });
console.log('');
console.log(`${admitted}/${tasks.length} admitted to niceassos-mesh.`);
console.log(admitted === gold.length
  ? '✓ the gold sample all flowed the rail; the hollow repo was sent back. The estate metabolised itself,\n  routed by fallherd, gated by its own two guts — one LIGHT rail.'
  : 'ledger above is the honest result — some gold repos need attention before they are mesh-clean.');
