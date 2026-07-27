// ════════════════════════════════════════════════════════════════
// examples/nodes.mjs · the estate node palette — every real estate tool as a ready LIGHT node.
//
// light.mjs is the PROTOCOL (lens/filter/spectrum · connect · crystal). This is the LIBRARY built on it:
// one thin, honest LIGHT adapter per estate tool, so a new beam is `connect(...)` / `crystal(...)` of named
// imports instead of re-inlining an adapter each time. Every node here carries a REAL filter — a gate
// specific to the tool (a valid signature, a live attractor, a complete routing, an admitted repo) — never
// a vacuous `v != null`. The filter is the whole point: it is where the beam decides pass or absorb.
//
// Convention. Verification lenses take a RAW input (a fold-signature, a numeric series, a task list) and
// emit a carried object. Transform nodes (address · seal · sign · encrypt) take that carried object and
// EXTEND it. So a certification beam reads left to right: verify → address → seal → sign → encrypt.
//
// Node-only (webcrypto, fs) and requires the sibling repos: ../../foldsig ../../fallhardened ../../fallineage
// ../../konomium-vault ../../attractor ../../fallherd ../../konomify. Zero-throw by protocol — a lens that
// throws is absorbed by refract, never propagated.
// ════════════════════════════════════════════════════════════════

import { node } from '../light.mjs';
import * as F from '../../foldsig/foldsig.mjs';
import { strongHash, clamp01 } from '../../fallhardened/hardened.mjs';
import { generateIdentity, mint, verifyRecord } from '../../fallineage/lineage.mjs';
import { deriveKey, encrypt, decrypt, randomBytes } from '../../konomium-vault/vault.mjs';
import { classify, CLASS } from '../../attractor/attractor.mjs';
import { Swarm, dispatch } from '../../fallherd/swarm.mjs';
import { defaultStages } from '../../konomify/konomify.mjs';

// ── foldsig · verification lenses (raw signature → carried object; the gate is validity) ──
export const foldShape = node('foldsig.shape',
  (sig) => ({ sig, ok: F.isValidShape(sig) }), (x) => x.ok === true);

export const foldRoundtrip = node('foldsig.roundtrip',
  (sig) => ({ sig, ok: F.roundTrip(sig) }), (x) => x.ok === true);

// stable AND live: forge > 0 rejects the vacuous empty recipe that witness() calls stable:true / ratio:1
export const foldStability = node('foldsig.stability',
  (sig) => ({ sig, w: F.witness(sig) }), (x) => x.w.stable === true && x.w.forge > 0);

// valid AND live: validate() reports a well-shaped EMPTY recipe as valid:true — the honest gate adds forge > 0
export const foldValidate = node('foldsig.validate',
  (sig) => ({ sig, report: F.validate(sig) }), (x) => x.report.valid === true && x.report.witness.forge > 0);

// ── foldsig · content address (carried object with .sig → adds the true name) ──
export const address = node('foldsig.hash',
  (x) => ({ ...x, name: F.hash(x.sig) }), (x) => /^[0-9a-f]{32}$/.test(x.name));

// ── fallhardened · seal (carried object → a human-readable receipt with its confidence κ) ──
export const seal = node('fallhardened.seal',
  (x) => ({ ...x, receipt: `◊ ${x.name ?? strongHash(F.canonical(x.sig))} · κ:${clamp01(x.report?.witness?.ratio ?? x.w?.ratio ?? 1).toFixed(3)}` }),
  (x) => typeof x.receipt === 'string' && x.receipt.length > 0);

// ── fallineage · provenance signature (factory over a signing identity; Ed25519) ──
export function signer(identity) {
  return node('fallineage.sign',
    async (x) => ({ ...x, record: await mint(x.receipt ?? x.name, identity) }),
    async (x) => { try { return (await verifyRecord(x.record)).valid === true; } catch { return false; } });
}

// ── konomium-vault · encryption at rest (factory over an AES-GCM key) ──
export function encryptor(key) {
  return node('konomium.encrypt',
    async (x) => ({ ...x, sealed: await encrypt(key, x.receipt ?? x.name) }),
    (x) => !!(x.sealed && x.sealed.ct));
}

