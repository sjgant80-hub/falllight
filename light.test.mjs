import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRIMITIVES, speaksLight, refract, connect, crystal, entangle, node } from './light.mjs';

test('PRIMITIVES map LIGHT to the estate tools that already implement it', () => {
  assert.equal(PRIMITIVES.filter.estate, 'witness');
  assert.equal(PRIMITIVES.spectrum.estate, 'foldsig');
  assert.equal(PRIMITIVES.hologram.estate, 'fallkard');
  assert.equal(PRIMITIVES.crystal.estate, 'konomesh');
  assert.match(PRIMITIVES.absorb.estate, /back to the pan/);
});

test('speaksLight: a node needs lens, filter, spectrum — reports the gap, never throws', () => {
  assert.equal(speaksLight(node('x', (v) => v)).ok, true);
  assert.deepEqual(speaksLight({ lens: () => 0, filter: () => true }).missing, ['spectrum']);
  assert.equal(speaksLight(null).ok, false);
  assert.doesNotThrow(() => speaksLight(42));
});

test('refract: a passing photon propagates; a filtered one is absorbed; a throwing lens is absorbed', async () => {
  const dbl = node('double', (x) => x * 2, (v) => typeof v === 'number');
  assert.deepEqual(await refract(dbl, 5), { passed: true, value: 10 });
  const wall = node('wall', (x) => x, () => false);
  assert.equal((await refract(wall, 5)).passed, false);
  assert.equal((await refract(wall, 5)).absorbed, true);
  const boom = node('boom', () => { throw new Error('nope'); });
  assert.equal((await refract(boom, 5)).absorbed, true);
  assert.equal((await refract({ not: 'a node' }, 5)).absorbed, true);
});

test('refract is async-aware — async lens + async filter work, an async rejection is absorbed', async () => {
  const slow = node('slow-double', async (x) => { await Promise.resolve(); return x * 2; }, async (v) => typeof v === 'number');
  assert.deepEqual(await refract(slow, 5), { passed: true, value: 10 });
  const rejects = node('rejects', async () => { throw new Error('async-boom'); });
  assert.equal((await refract(rejects, 1)).absorbed, true);   // rejection absorbed, never thrown
});

test('connect NON-MASKING: a runaway node mid-path absorbs the whole beam, even if downstream would pass', async () => {
  const a = node('double', (x) => x * 2, (v) => typeof v === 'number');
  const runaway = node('reject', (x) => x, () => false);          // always absorbs
  const down = node('add1', (x) => x + 1, (v) => typeof v === 'number'); // would pass
  // clean path propagates:
  assert.deepEqual(await refract(connect(a, down), 5), { passed: true, value: 11 });
  // insert the runaway between them → the whole beam is absorbed (down cannot mask it):
  const r = await refract(connect(a, runaway, down), 5);
  assert.equal(r.passed, false);
  assert.equal(r.absorbed, true);
});

test('refract carries the lens error through every throw shape (Error, object, string)', async () => {
  assert.match((await refract(node('e', () => { throw new Error('boom-e'); }), 1)).reason, /boom-e/);
  assert.match((await refract(node('o', () => { throw { message: 'custommsg' }; }), 1)).reason, /custommsg/); // not [object Object]
  assert.match((await refract(node('s', () => { throw 'rawstr'; }), 1)).reason, /rawstr/);                    // not undefined
});

test('a composite is itself a LIGHT node — paths compose into the mesh', async () => {
  const a = node('a', (x) => x + 1, (v) => typeof v === 'number');
  const b = node('b', (x) => x * 2, (v) => typeof v === 'number');
  const path = connect(a, b);
  assert.equal(speaksLight(path).ok, true, 'the composite speaks LIGHT');
  const bigger = connect(path, node('c', (x) => x - 3, (v) => typeof v === 'number'));
  assert.deepEqual(await refract(bigger, 4), { passed: true, value: (4 + 1) * 2 - 3 });
});

test('crystal fans out in parallel and recombines the facet outputs — constructive interference', async () => {
  const a = node('a', (x) => x + 1, (v) => typeof v === 'number');
  const b = node('b', (x) => x * 2, (v) => typeof v === 'number');
  const c = node('c', (x) => x - 3, (v) => typeof v === 'number');
  const r = await refract(crystal(a, b, c), 10);
  assert.equal(r.passed, true);
  assert.deepEqual(r.value, [11, 20, 7]);   // same photon fanned to every facet; outputs recombined in order
});

test('crystal is NON-MASKING (destructive): one dark facet cancels the lattice, even when the MAJORITY pass', async () => {
  const pass1 = node('p1', (x) => x, (v) => typeof v === 'number');
  const pass2 = node('p2', (x) => x, (v) => typeof v === 'number');
  const dark = node('dark', (x) => x, () => false);      // always absorbs
  const r = await refract(crystal(pass1, dark, pass2), 5); // 2 of 3 facets pass...
  assert.equal(r.passed, false, 'a majority-passes crystal is still absorbed — one dark facet cancels the whole');
  assert.equal(r.absorbed, true);
});

test('a crystal is itself a LIGHT node — crystals and beams compose into lattices', async () => {
  const a = node('a', (x) => x + 1, (v) => typeof v === 'number');
  const b = node('b', (x) => x * 2, (v) => typeof v === 'number');
  const cr = crystal(a, b);
  assert.equal(speaksLight(cr).ok, true, 'the crystal speaks LIGHT');
  const merge = node('sum', (arr) => arr.reduce((s, v) => s + v, 0), (v) => typeof v === 'number');
  const lattice = connect(cr, merge);                     // fan out through the crystal, then recombine
  assert.deepEqual(await refract(lattice, 4), { passed: true, value: (4 + 1) + (4 * 2) }); // 5 + 8 = 13
});

test('crystal facets run concurrently and async facets recombine in order', async () => {
  const slow = node('slow', async (x) => { await Promise.resolve(); return x * 10; }, (v) => typeof v === 'number');
  const fast = node('fast', (x) => x + 1, (v) => typeof v === 'number');
  assert.deepEqual((await refract(crystal(slow, fast), 2)).value, [20, 3]);
});

test('entangle: content-addressed binding — same nodes same hash, non-separable', () => {
  const a = node('alpha', (x) => x), b = node('beta', (x) => x);
  assert.equal(entangle(a, b).hash, entangle(a, b).hash);
  assert.notEqual(entangle(a, b).hash, entangle(b, a).hash, 'order is part of the bound state');
  assert.equal(entangle(a, b).bound, 2);
  assert.match(entangle(a, b).hash, /^[0-9a-f]{32}$/);
  assert.equal(entangle(node('alpha', (x) => x), node('beta', (x) => x)).hash, '733ae4c7af9a44361d7e091d2b7edc4d'); // golden — pins the hash algorithm
  assert.doesNotThrow(() => entangle(null, 5, {}));
});
