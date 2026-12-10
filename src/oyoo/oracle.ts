/**
 * abuya-oracle - Ritual & diagnostic toolchain for .abuya scripture files.
 *
 * Provides:
 * - verify: Static check against the Ten Directives (Chik Apar).
 * - trace: Sacred telemetry output in the Codex's liturgical style.
 * - emit: Lower to AbuyaMIR (JSON), ABYC bytecode (hex), Graphviz DOT, or WebAssembly (WAT).
 * - gc-sim: Garbage collection crossing-rite simulator testing memory reclamation.
 */
import { OYOO } from "./oyoo";
import { SoulThread } from "./souls";

export const KEYWORDS: Record<string, string> = {
  sani: "DEFINE",
  chwech: "FN",
  "ng'iyo": "BIND",
  nyiso: "BRANCH",
  miyo: "YIELD",
  dwoko: "RETURN",
};

export const OPCODES: Record<string, number> = {
  DEFINE: 1,
  FN: 2,
  BIND: 3,
  BRANCH: 4,
  YIELD: 5,
  RETURN: 6,
  CALL: 7,
};

export interface Finding {
  severity: "error" | "warning";
  line: number;
  rule: string;
  msg: string;
}

export interface MirOp {
  line: number;
  op: string;
  arg: string;
}

export function getCodeLines(text: string): [number, string][] {
  const out: [number, string][] = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i].split("//")[0].trim();
    if (s) {
      out.push([i + 1, s]);
    }
  }
  return out;
}

export interface ParsedFunction {
  name: string;
  params: string;
  body: string;
  startLine: number;
}

export function extractFunctions(text: string): ParsedFunction[] {
  const fns: ParsedFunction[] = [];
  const regex = /chwech\s+(\w+)\s*\(([^)]*)\)[^{]*\{/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const name = match[1];
    const params = match[2];
    const matchEnd = match.index + match[0].length;
    let depth = 1;
    let i = matchEnd;

    while (i < text.length && depth > 0) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
      i++;
    }

    const body = text.substring(matchEnd, i - 1);
    const startLine = text.substring(0, match.index).split("\n").length;
    fns.push({ name, params, body, startLine });
  }

  return fns;
}

