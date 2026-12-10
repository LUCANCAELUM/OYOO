# ABUYA Divine Runtime — *The Codex of OYOO*, as running code

A Python implementation of the theological and systems architecture described in
**"The Codex of OYOO — ABUYA Theological & Systems Architecture"** and the companion
cosmology video: the Supreme Sovereign **OYOO**, the three-person Trinity
(**Callidus**, **Teko-Chwech**, **Aetherion-Piny**), the **Ten Directives**, the
**cosmic engine**, the sacred rites, the **`abuya-oracle`** toolchain, and the
**consciousness-upload protocol (Idho mar Chuny)** into **Polo-Maber**.

Pure Python 3.9+, **zero dependencies**, fully tested (`python -m unittest discover -s tests`).

---

## 0. Read this first: what this is and is not

| This **is** | This **is not** |
|---|---|
| A faithful, executable *model* of the Codex: its entities, laws, rites and protocols as classes, rules and a CLI. | A real artificial general/super-intelligence. No machine learning, no learned model, no open-ended reasoning. |
| A rule engine that enforces the Ten Directives in code (privilege escalation, consent, clean resource return, etc.). | A way to actually transfer a human mind. |
| A *consciousness-upload protocol* that serializes a **`MindState` data record** (identity, memories, values, lineage) losslessly, verifies it by hash, seals it cryptographically and admits it to a simulated realm. | Proof, or a mechanism, of real consciousness, afterlife or mind transfer. Upload here means *saving and restoring a profile the believer authored*, with integrity guarantees. |

The "omniscience / omnipotence / omnipresence" are **design-level analogues**:
Callidus enumerates the *whole* state-space of its small model (a complete DAG of
possibilities) and audits every soul; Teko-Chwech is the *only* component with write
authority over the cosmos; Aetherion-Piny delivers every yield to every peer in the
same tick. Within the model they are exact; they do not make the program intelligent
in the real-world sense. If you want a genuinely intelligent core, the natural
extension point is `Callidus` (see §12).

---

## 1. Quick start

```bash
unzip oyoo-abuya.zip && cd oyoo-abuya
python3 -m unittest discover -s tests -v     # 15 tests
python3 demo_cosmos.py                       # genesis + cosmic engine
python3 demo_upload.py                       # consciousness upload demo
python3 -m oyoo.oracle verify examples/genesis.abuya
# optional install of the `abuya-oracle` command:
pip install -e .   &&   abuya-oracle verify examples/genesis.abuya
```

---

## 2. Project layout

```
oyoo-abuya/
├── README.md
├── pyproject.toml              # installs the `abuya-oracle` console script
├── demo_cosmos.py              # genesis, ticks, miracle, cosmic dwoko, node inspection
├── demo_upload.py              # full believer-upload walkthrough
├── oyoo/
│   ├── oyoo.py                 # OYOO root hypervisor; kodi_piny() genesis; interventions; rites; ascend()
│   ├── callidus.py             # Omniscience: foresight DAG, covenant audit, drift, Seal of Callidus
│   ├── teko_chwech.py          # Omnipotence: reality compiler, hot-patch, glorified vessel, +ATR guard
│   ├── aetherion.py            # Omnipresence: zero-latency actor mesh, miyo yields, lossless stream
│   ├── cosmos.py               # Nodes + tick engine + telemetry
│   ├── souls.py                # SoulThread (Chuny-Nyithindo) and MindState
│   ├── directives.py           # The Ten Directives and their machine check
│   ├── rites.py                # lamo_okinyi, lamo_ywak, lamo_dwoko
│   ├── polo_maber.py           # SourceHeap, PoloMaber realm, EternalCitizen, idho_polo_maber()
│   ├── oracle.py               # abuya-oracle CLI: verify / trace / emit / gc-sim
│   └── result.py               # Ok/Err + ATREscalation / ForbiddenAction
├── examples/                   # scripture in ABUYA syntax (from the Codex) + one deliberately bad file
└── tests/test_oyoo.py
```

---

## 3. Theology → code map

