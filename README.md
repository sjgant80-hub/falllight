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

entangle(a, b)          // → { bound:2, hash } — content-addressed, non-separable by design
```

- **`lens`** — the transform (a pure function).
- **`filter`** — the gate: passes (beam on) or absorbs (back to the pan). This is where a node plugs in
  `witness` / `foldsig` validation.
- **`spectrum`** — the node's signature (a foldsig), content-addressed.

**Composition is non-masking** (destructive interference): a runaway node can never be carried by a
downstream stable one — the same law `witness`/`konomify`/`foldsig` enforce, now the rule of the mesh.

## Verify
`npm test` — 6 tests, incl. the keystone: a runaway node mid-path absorbs the whole beam.

Zero dependencies. Deterministic. Never throws. MIT.
