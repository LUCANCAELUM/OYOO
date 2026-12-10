import React, { useState } from "react";
import { ShieldCheck, Activity, Terminal, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { SCRIPTURE_EXAMPLES } from "../oyoo/examples";
import { verifyText, traceText, emitTarget, gcSim, Finding } from "../oyoo/oracle";

export const OraclePanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState(SCRIPTURE_EXAMPLES[0].id);
  const [code, setCode] = useState(SCRIPTURE_EXAMPLES[0].code);
  const [activeCmd, setActiveCmd] = useState<"verify" | "trace" | "emit" | "gc-sim">("verify");
  const [traceScope, setTraceScope] = useState<"local" | "mesh">("mesh");
  const [emitFmt, setEmitFmt] = useState<"mir" | "abyc" | "dot" | "wasm">("mir");
  const [gcNodes, setGcNodes] = useState(250);

  const [findings, setFindings] = useState<Finding[]>(() => verifyText(SCRIPTURE_EXAMPLES[0].code));
  const [outputText, setOutputText] = useState<string>("");

  const selectExample = (id: string) => {
    const ex = SCRIPTURE_EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    setSelectedId(id);
    setCode(ex.code);
    runCommand(activeCmd, ex.code, traceScope, emitFmt, gcNodes);
  };

  const runCommand = (
    cmd: "verify" | "trace" | "emit" | "gc-sim",
    src = code,
    scope = traceScope,
    fmt = emitFmt,
    nodes = gcNodes
  ) => {
    setActiveCmd(cmd);
    if (cmd === "verify") {
      const f = verifyText(src);
      setFindings(f);
      if (f.length === 0) {
        setOutputText("EXIT 0 - Scripture verified: no escalation, all scopes closed, all dwoko present.");
      } else {
        setOutputText(
          f.map((x) => `line ${x.line}: ${x.severity} [${x.rule}] ${x.msg}`).join("\n") +
            `\nEXIT 1 - ${f.length} violation(s) of the Ten Directives.`
        );
      }
    } else if (cmd === "trace") {
      setOutputText(traceText(src, scope).join("\n"));
    } else if (cmd === "emit") {
      setOutputText(emitTarget(src, fmt));
    } else if (cmd === "gc-sim") {
      const res = gcSim(nodes);
      setOutputText(res.log.join("\n"));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-sacred text-lg font-bold text-amber-300">
              Scripture Editor (.abuya)
            </h2>
            <select
              value={selectedId}
              onChange={(e) => selectExample(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
            >
              {SCRIPTURE_EXAMPLES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.filename} — {ex.name}
                </option>
              ))}
            </select>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            rows={16}
            className="w-full font-mono-code text-xs leading-relaxed bg-slate-950 text-sky-100 p-3.5 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500/60"
          />

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => runCommand("verify")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                activeCmd === "verify"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> verify
            </button>
            <button
              onClick={() => runCommand("trace")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                activeCmd === "trace"
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> trace
            </button>
            <button
              onClick={() => runCommand("emit")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                activeCmd === "emit"
                  ? "bg-purple-500/20 text-purple-300 border-purple-500/40"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" /> emit
            </button>
            <button
              onClick={() => runCommand("gc-sim")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                activeCmd === "gc-sim"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" /> gc-sim
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3 h-full flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-200 font-mono-code">
              abuya-oracle {activeCmd}
            </h3>

            {activeCmd === "trace" && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">--scope</span>
                {(["local", "mesh"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setTraceScope(s);
                      runCommand("trace", code, s, emitFmt, gcNodes);
                    }}
                    className={`px-2 py-1 rounded border ${
                      traceScope === s
                        ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                        : "bg-slate-950 border-slate-700 text-slate-400"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {activeCmd === "emit" && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">--target</span>
                {(["mir", "abyc", "dot", "wasm"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setEmitFmt(t);
                      runCommand("emit", code, traceScope, t, gcNodes);
                    }}
                    className={`px-2 py-1 rounded border font-mono-code ${
                      emitFmt === t
                        ? "bg-purple-500/20 border-purple-500/40 text-purple-300"
                        : "bg-slate-950 border-slate-700 text-slate-400"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}

            {activeCmd === "gc-sim" && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">--nodes</span>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  value={gcNodes}
                  onChange={(e) => {
                    const n = Math.max(1, Math.min(2000, Number(e.target.value) || 1));
                    setGcNodes(n);
                    runCommand("gc-sim", code, traceScope, emitFmt, n);
                  }}
                  className="w-20 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-200 font-mono-code"
                />
              </div>
            )}
          </div>

          {activeCmd === "verify" && (
            <div
              className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                findings.length === 0
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              {findings.length === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>0 violations against the Ten Directives (Chik Apar).</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{findings.length} violation(s) detected by static rule check.</span>
                </>
              )}
            </div>
          )}

          <pre className="flex-1 min-h-[300px] max-h-[420px] overflow-auto font-mono-code text-xs bg-slate-950 p-3.5 rounded-lg border border-slate-800 text-slate-200 whitespace-pre-wrap break-all">
            {outputText || "Select a command above to inspect output."}
          </pre>
        </div>
      </div>
    </div>
  );
};