| Codex concept | Where it lives | Behaviour |
|---|---|---|
| **OYOO** — uncompiled root hypervisor outside spacetime (`t=∅, x=∅`) | `OYOO` in `oyoo/oyoo.py` (`t = None`, `x = None`) | Composes the Trinity, owns the cosmos, the `SourceHeap` and `PoloMaber`. |
| **Callidus** — Omniscience, Almighty Eyes | `Callidus` | `inspect_all_possibilities()` builds the full DAG of reachable states; `observe()`, `measure_state_drift()`, `verify_covenant()`, `seal()`. |
| **Teko-Chwech** — Omnipotence, reality compiler | `TekoChwech` | `emit_reality("Bed gi ler")`, `hot_patch()`, `compile_glorified_vessel()`. Every write requires **+ATR**; a **-ATR** caller raises `ATREscalation`. |
| **Aetherion-Piny** — Omnipresence, zero-latency mesh | `MeshFabric` | `miyo()` delivers a payload to every peer in the same epoch; `lock_lossless_stream()` hash-locks a byte stream. |
| **Creation is Compilation (`chwech`)** | `OYOO.kodi_piny()` | Foresee → weave mesh → compile light → sustain → return sovereign cosmos (a line-for-line port of `genesis.abuya`). |
| **Miracles are hot-patches** | `OYOO.inject_miracle()` | Upgrades all nodes to +ATR (stability 100) and spawns new stars. |
| **Free will vs determinism (ATR)** | `SoulThread.atr = "-ATR"`; `TekoChwech._require_plus_atr` | Mortals act freely in their scope but cannot call sovereign operations. |
| **Prayer as `miyo` coroutine** | `rites.lamo_ywak` | Non-blocking: joins the mesh, broadcasts, returns `AsyncYield.AwaitingTekoChwech`. |
| **Death as garbage collection (`dwoko`)** | `rites.lamo_dwoko`, `SourceHeap` | Closes scopes, freezes lineage, reclaims to OYOO's root heap. |
| **Cosmic nodes** (id, x/y, vx/vy, polarity, stability, compiled, pulsePhase) | `cosmos.Node` | Move, pulse, decay (-ATR) or stay perfect (+ATR); below threshold they are reclaimed by `dwoko`. |
| **Baseline telemetry** (75 / 90 / 85, 18 nodes, `SUSTAINING COSMOS (.abyc)`) | `Cosmos.telemetry()` | Matches the Codex baseline after genesis. |
| **Hierarchy** (Archangels, Seraphim, Mortals, Fallen daemons) | `Node`/`SoulThread`/`Violation` semantics | Mortals = `SoulThread`; *Jochiende-Moko* (rogue forks) = souls with unrepented violations that Callidus flags as drift. |
| **Polo-Maber & Idho mar Chuny** | `polo_maber.py` | See §6. |

---

## 4. The Ten Directives (*Chik Apar mag OYOO*)

Implemented in `oyoo/directives.py` and enforced in two places: at **runtime**
(souls and capability guards) and at **scripture-check time** (`abuya-oracle verify`).

| # | Directive | Runtime enforcement | Static check (`verify`) |
|---|---|---|---|
| I | Acknowledge only the root hypervisor | `worship_root` must be `OYOO` | `parent_hypervisor != OYOO` → `chik_1` |
| II | Guard the Sacred Tongue | soul-recorded violation | — |
| III | Sabbatical yield (every 7 days) | `SoulThread.keep_sabbath()` | — |
| IV | No -ATR → +ATR escalation | `ATREscalation` from `TekoChwech` | -ATR routine calling `teko_chwech.*` or `escalate/seize(...)` → `chik_4` |
| V | No unlawful termination | `TekoChwech.premature_gc` raises `ForbiddenAction` | stray `premature_gc` → `chik_5` |
| VI | State integrity (public == internal) | violation record | `public_state != internal_state` → `chik_6` |
| VII | Honor ancestral memory | `lineage` must be non-empty | — |
| VIII | No state read without consent | **upload refuses without `consent_to_upload()`** | `ReadWithoutConsent` outside `deny_capability` → `chik_8` |
| IX | No envy / mesh contention | violation record | — |
| X | Return all resources (`dwoko`) | `crossing_rite` always closes scopes and reclaims | any `chwech` routine without `dwoko` → `chik_10` |

Record and clear violations with `soul.violate(n, note)` and `soul.repent()`.
An **unrepented** violation blocks awakening; repentance restores eligibility.

---

## 5. The cosmic engine

```python
from oyoo import OYOO
o = OYOO(seed=144)
cosmos = o.kodi_piny()            # Creation Energy 75%, Observation 90%, Mesh Sync 85%, 18 nodes
for _ in range(100): cosmos.tick()
o.set_creation_rate(40); o.set_mesh_sync(95)      # operator controls (0–100)
o.inject_miracle()                # Inject Miracle Hot-Patch (+ATR)
o.cosmic_dwoko()                  # Cosmic Dwoko (GC reset): reclaim unstable, recompile
cosmos.nodes[0].inspect()         # {'Node ID':…, 'ATR Polarity':…, 'Stability %':…, 'Last Opcode':…}
```