// ── attractor · liveness gate (raw numeric series → classification) ──
// PASSES a live, bounded attractor; ABSORBS a flatline (settled/dead), an escaped (runaway) or unknown
// (too little trajectory). The filter is the estate's liveness law: alive means bounded-but-never-settling.
export const liveness = node('attractor.liveness',
  (series) => ({ series, verdict: classify(series) }),
  (x) => x.verdict.class === CLASS.ATTRACTOR);

// ── fallherd · router (factory over worker ids; consistent-hash, order-independent, balanced) ──
// The lens routes every task to a worker; the filter passes only a COMPLETE routing — every task assigned,
// no orphans (an empty worker set absorbs). Deterministic: the same tasks land the same way on any replica.
const defaultKeyOf = (t) => String(t?.key ?? t?.id ?? t);
export function router(workerIds, keyOf = defaultKeyOf) {
  return node('fallherd.route',
    (tasks) => {
      const swarm = new Swarm(workerIds);
      const list = Array.isArray(tasks) ? tasks : [];
      return {
        assignments: list.map((t) => ({ task: t, worker: swarm.route(keyOf(t)) })),
        distribution: swarm.distribution(list.map(keyOf)),
        workers: swarm.size,
      };
    },
    (x) => x.assignments.length > 0 && x.assignments.every((a) => a.worker != null));
}

// ── konomify · the two guts as LIGHT nodes (async factory — wires the real acg-assessor + witness) ──
// assess = structure gut (acg-assessor + proof-of-play); witness = behaviour gut (mutation gate, every
// module). A repo PATH flows in; assess absorbs the inadmissible, witness absorbs test-theatre.
//
// The behaviour gut here is BASELINE-AWARE: it honors a repo's own reviewed-equivalent witness.baseline.json
// so equivalent mutants (irrational boundaries, comment/string false-positives) are not mistaken for
// test-theatre — the gap in konomify's default verify. Non-masking: every non-test module is gated and the
// first runaway fails the whole repo. Returns the nodes plus the raw prove/gate stages for a direct sweep.
export async function guts(base) {
  const { prove } = await defaultStages(base);              // structure gut, from the real tools
  const { runMutations } = await import('../../witness/witness.mjs');
  const { readFileSync, readdirSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');

  const behaviourGut = (repoPath) => {
    let modules;
    try {
      const main = JSON.parse(readFileSync(join(repoPath, 'package.json'), 'utf8')).main;
      const found = readdirSync(repoPath).filter((f) =>
        f.endsWith('.mjs') && !/\.test\.mjs$/.test(f) && !/^test[.-]/.test(f) && f !== 'test.mjs');
      modules = [...new Set([main, ...found].filter(Boolean))];
    } catch { return { clean: true, skipped: true, source: null, reason: 'no package.json' }; }
    if (!modules.length) return { clean: true, skipped: true, source: null, reason: 'no source modules' };
    const bl = join(repoPath, 'witness.baseline.json');
    const baseline = existsSync(bl) ? bl : undefined;       // reviewed-equivalent mutants, honored
    const checked = [];
    for (const m of modules) {
      const r = runMutations(join(repoPath, m), { cwd: repoPath, cap: 60, baseline });
      checked.push({ source: m, clean: r.clean, score: r.score });
      if (!r.clean)   // non-masking: one runaway sub-module fails the whole repo
        return { clean: false, score: r.score, survived: r.survived, source: m, modules: checked };
    }
    const worst = checked.reduce((a, b) => (b.score < a.score ? b : a), checked[0]);
    return { clean: true, score: worst.score, survived: [], source: modules.join(', '), modules: checked };
  };

  const assess = node('assess · structure gut (acg-assessor + proof-of-play)',
    (repoPath) => ({ repoPath, proof: prove(repoPath) }),
    (x) => x.proof && x.proof.admissible === true);
  const witness = node('witness · behaviour gut (mutation gate, baseline-aware, every module)',
    (x) => ({ ...x, behaviour: behaviourGut(x.repoPath) }),
    (x) => x.behaviour && x.behaviour.clean === true && x.behaviour.skipped !== true);
  return { assess, witness, prove, verify: behaviourGut };
}

// helpers a beam needs alongside the nodes — one import for identity, key, sweep, and classification
export { generateIdentity, deriveKey, encrypt, decrypt, randomBytes, verifyRecord, Swarm, dispatch, CLASS, F };
