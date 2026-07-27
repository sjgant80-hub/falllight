// Palette verification — every node must (a) speak LIGHT and (b) have a filter that BITES: pass the valid
// case, absorb the real failure modes. Not in the konomify gate (npm test = light.test.mjs); run explicitly:
//   node --test examples/nodes.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speaksLight, refract } from '../light.mjs';
import {
  foldShape, foldRoundtrip, foldStability, foldValidate, address, seal,
  signer, encryptor, liveness, router, guts,
  generateIdentity, deriveKey, randomBytes, F,
} from './nodes.mjs';

const valid = { seed: 'fold-0', spine: F.SPINE.slice(), folds: [{ axis: 2, angleK: 0, depth: 3 }, { axis: 17, angleK: 0, depth: 6 }] };
const empty = { seed: 'fold-0', spine: F.SPINE.slice(), folds: [] };
const runaway = { seed: 'fold-0', spine: F.SPINE.slice(), folds: [{ axis: 3, angleK: 0, depth: 100 }] };
const junk = { not: 'a signature' };

test('every exported node/instance speaks LIGHT (lens · filter · spectrum)', async () => {
  const identity = await generateIdentity();
  const key = await deriveKey('demo-master-seed', randomBytes(16));
  for (const n of [foldShape, foldRoundtrip, foldStability, foldValidate, address, seal, liveness,
    signer(identity), encryptor(key), router(['w0', 'w1'])]) {
    assert.equal(speaksLight(n).ok, true, `${n.name} speaks LIGHT`);
  }
});

test('foldsig lenses pass a valid signature', async () => {
  assert.equal((await refract(foldShape, valid)).passed, true);
  assert.equal((await refract(foldRoundtrip, valid)).passed, true);
  assert.equal((await refract(foldStability, valid)).passed, true);
  assert.equal((await refract(foldValidate, valid)).passed, true);
});

test('foldsig liveness gates absorb the VACUOUS EMPTY recipe (forge > 0 fix)', async () => {
  // shape + roundtrip pass an empty recipe (it is well-formed), but stability/validate must NOT
  assert.equal((await refract(foldShape, empty)).passed, true);
  assert.equal((await refract(foldStability, empty)).passed, false, 'empty recipe is not live');
  assert.equal((await refract(foldValidate, empty)).passed, false, 'validate must add liveness');
});

test('foldStability absorbs a runaway (resolve < κ·forge); the SHAPE gates absorb junk', async () => {
  assert.equal((await refract(foldStability, runaway)).passed, false);
  // junk is absorbed by every gate that checks SHAPE or LIVENESS…
  for (const n of [foldShape, foldStability, foldValidate])
    assert.equal((await refract(n, junk)).passed, false, `${n.name} absorbs junk`);
  // …but NOT foldRoundtrip: canonical() normalizes junk to an empty recipe, which trivially round-trips.
  // roundTrip is a DETERMINISM lens, not a shape gate ("canonical is looser than validity") — which is
  // exactly why a beam gates shape first, and why the crystal's shape facet absorbs junk non-maskingly.
  assert.equal((await refract(foldRoundtrip, junk)).passed, true, 'roundtrip alone is not a shape gate');
});

test('address adds a 32-hex true name; seal adds a receipt', async () => {
  const a = await refract(address, { sig: valid });
  assert.equal(a.passed, true);
  assert.match(a.value.name, /^[0-9a-f]{32}$/);
  const s = await refract(seal, a.value);
  assert.equal(s.passed, true);
  assert.match(s.value.receipt, /^◊ [0-9a-f]{32} · κ:/);
});

test('signer signs + self-verifies (Ed25519); a tampered record is absorbed', async () => {
  const identity = await generateIdentity();
  const sign = signer(identity);
  const r = await refract(sign, { name: 'abc', receipt: '◊ demo' });
  assert.equal(r.passed, true);
  assert.equal(r.value.record.seq, 0);
  // tamper: a record whose signature won't verify must be absorbed by the filter (async verify)
  const bad = { ...r.value, record: { ...r.value.record, sig: 'f'.repeat(128) } };
  assert.equal((await sign.filter(bad)), false, 'a forged sig fails the filter');
});

test('encryptor seals to AES-GCM ciphertext; a non-encrypting output is absorbed', async () => {
  const key = await deriveKey('demo-master-seed', randomBytes(16));
  const enc = encryptor(key);
  const r = await refract(enc, { name: 'abc', receipt: '◊ demo' });
  assert.equal(r.passed, true);
  assert.ok(r.value.sealed.ct && r.value.sealed.iv);
  assert.equal(enc.filter({ sealed: null }), false);
});

test('liveness passes a bounded attractor, absorbs flatline / escaped / too-short', async () => {
  const attractor = Array.from({ length: 48 }, (_, i) => Math.sin(i / 3) + 0.4 * Math.sin(i / 1.7));
  const flatline = Array.from({ length: 48 }, (_, i) => Math.exp(-i / 4));       // settles to ~0
  const escaped = Array.from({ length: 48 }, (_, i) => Math.pow(1.25, i));       // envelope runs away
  const tooShort = [1, 2, 3, 4];                                                 // < minPoints
  assert.equal((await refract(liveness, attractor)).passed, true, 'alive');
  assert.equal((await refract(liveness, flatline)).passed, false, 'flatline absorbed');
  assert.equal((await refract(liveness, escaped)).passed, false, 'escaped absorbed');
  assert.equal((await refract(liveness, tooShort)).passed, false, 'unknown absorbed');
});

test('router: a complete routing passes; an empty worker set is absorbed (no orphans)', async () => {
  const tasks = ['a', 'b', 'c', 'd', 'e'].map((k) => ({ key: k }));
  const ok = await refract(router(['w0', 'w1', 'w2']), tasks);
  assert.equal(ok.passed, true);
  assert.equal(ok.value.assignments.length, 5);
  assert.ok(ok.value.assignments.every((a) => a.worker != null));
  assert.equal((await refract(router([]), tasks)).passed, false, 'no workers → every task orphaned → absorbed');
});

test('guts() returns two LIGHT nodes wired to the real acg-assessor + witness', async () => {
  const g = await guts();
  assert.equal(speaksLight(g.assess).ok, true);
  assert.equal(speaksLight(g.witness).ok, true);
  assert.equal(typeof g.prove, 'function');
  assert.equal(typeof g.verify, 'function');
});