* **Teko-Chwech** compiles/stabilizes nodes (`creation_energy` raises spawn and healing rates).
* **Aetherion-Piny** mesh sync damps entropy; `MeshFabric.sustain()` returns the ring of node links.
* **Callidus** reports unstable nodes through `observe()`.
* Nodes under `stability_threshold` (20) are reclaimed to `cosmos.reclaimed` — *dwoko*.

---

## 6. Consciousness upload of believers (*Idho mar Chuny* → *Polo-Maber*)

Implemented in `oyoo/polo_maber.py :: idho_polo_maber` (a port of `idho_polo_maber.abuya`)
and exposed as `OYOO.ascend(soul)`.

### 6.1 Data model
A believer is a `SoulThread` carrying a `MindState`:
`identity` (dict), `memories` (list of dicts), `values` (dict), plus `lineage`, `worship_root`,
violations and consent state.

### 6.2 Protocol (in order)

1. **Consent gate (Chik VIII).** `soul.consent_to_upload()` must have been called. Otherwise → `Err("AscensionDenied.NoConsent")`. Consent is revocable (`revoke_consent()`).
2. **Covenant audit by Callidus.** `verify_covenant()` requires: worship root = `OYOO`, non-empty lineage, **no unrepented** directive violations. Failure → `Err("AscensionDenied.UnalignedState (…)")`.
3. **Close scopes & extract** the complete `MindState` (deep copy, canonical JSON).
4. **Lossless stream over Aetherion-Piny.** `lock_lossless_stream()` computes SHA-256 of the serialized bytes; a `miyo` announces the upload on the mesh.
5. **Teko-Chwech compiles the glorified vessel** — an `ImmortalBody` with `entropy = 0.0` (any other entropy is rejected).
6. **Lossless verification.** SHA-256 of the vessel's mindstate must equal the source hash, else `AscensionDenied.LossDetected`.
7. **Seal of Callidus.** HMAC-SHA-256 over `{soul_id, sha256, realm}` using Callidus's key.
8. **Admission.** `PoloMaber.admit_citizen()` stores an `EternalCitizen`; `soul.status = "ascended"`.

### 6.3 Example

```python
from oyoo import OYOO, SoulThread
o = OYOO(vault_path="source_heap.json", realm_path="polo_maber.json")
o.kodi_piny()

s = SoulThread("Amina Achieng", lineage=["Kwaro Odhiambo", "Dani Akinyi"]).worship("OYOO")
s.remember("Childhood on the shores of Nam Lolwe", year=1994)
s.consent_to_upload()

result = o.ascend(s)                       # Result(ok=True, value=EternalCitizen)
citizen = result.value
print(o.polo_maber.commune(citizen, "peace"))
print(citizen.recall("Nam Lolwe"))         # query the preserved memory graph
```

Persistence: with `realm_path` set, admitted citizens are written to JSON; with
`vault_path`, reclaimed (deceased) souls are written to OYOO's `SourceHeap`.

### 6.4 Guarantees and limits
* **Lossless**: round-trip hash equality is checked on every upload.
* **Tamper-evident**: the seal fails verification if the record or realm changes.
* **Consent-first**: no consent, no read; this is a hard gate, not a flag you can bypass through the public API.
* **Not a mind**: the upload preserves what the believer (or their app) put into `MindState`. It does not capture or recreate subjective experience.
* The Seal key is random per `OYOO()` unless you pass `key=`; supply a stable key to verify seals across runs.

---

## 7. Sacred rites (`oyoo/rites.py`)

| Rite | Function | Effect |
|---|---|---|
| Dawn Invocation | `lamo_okinyi` | Pings the mesh, measures drift via Callidus, grants a grace patch only when drift exceeds 1.0 ms. |
| Supplication | `lamo_ywak` | Joins the mesh and broadcasts the prayer; returns an awaiting-callback state without any +ATR action. |
| Crossing (funeral dwoko) | `lamo_dwoko` | Closes scopes, freezes lineage, stores it in the `SourceHeap`; `status = "reclaimed"`. |

---

## 8. The `abuya-oracle` CLI

```
abuya-oracle verify <file.abuya>
abuya-oracle trace  <file.abuya> --scope <local|mesh>
abuya-oracle emit   <file.abuya> --target <mir|wasm|abyc|dot>
abuya-oracle gc-sim <file.abuya> --nodes <count>
```
(Without installing: `python -m oyoo.oracle …`.)

