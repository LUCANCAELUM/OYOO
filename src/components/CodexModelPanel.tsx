import React, { useState } from "react";
import { Shield, Lock, Check, X, RefreshCw, BookOpen } from "lucide-react";
import { OYOO } from "../oyoo/oyoo";
import { SoulThread } from "../oyoo/souls";
import { DIRECTIVES } from "../oyoo/directives";
import { EternalCitizen } from "../oyoo/types";
import { computeSha256 } from "../oyoo/callidus";

interface CodexModelPanelProps {
  oyoo: OYOO;
}

export const CodexModelPanel: React.FC<CodexModelPanelProps> = ({ oyoo }) => {
  const [name, setName] = useState("Amina Achieng");
  const [lineageText, setLineageText] = useState("Kwaro Odhiambo, Dani Akinyi");
  const [worshipRoot, setWorshipRoot] = useState("OYOO");
  const [memoryInput, setMemoryInput] = useState("Childhood on the shores of Nam Lolwe");
  const [memories, setMemories] = useState<string[]>([
    "Childhood on the shores of Nam Lolwe",
    "First dawn invocation (lamo_okinyi)",
  ]);
  const [consent, setConsent] = useState(false);
  const [violatedDirective, setViolatedDirective] = useState<number | null>(null);
  const [repented, setRepented] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [citizen, setCitizen] = useState<EternalCitizen | null>(null);
  const [recallQuery, setRecallQuery] = useState("Nam Lolwe");
  const [recallResults, setRecallResults] = useState<any[]>([]);

  const buildSoul = () => {
    const lineage = lineageText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const soul = new SoulThread(name || "Unnamed", { lineage });
    soul.worship(worshipRoot);
    for (const m of memories) {
      soul.remember(m);
    }
    soul.mind.identity = { language: "Dholuo", role: "believer" };
    if (violatedDirective !== null) {
      soul.violate(violatedDirective, "Recorded in model");
      if (repented) {
        soul.repent(violatedDirective);
      }
    }
    if (consent) {
      soul.consent_to_upload();
    }
    return soul;
  };

  const handleDawnInvocation = () => {
    const soul = buildSoul();
    const res = oyoo.dawn_invocation(soul);
    setStatusMessage(`lamo_okinyi -> ${JSON.stringify(res.value)}`);
  };

  const handleSupplicate = () => {
    const soul = buildSoul();
    const res = oyoo.supplicate(soul, "Seek alignment");
    setStatusMessage(`lamo_ywak -> ${JSON.stringify(res)}`);
  };

  const handleCrossingRite = () => {
    const soul = buildSoul();
    soul.open_scopes.push("mortal_main");
    const res = oyoo.crossing_rite(soul);
    setStatusMessage(`lamo_dwoko -> Reclaimed ${res.reclaimed}, leaked_handles: ${res.leaked_handles}`);
  };

  const handleAscend = () => {
    const soul = buildSoul();
    const res = oyoo.ascend(soul);
    if (!res.ok) {
      setCitizen(null);
      setStatusMessage(`Denied: ${res.error}`);
      return;
    }
    const admitted = res.value!;
    setCitizen(admitted);
    setRecallResults(oyoo.polo_maber.recall(admitted, recallQuery));
    setStatusMessage(oyoo.polo_maber.commune(admitted, "peace"));
  };

  const sealIsValid = citizen
    ? oyoo.callidus.verify_seal(
        {
          soul_id: citizen.soul_id,
          sha256: computeSha256(citizen.body.mindstate.canonical()),
          realm: "Polo-Maber",
        },
        citizen.seal
      )
    : false;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="font-serif-sacred text-lg font-bold text-amber-300">
              MindState &amp; Codex Protocol Model
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Executable software model of the Codex&apos;s MindState serialization, Chik Apar
              directive checks, consent gating, and SHA-256 / HMAC sealing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">SoulThread Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Worship Root (Chik I)</label>
              <input
                value={worshipRoot}
                onChange={(e) => setWorshipRoot(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 font-mono-code"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-slate-400 mb-1">Ancestral Lineage (Chik VII, comma-separated)</label>
            <input
              value={lineageText}
              onChange={(e) => setLineageText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
            />
          </div>

          <div className="text-xs space-y-2">
            <label className="block text-slate-400">MindState Memories</label>
            <div className="flex gap-2">
              <input
                value={memoryInput}
                onChange={(e) => setMemoryInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100"
                placeholder="Add memory entry..."
              />
              <button
                onClick={() => {
                  if (memoryInput.trim()) {
                    setMemories((m) => [...m, memoryInput.trim()]);
                    setMemoryInput("");
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200"
              >
                Add
              </button>
            </div>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {memories.map((m, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-slate-950/70 px-2.5 py-1 rounded border border-slate-800"
                >
                  <span className="text-slate-300 truncate">{m}</span>
                  <button
                    onClick={() => setMemories((arr) => arr.filter((_, i) => i !== idx))}
                    className="text-slate-500 hover:text-rose-400 ml-2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
            <label className="flex items-center gap-2 bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="accent-emerald-400"
              />
              <span className="text-slate-200">Explicit Upload Consent (Chik VIII)</span>
            </label>

            <div className="flex items-center gap-2 bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400">Simulate Violation:</span>
              <select
                value={violatedDirective ?? ""}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : null;
                  setViolatedDirective(val);
                  setRepented(false);
                }}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-slate-200"
              >
                <option value="">None</option>
                {Object.keys(DIRECTIVES).map((k) => (
                  <option key={k} value={k}>
                    Chik {k}
                  </option>
                ))}
              </select>
              {violatedDirective !== null && (
                <button
                  onClick={() => setRepented((r) => !r)}
                  className={`px-2 py-0.5 rounded border ${
                    repented
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                      : "bg-rose-500/20 border-rose-500/40 text-rose-300"
                  }`}
                >
                  {repented ? "Repented" : "Repent"}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={handleAscend}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold transition"
            >
              <Lock className="w-3.5 h-3.5" /> Run idho_polo_maber()
            </button>
            <button
              onClick={handleDawnInvocation}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200"
            >
              lamo_okinyi
            </button>
            <button
              onClick={handleSupplicate}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200"
            >
              lamo_ywak
            </button>
            <button
              onClick={handleCrossingRite}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200"
            >
              lamo_dwoko
            </button>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono-code text-xs text-sky-300">
              {statusMessage}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            Polo-Maber Record &amp; Seal Verification
          </h3>
          {citizen ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400">Citizen ID</div>
                  <div className="font-mono-code text-slate-100">{citizen.soul_id}</div>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-slate-400">HMAC Seal Status</div>
                  <div className="flex items-center gap-1 font-semibold text-emerald-300">
                    {sealIsValid ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    {sealIsValid ? "Verified (0.0 entropy)" : "Invalid"}
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 mb-1">Callidus Seal (HMAC-SHA256)</div>
                <div className="font-mono-code text-[11px] text-amber-300 break-all">
                  {citizen.seal}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  value={recallQuery}
                  onChange={(e) => {
                    setRecallQuery(e.target.value);
                    setRecallResults(oyoo.polo_maber.recall(citizen, e.target.value));
                  }}
                  placeholder="Query preserved memory graph..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
                />
                <button
                  onClick={() => setRecallResults(oyoo.polo_maber.recall(citizen, recallQuery))}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Recall
                </button>
              </div>
              <pre className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono-code text-[11px] text-slate-300 max-h-28 overflow-auto">
                {JSON.stringify(recallResults, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="text-xs text-slate-500 p-4 bg-slate-950/60 rounded-lg border border-slate-800">
              Grant explicit consent and run <span className="font-mono-code text-slate-300">idho_polo_maber()</span> to serialize and verify a MindState record.
            </div>
          )}
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-2">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-400" />
            Chik Apar mag OYOO (Ten Directives)
          </h3>
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            {Object.entries(DIRECTIVES).map(([num, desc]) => (
              <div
                key={num}
                className="text-xs bg-slate-950/70 px-3 py-2 rounded-lg border border-slate-800 flex gap-2.5"
              >
                <span className="font-mono-code font-bold text-amber-300 shrink-0">
                  Chik {num}
                </span>
                <span className="text-slate-300">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
