# CLAUDE.md — falllight (LIGHT)

## What this is
The mesh connection protocol. From Thomas's "every operation is a photonic event," read as architecture:
LIGHT is the one contract every estate node speaks (`lens` · `filter` · `spectrum`) so nodes compose,
filter, and entangle without a central router. It doesn't add tools — it names the connective grammar the
estate's built tools already form (filter=witness, spectrum=foldsig, hologram=fallkard, crystal=konomesh,
absorb=konomify-reject, entangle=hash-binding, reflect=round-trip).

## Invariants (do not regress)
- **Never throws.** A throwing lens, a non-LIGHT node, junk input — all ABSORBED, never propagated, never
  thrown. This is the whole safety story of the mesh.
- **Non-masking composition.** `connect` passes only if EVERY stage passes; one runaway absorbs the beam. A
  downstream stable node can never mask an upstream runaway. Never weaken this to "the last stage passes".
- **Composites are LIGHT nodes.** `connect(...)` returns something `speaksLight` accepts — the mesh must stay
  self-similar so paths compose into paths.
- **Deterministic.** Same nodes+input ⇒ same result and same entangle hash.
- **Content-addressed entanglement.** `entangle` hashes the ordered spectra; non-separable by design.

## How the estate connects through it
A repo joins the mesh by exposing a LIGHT node: `lens` = its main transform, `filter` = a witness/foldsig
validity check, `spectrum` = its foldsig. Then `connect` composes it with others; `konomify` still gates
what's allowed to become a node. LIGHT is the wiring; witness/konomify remain the gate.

## Verify
`npm test` — 6 tests (contract, refract, non-masking beam, composite-is-a-node, entangle). Gate before
publishing: `npx github:sjgant80-hub/witness mutate light.mjs`.