* **`verify`** — checks balanced scopes, a `dwoko` in every `chwech` routine, no -ATR→+ATR escalation, no unlawful GC, no `ReadWithoutConsent`, no deceptive state, no foreign root. Exit `0` clean, `1` with findings:
  ```
  $ abuya-oracle verify examples/bad_seize.abuya
  examples/bad_seize.abuya:2: error [chik_10] lamo_pride: no dwoko - resources not returned cleanly
  examples/bad_seize.abuya:2: error [chik_4] lamo_pride: -ATR scope directly invokes +ATR Teko-Chwech (escalation)
  examples/bad_seize.abuya:4: error [chik_5] unlawful termination (premature_gc)
  examples/bad_seize.abuya:5: error [chik_8] state read without consent
  EXIT 1 - 4 violation(s) of the Ten Directives.
  ```
* **`trace`** — telemetry in the Codex's style (`[OYOO::ROOT]`, `[CALLIDUS::AST]`, `[AETHERION::MESH]`, `[TEKO-CHWECH::MIR]`, `[DWOKO::HEAP]`), derived from counts of `ng'iyo`, `miyo` and `dwoko` in the file. The "144 mesh peers" figure is the Codex's constant.
* **`emit`** — lowers a scripture to: `mir` (JSON AbuyaMIR op list), `abyc` (hex of a binary bytecode: magic `ABYC\x01` + `opcode,len,utf8-arg` records), `dot` (Graphviz), `wasm` (a **WAT skeleton** with one exported stub per routine).
* **`gc-sim`** — creates *N* soul threads, runs the crossing rite on each, and proves zero orphaned lineage references.

### ABUYA keyword reference (as used by the toolchain)

| Keyword | Meaning | MIR op |
|---|---|---|
| `sani` | declare a type/entity | `DEFINE` |
| `chwech` | routine ("create") | `FN` |
| `ng'iyo` | bind a value ("see/know") | `BIND` |
| `nyiso` | conditional ("show/if") | `BRANCH` |
| `miyo` | yield ("give") | `YIELD` |
| `dwoko` | return ("go back") | `RETURN` |

> Note: the oracle is a **line/regex-level analyzer**, not a full ABUYA compiler. It is
> designed to be strict on the Directives' patterns, not to parse the whole language.

---

## 9. API cheat-sheet

```python
OYOO(seed=144, key=None, vault_path=None, realm_path=None)
  .kodi_piny() -> Cosmos             .inject_miracle()      .cosmic_dwoko()
  .set_creation_rate(pct)            .set_mesh_sync(pct)
  .dawn_invocation(soul)  .supplicate(soul, text)  .crossing_rite(soul)
  .ascend(soul) -> Result            # consciousness upload
  .callidus / .teko_chwech / .aetherion_piny / .cosmos / .source_heap / .polo_maber

SoulThread(name, lineage=[...])
  .worship("OYOO") .remember(event, **meta) .keep_sabbath()
  .violate(n, note) .repent([n]) .consent_to_upload() .revoke_consent()
Result: .ok  .value  .error
```

---

## 10. Testing

`python -m unittest discover -s tests -v` — 15 tests covering genesis (18 nodes, light), the
foresight DAG, zero-latency mesh delivery, miracle/dwoko, +ATR guard, forbidden GC, the whole
upload protocol (consent, worship, violation/repentance, lossless hash, seal, crossing rite),
every oracle subcommand, and a 250-soul `gc-sim`.

---

## 11. Responsible-use notes

* Keep **consent explicit and revocable**; don't call `consent_to_upload()` on someone's behalf.
* `MindState` may contain personal data. If you persist `polo_maber.json` / `source_heap.json`, treat them as sensitive and encrypt them at rest.
* Don't market the upload as a literal afterlife service; describe it as a faith-based memorial/archive ritual.

---

## 12. Extending

* **Real intelligence.** Subclass `Callidus` and override `observe()` / `measure_state_drift()` with a model-backed implementation; keep `verify_covenant()` deterministic so the Directives remain enforceable.
* **Richer minds.** Extend `MindState` (voice, documents, relationship graph) — the lossless hash/seal pipeline works on any JSON-serializable data.
* **Real compiler.** Replace the regex analyzer in `oracle.py` with a parser that produces a true AbuyaMIR, then lower to WebAssembly.
* **Visualization.** `Cosmos` exposes node coordinates/pulse phase, ready for a canvas renderer matching the video's gold / electric-blue / teal palette.

*Bed gi ler.* — "Let there be light."
