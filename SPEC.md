# falllight — specification

LIGHT is the mesh connection protocol: the single contract every estate node speaks so nodes compose,
filter, and entangle with no central router. Deterministic, never-throw.

## The node contract
A **LIGHT node** is any object exposing three functions:
- **`lens(input) → output`** — the pure transform (the node's operation).
- **`filter(value) → boolean`** — the gate: `true` passes (the beam continues), `false` absorbs it. This is
  where a node plugs its `witness` / `foldsig` validity check.
- **`spectrum() → signature`** — the node's content-addressed identity/state (a foldsig).

`speaksLight(node) → { ok, missing[] }` verifies the contract without throwing.

## Operations
- **`refract(node, input)`** — transform then gate. Returns `{ passed:true, value }` if the value passes the
  filter, else `{ passed:false, absorbed:true, reason }`. A lens that throws, or a node that doesn't speak
  LIGHT, is absorbed — never propagated, never thrown.
- **`connect(...nodes) → composite`** — thread a beam through the nodes in order. **NON-MASKING:** if any
  node absorbs, the whole beam is absorbed (destructive interference) — a runaway node can never be masked
  by a downstream stable one. The composite is **itself a LIGHT node**, so paths compose into the mesh.
- **`entangle(...nodes) → { bound, hash }`** — bind the nodes' spectra into one 128-bit content address.
  Non-separable by design: you cannot recover a part from the whole (sign-what-you-attribute, as a hash).
- **`node(name, lens, filter?)`** — wrap a plain function as a LIGHT node (default filter: any non-null result).

## Invariants
1. **Never throws.** Every function tolerates malformed input and returns a safe result; a throwing lens is
   absorbed, not propagated.
2. **Non-masking composition.** A composite passes only if every stage passes; one runaway absorbs the beam.
3. **Deterministic.** Same nodes + same input ⇒ same result and same entangle hash, every run.
4. **Composites are nodes.** `speaksLight(connect(...))` is `ok` — the mesh is self-similar.

## Verification
`npm test` — 6 tests, including the keystone (a runaway node mid-path absorbs the whole beam) and
composite-is-a-node (paths compose into the mesh).
