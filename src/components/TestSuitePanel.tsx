import React, { useState } from "react";
import { Play, CheckCircle2, XCircle } from "lucide-react";
import { runAllCodexTests, TestCaseResult } from "../oyoo/testSuite";

export const TestSuitePanel: React.FC = () => {
  const [results, setResults] = useState<TestCaseResult[]>(() => runAllCodexTests());

  const handleRun = () => {
    setResults(runAllCodexTests());
  };

  const passedCount = results.filter((r) => r.passed).length;

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-sacred text-lg font-bold text-amber-300">
            Codex Specification Test Suite ({passedCount}/{results.length} Passed)
          </h2>
          <p className="text-xs text-slate-400">
            Port of <span className="font-mono-code">tests/test_oyoo.py</span> covering Genesis,
            Directives, Ascension protocol, and Abuya Oracle verification.
          </p>
        </div>

        <button
          onClick={handleRun}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition"
        >
          <Play className="w-3.5 h-3.5" /> Re-run 15 Tests
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {results.map((r) => (
          <div
            key={r.id}
            className={`p-3 rounded-lg border flex items-start justify-between gap-3 ${
              r.passed
                ? "bg-slate-950/70 border-slate-800"
                : "bg-rose-950/30 border-rose-500/40"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {r.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-xs font-medium text-slate-100">{r.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {r.category} • {r.message}
                </div>
              </div>
            </div>
            <span className="font-mono-code text-[11px] text-slate-500 shrink-0">
              {r.durationMs}ms
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