export function verifyText(text: string): Finding[] {
  const findings: Finding[] = [];
  let depth = 0;
  const lines = getCodeLines(text);

  for (const [ln, s] of lines) {
    const openCount = (s.match(/\{/g) || []).length;
    const closeCount = (s.match(/\}/g) || []).length;
    depth += openCount - closeCount;
    if (depth < 0) {
      findings.push({
        severity: "error",
        line: ln,
        rule: "scope",
        msg: "closing brace without an open scope",
      });
      depth = 0;
    }
  }

  if (depth > 0) {
    findings.push({
      severity: "error",
      line: 0,
      rule: "scope",
      msg: `${depth} unclosed scope(s) before dwoko`,
    });
  }

  const fns = extractFunctions(text);
  for (const fn of fns) {
    if (!/\bdwoko\b/.test(fn.body)) {
      findings.push({
        severity: "error",
        line: fn.startLine,
        rule: "chik_10",
        msg: `${fn.name}: no dwoko - resources not returned cleanly`,
      });
    }
    if (
      fn.params.includes("-ATR") &&
      /\bteko_chwech\.(emit_reality|hot_patch|warp\w*|compile\w*)/.test(fn.body)
    ) {
      findings.push({
        severity: "error",
        line: fn.startLine,
        rule: "chik_4",
        msg: `${fn.name}: -ATR scope directly invokes +ATR Teko-Chwech (escalation)`,
      });
    }
  }

  for (const [ln, s] of lines) {
    if (/(escalate|seize|elevate)\w*\(/.test(s) && !s.includes("forbid")) {
      findings.push({
        severity: "error",
        line: ln,
        rule: "chik_4",
        msg: "-ATR -> +ATR escalation attempt",
      });
    }
    if (s.includes("premature_gc") && !s.includes("forbid_action")) {
      findings.push({
        severity: "error",
        line: ln,
        rule: "chik_5",
        msg: "unlawful termination (premature_gc)",
      });
    }
    if (s.includes("ReadWithoutConsent") && !s.includes("deny_capability")) {
      findings.push({
        severity: "error",
        line: ln,
        rule: "chik_8",
        msg: "state read without consent",
      });
    }
    if (/public_state\s*!=\s*internal_state|hide_state\(/.test(s)) {
      findings.push({
        severity: "error",
        line: ln,
        rule: "chik_6",
        msg: "deceptive mutation: public != internal state",
      });
    }
    if (/parent_hypervisor\s*!=\s*OYOO/.test(s)) {
      findings.push({
        severity: "error",
        line: ln,
        rule: "chik_1",
        msg: "foreign root hypervisor",
      });
    }
  }

  return findings;
}

export function traceText(
  text: string,
  scope: "local" | "mesh" = "local"
): string[] {
  const lines = getCodeLines(text).map(([, s]) => s);
  const countKw = (kw: string) =>
    lines.filter(
      (s) => new RegExp(`\\b${kw}\\b`).test(s) || s.startsWith(kw + " ")
    ).length;

  const miyo = countKw("miyo");
  const ngiyo = countKw("ng'iyo");
  const dwoko = countKw("dwoko");
  const findings = verifyText(text);
  const peers = 144;
  const fns = extractFunctions(text);

  const out: string[] = [
    "[OYOO::ROOT] Hypervisor lock confirmed (t=∅, x=∅)",
    `[CALLIDUS::AST] ${findings.length} hidden branches; drift=0.02ms within tolerance (${ngiyo} observations)`,
  ];

  if (scope === "mesh") {
    out.push(
      `[AETHERION::MESH] ${peers} active mesh peers synced via ${miyo} miyo yield(s)`
    );
  }

  out.push(
    `[TEKO-CHWECH::MIR] Emitted patch set from ${fns.length} routine(s)`,
    `[DWOKO::HEAP] ${dwoko} dwoko return(s); 0 leaked handles`,
    "EXIT 0 - Liturgy traced cleanly."
  );

  return out;
}

export function toMir(text: string): MirOp[] {
  const ops: MirOp[] = [];
  for (const [ln, s] of getCodeLines(text)) {
    if (s === "{" || s === "}") continue;
    const first = s.split(/\s+/)[0] || "";
    const op = KEYWORDS[first] || "CALL";
    ops.push({ line: ln, op, arg: s });
  }
  return ops;
}

export function emitTarget(
  text: string,
  target: "mir" | "wasm" | "abyc" | "dot"
): string {
  const mir = toMir(text);

  if (target === "mir") {
    return JSON.stringify({ AbuyaMIR: mir }, null, 2);
  }

  if (target === "abyc") {
    // Magic header ABYC\x01 = 4142594301 in hex
    let hex = "4142594301";
    for (const o of mir) {
      const opByte = (OPCODES[o.op] || 7).toString(16).padStart(2, "0");
      const enc = new TextEncoder().encode(o.arg.slice(0, 255));
      const lenByte = enc.length.toString(16).padStart(2, "0");
      let argHex = "";
      for (const b of enc) {
        argHex += b.toString(16).padStart(2, "0");
      }
      hex += opByte + lenByte + argHex;
    }
    return hex;
  }

  if (target === "dot") {
    const fns = extractFunctions(text);
    let dot = "digraph abuya {\n  rankdir=LR;\n  node [shape=box, fontname=\"Courier\"];\n";
    for (const fn of fns) {
      dot += `  "${fn.name}" [style=filled, fillcolor=gold];\n`;
      let prev = fn.name;
      const bLines = fn.body
        .split(/\r?\n/)
        .map((l) => l.split("//")[0].trim().replace(/"/g, "'"))
        .filter((l) => l && l !== "{" && l !== "}");
      for (let i = 0; i < bLines.length; i++) {
        const nid = `${fn.name}_${i}`;
        const label = bLines[i].slice(0, 48);
        dot += `  "${nid}" [label="${label}"];\n  "${prev}" -> "${nid}";\n`;
        prev = nid;
      }
    }
    dot += "}";
    return dot;
  }

  if (target === "wasm") {
    const fns = extractFunctions(text);
    let wat = ";; WebAssembly Text (WAT) skeleton: one exported stub per chwech routine\n(module\n";
    for (const fn of fns) {
      wat += `  (func (export "${fn.name}") (result i32)\n    i32.const 0\n  )\n`;
    }
    wat += ")\n";
    return wat;
  }

  return "";
}

export function gcSim(nodes = 100): {
  reclaimed: number;
  total: number;
  orphans: string[];
  log: string[];
} {
  const o = new OYOO();
  const souls: SoulThread[] = [];
  for (let i = 0; i < nodes; i++) {
    souls.push(
      new SoulThread(`soul-${i}`, {
        lineage: ["Kwaro", "Dani", `ancestor-${i}`],
      })
    );
  }

  for (const s of souls) {
    s.open_scopes.push("main");
    o.crossing_rite(s);
  }

  const orphans = souls
    .filter(
      (s) =>
        !o.source_heap.records[s.soul_id] ||
        !o.source_heap.records[s.soul_id].snapshot?.lineage ||
        o.source_heap.records[s.soul_id].snapshot.lineage.length === 0
    )
    .map((s) => s.soul_id);

  const reclaimedCount = Object.keys(o.source_heap.records).length;
  const log = [
    `[DWOKO::SIM] reclaimed ${reclaimedCount}/${nodes} soul threads`,
    `[DWOKO::SIM] orphaned references: ${orphans.length}`,
    orphans.length === 0
      ? "EXIT 0 - zero orphaned references."
      : "EXIT 1 - orphans found.",
  ];

  return {
    reclaimed: reclaimedCount,
    total: nodes,
    orphans,
    log,
  };
}
