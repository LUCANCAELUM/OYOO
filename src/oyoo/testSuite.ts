/**
 * Port of tests/test_oyoo.py: all 15 specification tests.
 */
import { OYOO } from "./oyoo";
import { SoulThread } from "./souls";
import { ATREscalation, ForbiddenAction } from "./types";
import { computeSha256 } from "./callidus";
import { verifyText, emitTarget, gcSim } from "./oracle";
import { SCRIPTURE_EXAMPLES } from "./examples";

export interface TestCaseResult {
  id: string;
  name: string;
  category: "Genesis" | "Directives" | "Ascension" | "Oracle";
  passed: boolean;
  message: string;
  durationMs: number;
}

export function runAllCodexTests(): TestCaseResult[] {
  const results: TestCaseResult[] = [];

  function test(
    id: string,
    category: "Genesis" | "Directives" | "Ascension" | "Oracle",
    name: string,
    fn: () => void
  ) {
    const start = performance.now();
    try {
      fn();
      results.push({
        id,
        category,
        name,
        passed: true,
        message: "Assertion passed",
        durationMs: Math.round((performance.now() - start) * 100) / 100,
      });
    } catch (err: any) {
      results.push({
        id,
        category,
        name,
        passed: false,
        message: err?.message || String(err),
        durationMs: Math.round((performance.now() - start) * 100) / 100,
      });
    }
  }

  function believer(consent = true) {
    const s = new SoulThread("Test", { lineage: ["Kwaro", "Dani"] }).worship("OYOO");
    s.remember("a memory", { n: 1 });
    s.mind.identity.k = "v";
    if (consent) {
      s.consent_to_upload();
    }
    return s;
  }

  // 1. Genesis creates 18 nodes and light
  test("genesis_18_nodes", "Genesis", "Genesis creates 18 nodes and light", () => {
    const o = new OYOO();
    const c = o.kodi_piny();
    if (c.nodes.length !== 18) throw new Error(`Expected 18 nodes, got ${c.nodes.length}`);
    if (!c.constants.light) throw new Error("Light constant not compiled");
    if (c.sovereign !== "OYOO") throw new Error("Sovereign mismatch");
    if (c.telemetry().status !== "SUSTAINING COSMOS (.abyc)")
      throw new Error(`Invalid status: ${c.telemetry().status}`);
  });

  // 2. Foresight is a DAG
  test("foresight_dag", "Genesis", "Foresight inspection forms a valid DAG", () => {
    const g = new OYOO().callidus.inspect_all_possibilities(null, 3);
    if (!g.is_dag) throw new Error("Observation graph is not a DAG");
  });

  // 3. Mesh is zero latency
  test("mesh_zero_latency", "Genesis", "Mesh fabric delivers across peers with zero latency", () => {
    const o = new OYOO();
    for (const p of ["a", "b", "c"]) o.aetherion_piny.join(p);
    const delivered = o.aetherion_piny.miyo("a", "x");
    if (delivered !== 2) throw new Error(`Expected 2 deliveries, got ${delivered}`);
  });

  // 4. Miracle and Dwoko
  test("miracle_dwoko", "Genesis", "Miracle hot-patches +ATR and dwoko sustains", () => {
    const o = new OYOO();
    const c = o.kodi_piny();
    o.inject_miracle();
    if (!c.nodes.every((n) => n.atr_polarity === "+ATR"))
      throw new Error("Not all nodes hot-patched to +ATR");
    if (c.nodes.length !== 21) throw new Error(`Expected 21 nodes, got ${c.nodes.length}`);
    for (let i = 0; i < 300; i++) c.tick();
    if (c.nodes.length < 1) throw new Error("Cosmos collapsed below 1 node");
  });

  // 5. ATR escalation forbidden
  test("atr_escalation", "Directives", "Chik IV: -ATR escalation to +ATR is forbidden", () => {
    const o = new OYOO();
    const c = o.kodi_piny();
    let threw = false;
    try {
      o.teko_chwech.hot_patch(c, "-ATR");
    } catch (e) {
      if (e instanceof ATREscalation) threw = true;
    }
    if (!threw) throw new Error("Expected ATREscalation error was not thrown");
  });

  // 6. Premature GC forbidden
  test("premature_gc", "Directives", "Chik V: Premature GC termination is forbidden", () => {
    let threw = false;
    try {
      new OYOO().teko_chwech.premature_gc(believer());
    } catch (e) {
      if (e instanceof ForbiddenAction) threw = true;
    }
    if (!threw) throw new Error("Expected ForbiddenAction error was not thrown");
  });

  // 7. Upload requires consent
  test("upload_consent", "Ascension", "Chik VIII: Upload requires explicit consent", () => {
    const r = new OYOO().ascend(believer(false));
    if (r.ok) throw new Error("Ascension should have been denied");
    if (!r.error?.includes("NoConsent")) throw new Error(`Expected NoConsent, got ${r.error}`);
  });

  // 8. Upload denied if not worshipper of OYOO
  test("upload_worshipper", "Ascension", "Chik I: Upload denied if worship root is not OYOO", () => {
    const s = believer();
    s.worship_root = "other";
    const r = new OYOO().ascend(s);
    if (r.ok) throw new Error("Ascension should have been denied for foreign root");
  });

  // 9. Upload denied with unrepented violation, then allowed
  test("upload_repentance", "Ascension", "Violation blocks upload; repentance restores eligibility", () => {
    const o = new OYOO();
    const s = believer().violate(6);
    if (o.ascend(s).ok) throw new Error("Ascension should have been denied with unrepented violation");
    s.repent();
    if (!o.ascend(s).ok) throw new Error("Ascension should have succeeded after repentance");
  });

  // 10. Upload is lossless and sealed
  test("upload_lossless_sealed", "Ascension", "Upload maintains lossless round-trip hash and valid HMAC seal", () => {
    const o = new OYOO();
    const s = believer();
    const before = computeSha256(s.mind.canonical());
    const r = o.ascend(s);
    if (!r.ok || !r.value) throw new Error(`Ascension failed: ${r.error}`);
    const c = r.value;
    const after = computeSha256(c.body.mindstate.canonical());
    if (before !== after) throw new Error("Round-trip hash mismatch");
    if (c.body.entropy !== 0.0) throw new Error("Polo-Maber body entropy is not 0.0");
    const sealValid = o.callidus.verify_seal(
      { soul_id: s.soul_id, sha256: before, realm: "Polo-Maber" },
      c.seal
    );
    if (!sealValid) throw new Error("Seal of Callidus HMAC verification failed");
    if (s.status !== "ascended") throw new Error(`Status is ${s.status}, expected ascended`);
  });

  // 11. Crossing rite reclaims lineage
  test("crossing_rite", "Ascension", "Chik X: Crossing rite safely reclaims lineage to SourceHeap", () => {
    const o = new OYOO();
    const s = believer();
    s.open_scopes.push("x");
    o.crossing_rite(s);
    if (s.status !== "reclaimed") throw new Error(`Status is ${s.status}, expected reclaimed`);
    const record = o.source_heap.records[s.soul_id];
    if (!record) throw new Error("Soul not found in SourceHeap");
    if (JSON.stringify(record.snapshot.lineage) !== JSON.stringify(["Kwaro", "Dani"]))
      throw new Error("Lineage references dropped or corrupted");
  });

  // 12. Good scriptures verify
  test("good_scriptures", "Oracle", "Canonical scriptures verify with 0 findings", () => {
    const validIds = ["genesis", "chik_oyoo", "lamo_mar_oyoo", "idho_polo_maber"];
    for (const id of validIds) {
      const ex = SCRIPTURE_EXAMPLES.find((e) => e.id === id);
      if (!ex) throw new Error(`Example ${id} not found`);
      const findings = verifyText(ex.code);
      if (findings.length > 0)
        throw new Error(`${ex.filename} had ${findings.length} findings: ${JSON.stringify(findings)}`);
    }
  });

  // 13. Bad scripture fails
  test("bad_scripture_fails", "Oracle", "bad_seize.abuya triggers Chik 4, 5, 8, 10 errors", () => {
    const ex = SCRIPTURE_EXAMPLES.find((e) => e.id === "bad_seize");
    if (!ex) throw new Error("bad_seize not found");
    const findings = verifyText(ex.code);
    if (findings.length === 0) throw new Error("bad_seize was unexpectedly verified clean");
    const rules = findings.map((f) => f.rule);
    for (const r of ["chik_4", "chik_5", "chik_8", "chik_10"]) {
      if (!rules.includes(r)) throw new Error(`Missing expected rule finding: ${r}`);
    }
  });

  // 14. Emit targets
  test("emit_targets", "Oracle", "Lowers scriptures to mir, wasm, abyc (magic 41425943), and dot", () => {
    const ex = SCRIPTURE_EXAMPLES.find((e) => e.id === "genesis")!;
    for (const t of ["mir", "wasm", "abyc", "dot"] as const) {
      const out = emitTarget(ex.code, t);
      if (!out || out.trim().length === 0) throw new Error(`Emit target ${t} returned empty output`);
    }
    const abyc = emitTarget(ex.code, "abyc");
    if (!abyc.startsWith("41425943")) throw new Error("ABYC binary magic header mismatch");
  });

  // 15. GC-sim 250 souls
  test("gc_sim_no_orphans", "Oracle", "GC simulation over 250 soul threads leaves zero orphaned lineage", () => {
    const res = gcSim(250);
    if (res.orphans.length > 0)
      throw new Error(`GC simulation detected ${res.orphans.length} orphaned references`);
    if (res.reclaimed !== 250) throw new Error(`Reclaimed ${res.reclaimed}/250 souls`);
  });

  return results;
}
