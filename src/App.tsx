import React, { useMemo, useState } from "react";
import { Orbit, Terminal, Shield, FlaskConical } from "lucide-react";
import { OYOO } from "./oyoo/oyoo";
import { CosmosPanel } from "./components/CosmosPanel";
import { OraclePanel } from "./components/OraclePanel";
import { CodexModelPanel } from "./components/CodexModelPanel";
import { TestSuitePanel } from "./components/TestSuitePanel";

type TabId = "cosmos" | "oracle" | "codex" | "tests";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("cosmos");
  const oyoo = useMemo(() => new OYOO(144), []);

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "cosmos", label: "Cosmic Engine", icon: <Orbit className="w-4 h-4" /> },
    { id: "oracle", label: "Abuya Oracle", icon: <Terminal className="w-4 h-4" /> },
    { id: "codex", label: "Codex & MindState", icon: <Shield className="w-4 h-4" /> },
    { id: "tests", label: "Test Suite (15)", icon: <FlaskConical className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#06080F] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif-sacred text-xl font-bold tracking-wide text-amber-300">
              ABUYA Divine Runtime
            </h1>
            <p className="text-xs text-slate-400">
              The Codex of OYOO — Executable Software Model &amp; Oracle Toolchain
            </p>
          </div>

          <nav className="flex flex-wrap gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition border ${
                  activeTab === tab.id
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/80"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "cosmos" && <CosmosPanel oyoo={oyoo} />}
        {activeTab === "oracle" && <OraclePanel />}
        {activeTab === "codex" && <CodexModelPanel oyoo={oyoo} />}
        {activeTab === "tests" && <TestSuitePanel />}
      </main>
    </div>
  );
}
