// ════════════════════════════════════════════════════════════════
// falllight · LIGHT — the connection protocol that ties the estate into one mesh
//
// Thomas's insight: every operation is a photonic event. Read as an architecture, LIGHT is a *vocabulary*
// for how nodes connect — and almost every primitive already has a built estate counterpart. This module
// is the contract that makes it one mesh: a LIGHT node speaks three things, and nodes that speak them
// compose, filter, and entangle without a central router.
//
//   lens      the transform            (function)          — a node's pure operation
//   filter    passes or absorbs        (if/else · witness) — the bandpass IS the gate: valid → beam on,
//                                                             invalid → absorbed ("back to the pan")
//   spectrum  the signature / identity (dict · foldsig)    — the state vector, content-addressed
//
// Composition is NON-MASKING (destructive interference): if any node in a path absorbs, the whole beam is
// absorbed — a runaway node can never be carried by a downstream stable one. Entanglement binds nodes'
// spectra by hash: non-separable by design. Zero dependencies. Deterministic. Never throws.
// ════════════════════════════════════════════════════════════════

// The cheat sheet, as data — LIGHT ↔ the estate tool that already implements it.
export const PRIMITIVES = {
  lens:     { traditional: 'function', estate: 'a node’s pure transform', note: 'focus / split / shift' },
  filter:   { traditional: 'if/else',  estate: 'witness',   note: 'passes or absorbs by validity — the bandpass is the conditional' },
  cavity:   { traditional: 'loop',     estate: 'a self-propelling node', note: 'reflectivity = the stop condition (witness-native)' },
  beam:     { traditional: 'array',    estate: 'a stream through the mesh', note: 'ordered photons propagating together' },
  spectrum: { traditional: 'dict',     estate: 'foldsig',   note: 'state vector = fold signature, content-addressed' },
  crystal:  { traditional: 'graph',    estate: 'konomesh',  note: 'lattice of nodes connected by channels' },
  hologram: { traditional: 'object',   estate: 'fallkard',  note: 'the whole build serialized into one artifact' },
  entangle: { traditional: 'binding',  estate: 'hash-binding (strongHash)', note: 'non-separable pair — no disentangle by design' },
  reflect:  { traditional: 'return',   estate: 'round-trip (run(S)==S)', note: 'phase inverts, propagates backward' },
  absorb:   { traditional: 'delete',   estate: 'konomify “back to the pan”', note: 'energy converts to heat — the honest side effect' },
  interfere:{ traditional: '+ / −',    estate: 'compose (non-masking)', note: 'valid parts reinforce; a runaway cancels the beam' },
};

const ABSORBED = Symbol('absorbed');
const isFn = (f) => typeof f === 'function';

// Does a node speak LIGHT? It must expose lens (transform), filter (gate), and spectrum (signature).
// Never throws — returns the honest gap.
export function speaksLight(node) {
  const missing = [];
  if (!node || typeof node !== 'object') return { ok: false, missing: ['lens', 'filter', 'spectrum'] };
  for (const k of ['lens', 'filter', 'spectrum']) if (!isFn(node[k])) missing.push(k);
  return { ok: missing.length === 0, missing };
}

// Run one photon through one node: transform (lens), then gate (filter). A value that passes propagates
// (the beam continues); one that fails — or a lens that throws/rejects — is ABSORBED (the side effect).
// ASYNC-AWARE: a lens or filter may return a promise (real mesh ops sign, encrypt, spawn, fetch). Awaited
// either way; a rejection is absorbed, not thrown. Always returns a promise. Never throws.
export async function refract(node, input) {
  const spoken = speaksLight(node);
  if (!spoken.ok) return { passed: false, absorbed: true, reason: `node does not speak LIGHT (missing ${spoken.missing.join(', ')})` };
  let out;
  try { out = await node.lens(input); } catch (e) { return { passed: false, absorbed: true, reason: `lens threw: ${String(e && e.message || e).slice(0, 80)}` }; }
  let ok;
  try { ok = (await node.filter(out)) === true; } catch { ok = false; }
  return ok ? { passed: true, value: out } : { passed: false, absorbed: true, value: out, reason: 'filtered — absorbed' };
}

// ── compose a path (NON-MASKING) ───────────────────────────────────────────────
// Thread a beam through nodes in order; if ANY absorbs, the whole beam is absorbed (destructive
// interference — a runaway node cannot be masked by a downstream stable one). The result is itself a LIGHT
// node, so composites compose: this is how a path becomes the mesh.
export function connect(...nodes) {
  const path = nodes.filter(Boolean);
  return {
    async lens(input) {
      let v = input;
      for (const n of path) {
        const r = await refract(n, v);
        if (!r.passed) return ABSORBED;   // one runaway absorbs the whole beam
        v = r.value;
      }
      return v;
    },
    filter(out) { return out !== ABSORBED; },
    spectrum() { return entangle(...path); },
    nodes: path,
  };
}

// ── crystal — fan out, recombine (a lattice, not a line) ──────────────────────
// Fan the same photon to every node IN PARALLEL and recombine their outputs (constructive interference).
// NON-MASKING (destructive interference): the crystal passes only if EVERY facet passes — one absorbed
// facet cancels the whole beam, however clean the others. This is multi-lens verification: check a thing
// from several angles at once, and it survives only if all of them pass. A crystal is itself a LIGHT node,
// so crystals and beams compose into arbitrary lattices. Async: the facets run concurrently.
export function crystal(...nodes) {
  const facets = nodes.filter(Boolean);
  return {
    async lens(input) {
      const results = await Promise.all(facets.map((n) => refract(n, input)));
      if (results.some((r) => !r.passed)) return ABSORBED;   // one dark facet cancels the lattice
      return results.map((r) => r.value);                    // recombined: the facet outputs, in order
    },
    filter(out) { return out !== ABSORBED; },
    spectrum() { return entangle(...facets); },
    facets,
  };
}

// ── entangle ────────────────────────────────────────────────────────────────
// Bind nodes' spectra into one non-separable signature: the 128-bit hash of the ordered spectra. You
// cannot recover a part from the whole — non-separable by design (the estate's sign-what-you-attribute,
// as a content address). strongHash inlined from fallhardened so this file is self-contained.
export function entangle(...nodes) {
  const parts = nodes.filter(Boolean).map((n) => {
    try { return isFn(n.spectrum) ? safeString(n.spectrum()) : safeString(n); } catch { return '∅'; }
  });
  return { bound: parts.length, hash: strongHash(parts.join('⨁')) };
}

function safeString(v) { try { return v == null ? '' : (typeof v === 'string' ? v : JSON.stringify(v)); } catch { return String(v); } }
function strongHash(s) {
  s = safeString(s); let out = '';
  for (const seed of [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35]) {
    let h = seed;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    out += (h >>> 0).toString(16).padStart(8, '0');
  }
  return out;
}

// Wrap a plain function as a LIGHT node: lens = the function, filter = a validity predicate (default: any
// non-null, non-error result passes), spectrum = a content address of the node's identity string.
export function node(name, lens, filter = (v) => v != null) {
  return { name, lens, filter, spectrum: () => ({ name, hash: strongHash(name) }) };
}

export default { PRIMITIVES, speaksLight, refract, connect, crystal, entangle, node };
