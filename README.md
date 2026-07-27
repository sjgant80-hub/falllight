# falllight · LIGHT

**Live:** [sjgant80-hub.github.io/falllight](https://sjgant80-hub.github.io/falllight/)

**The connection protocol that ties the estate into one mesh.** From Thomas's insight — *every operation is
a photonic event* — read as an architecture: LIGHT is a **vocabulary** for how nodes connect, and almost
every primitive already has a built estate counterpart. This is the contract that makes them one mesh.

## LIGHT is the name for what the estate already is

| LIGHT | traditional | …already your |
| --- | --- | --- |
| **filter** — passes or absorbs by validity | `if/else` | **witness** — the bandpass *is* the gate |
| **spectrum** — state vector / fold number | `dict` | **foldsig** — the signature *is* the spectrum |
| **hologram** — object serialized in one op | `object` | **fallkard** — a build carded into one artifact |
| **crystal** — lattice via waveguides | `graph` | **konomesh** — the mesh topology |
| **entangle** — non-separable, no disentangle | binding | **hash-binding** (`strongHash`) — content-addressed |
| **absorb** — energy → heat, the side effect | `delete` | **konomify** "back to the pan" |
| **reflect** — phase inverts, round-trips | `return` | **foldsig** round-trip (`run(S)==S`) |
| **lens** — transforms | `function` | a node's pure transform |
| **cavity** — bounces, reflectivity = stop | `loop` | a self-propelling node (witness = stop condition) |
| **interfere** — reinforce / cancel | `+ / −` | **non-masking compose** |

So LIGHT doesn't add tools — it's the connective grammar for the words already written. The missing piece
was never more builds; it was **one contract every node speaks.**

## The contract

A LIGHT node exposes three things:

```js
import { node, refract, connect, entangle, speaksLight } from 'falllight';

const n = node('double', x => x * 2, v => typeof v === 'number');   // lens · filter · spectrum
speaksLight(n)          // → { ok:true, missing:[] }
refract(n, 5)           // → { passed:true, value:10 }   (a filtered value is absorbed instead)

// compose a path — NON-MASKING: one runaway node absorbs the whole beam, however clean the rest
const path = connect(a, b, c);   // itself a LIGHT node → paths compose into the mesh
refract(path, input)             // beam propagates, or is absorbed at the first runaway

// fan out — check one thing from many angles AT ONCE; NON-MASKING: certifies only if EVERY facet agrees
const lens = crystal(a, b, c);   // parallel; also a LIGHT node → crystals + beams = arbitrary lattices
refract(lens, input)             // → all facet outputs recombined, or absorbed if any one is dark

entangle(a, b)          // → { bound:2, hash } — content-addressed, non-separable by design
```

- **`lens`** — the transform (a pure function).
- **`filter`** — the gate: passes (beam on) or absorbs (back to the pan). This is where a node plugs in
  `witness` / `foldsig` validation.
- **`spectrum`** — the node's signature (a foldsig), content-addressed.

Two ways to combine nodes, both non-masking and both themselves LIGHT nodes, so they nest into any topology:

- **`connect(...)`** — a **beam** (series): thread a photon through nodes in order.
- **`crystal(...)`** — a **lattice** (parallel): fan the same photon to every facet at once and recombine.

**Composition is non-masking** (destructive interference): a runaway node can never be carried by a
downstream stable one — the same law `witness`/`konomify`/`foldsig` enforce, now the rule of the mesh. In a
crystal this means a build that passes the *majority* of its lenses is still absorbed if any one is dark: a
majority is not a pass.

**Async-aware.** A lens or filter may return a promise — real mesh operations sign, encrypt, spawn, fetch.
`refract` awaits either way and absorbs a rejection instead of throwing, so async and sync nodes compose in
the same beam.

## The node palette (`examples/nodes.mjs`)

`light.mjs` is the protocol; **`nodes.mjs` is the library** — one thin, honest LIGHT adapter per estate
tool, so a new beam is `connect(...)` / `crystal(...)` of named imports instead of a hand-written adapter
each time. Every node carries a **real** filter (a valid signature, a live attractor, a complete routing, an
admitted repo), never a vacuous `v != null`:

| import | tool | the gate it is |
| --- | --- | --- |
| `foldShape` `foldRoundtrip` `foldStability` `foldValidate` | **foldsig** | shape · determinism · liveness (κ, `forge > 0`) · the whole gate |
| `address` | **foldsig** | content-addresses to a 32-hex true name |
| `seal` | **fallhardened** | a receipt carrying confidence κ |
| `signer(id)` | **fallineage** | Ed25519 provenance — absorbs a forged record |
| `encryptor(key)` | **konomium-vault** | AES-GCM at rest — absorbs a non-encrypting output |
| `liveness` | **attractor** | passes a live regime, absorbs a flatline / runaway |
| `router(lanes)` | **fallherd** | passes a complete routing, absorbs an orphaned one |
| `guts()` | **konomify** | the two gut nodes (structure + baseline-aware behaviour) |

Verified in `nodes.test.mjs` (10 tests): every node speaks LIGHT and every filter *bites* — passes the valid
case, absorbs each real failure mode.

## Beams & lattices (`examples/`)

Real paths across live estate tools, now composed **from the palette** (require the sibling repos):

- **`first-beam.mjs`** — the minimal path, three nodes: `foldValidate → address → seal`. A valid recipe comes
  out sealed + content-addressed; a runaway is absorbed at the first node.
- **`certify-beam.mjs`** — five nodes: `foldValidate → address → seal → signer → encryptor`. A valid build
  comes out **validated, named, provenance-signed (Ed25519) and encrypted (AES-GCM)** — one certificate,
  which then decrypts back. The runaway is absorbed at node 1, never signed, never encrypted.
- **`crystal-beam.mjs`** — the beam **branches** into a lattice: `crystal(foldShape ∥ foldRoundtrip ∥
  foldStability) → certify`. Certifies only when all three agree; a runaway that is well-formed *and* round-
  trips (2 of 3 pass) is still absorbed — one dark lens cancels the lattice. A majority is not a pass.
- **`rail-beam.mjs`** — the estate metabolises **itself**. This beam carries a *repo path off disk*:
  `assess → witness → certify` (konomify's guts as nodes). A real repo flows to a mesh graft; a manufactured
  *test-theatre* repo is absorbed at the witness gut. The digestive tract *is* a beam.
- **`mesh-beam.mjs`** — the whole palette in one place: a certify lattice with real crypto, the **liveness**
  gate (attractor sorting live / flatline / escaped), and the **router** (fallherd spreading builds across
  mesh lanes). Every node a named import — the estate composes.
- **`estate-rail.mjs`** — the finale. **fallherd routes** a gold sample of real estate repos across mesh
  lanes, and each lane runs the rail (baseline-aware). The crown jewels flow the rail; a hollow repo is sent
  back to the pan. *(This sweep caught real test-theatre in `fallhardened` — an unpinned `strongHash` — which
  is now fixed. The gate earns its place by finding things.)*

## Verify
`npm test` — 12 tests, incl. two keystones: a runaway node mid-*path* absorbs the whole beam (`connect`),
and a dark facet in a *lattice* cancels it even when the majority pass (`crystal`). Palette:
`node --test examples/nodes.test.mjs` (10 tests).

Zero dependencies. Deterministic. Never throws. MIT.
