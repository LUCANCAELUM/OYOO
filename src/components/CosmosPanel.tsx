import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, Sparkles, RotateCcw, Eye, Cpu, Radio, Volume2, VolumeX, Box, Grid } from "lucide-react";
import { OYOO } from "../oyoo/oyoo";
import { Node } from "../oyoo/cosmos";
import { CosmicAudioSynth, HARMONIC_PRESETS, HarmonicPresetId } from "../oyoo/audioSynth";
import { CosmicField3D } from "./CosmicField3D";
import { TelemetryChartD3, TelemetryPoint } from "./TelemetryChartD3";

interface CosmosPanelProps {
  oyoo: OYOO;
}

export const CosmosPanel: React.FC<CosmosPanelProps> = ({ oyoo }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const synthRef = useRef<CosmicAudioSynth | null>(null);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [running, setRunning] = useState(true);
  const [initialized, setInitialized] = useState(() => !oyoo.cosmos.is_void);
  const [creationRate, setCreationRate] = useState(oyoo.cosmos.creation_energy);
  const [meshSync, setMeshSync] = useState(oyoo.cosmos.mesh_sync);
  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);
  const [events, setEvents] = useState<string[]>([]);
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>([]);
  const [, setTickCounter] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [activePreset, setActivePreset] = useState<HarmonicPresetId>("codex_144");
  const [baseHz, setBaseHz] = useState(144);
  const [ratio2, setRatio2] = useState(1.5);
  const [ratio3, setRatio3] = useState(2.0);
  const [lfoHz, setLfoHz] = useState(0.18);
  const [resonanceQ, setResonanceQ] = useState(1.8);
  const [volume, setVolume] = useState(0.18);

  if (!synthRef.current) {
    synthRef.current = new CosmicAudioSynth();
  }

  useEffect(() => {
    return () => {
      synthRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (oyoo.cosmos.is_void) {
      oyoo.kodi_piny();
      setInitialized(true);
      setEvents((prev) => [
        `[GENESIS] kodi_piny() -> 18 nodes compiled ("Bed gi ler")`,
        ...prev.slice(0, 14),
      ]);
    }
  }, [oyoo]);

  useEffect(() => {
    if (!running || !initialized) return;
    const id = window.setInterval(() => {
      const ev = oyoo.cosmos.tick();
      if (ev.length > 0) {
        setEvents((prev) => [
          ...ev.map((e) => `[EPOCH ${oyoo.cosmos.epoch}] ${e}`),
          ...prev,
        ].slice(0, 15));
      }
      const nodes = oyoo.cosmos.nodes;
      const avgStab =
        nodes.length > 0
          ? nodes.reduce((acc, n) => acc + n.stability, 0) / nodes.length
          : 0;
      const synthState = synthRef.current?.updateFromCosmos({
        creationEnergy: oyoo.cosmos.creation_energy,
        meshSync: oyoo.cosmos.mesh_sync,
        activeNodes: nodes.length,
        avgStability: avgStab,
      });
      const cutoff =
        synthState?.cutoffHz ??
        Math.round(
          280 + (oyoo.cosmos.creation_energy / 100) * 900 + (avgStab / 100) * 240
        );
      setTelemetryHistory((prev) => [
        ...prev.slice(-59),
        {
          epoch: oyoo.cosmos.epoch,
          avgStability: avgStab,
          creationEnergy: oyoo.cosmos.creation_energy,
          meshSync: oyoo.cosmos.mesh_sync,
          synthCutoffHz: cutoff,
          activeNodes: nodes.length,
        },
      ]);
      setTickCounter((c) => c + 1);
    }, 120);
    return () => window.clearInterval(id);
  }, [running, initialized, oyoo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#06080F";
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = "rgba(30, 41, 59, 0.45)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const nodes = oyoo.cosmos.nodes;
    // Mesh links (Aetherion-Piny ring)
    if (nodes.length > 1) {
      ctx.strokeStyle = "rgba(6, 182, 212, 0.22)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const b = nodes[(i + 1) % nodes.length];
        ctx.beginPath();
        ctx.moveTo((a.x / 100) * w, (a.y / 100) * h);
        ctx.lineTo((b.x / 100) * w, (b.y / 100) * h);
        ctx.stroke();
      }
    }

    // Draw nodes
    for (const n of nodes) {
      const px = (n.x / 100) * w;
      const py = (n.y / 100) * h;
      const isPlus = n.atr_polarity === "+ATR";
      const isSelected = n.id === selectedNodeId;
      const pulse = 1 + 0.2 * Math.sin(n.pulse_phase);
      const radius = (isPlus ? 7 : 5) * pulse;

      ctx.beginPath();
      ctx.arc(px, py, radius + 6, 0, Math.PI * 2);
      ctx.fillStyle = isPlus
        ? "rgba(234, 179, 8, 0.16)"
        : n.stability < 40
        ? "rgba(239, 68, 68, 0.20)"
        : "rgba(56, 189, 248, 0.14)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = isPlus
        ? "#FACC15"
        : n.stability < 40
        ? "#F87171"
        : "#38BDF8";
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.fillStyle = "#94A3B8";
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillText(`#${n.id}`, px + 10, py + 3);
    }
  });

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * 100;
    const cy = ((e.clientY - rect.top) / rect.height) * 100;

    let closest: Node | null = null;
    let minD = 8;
    for (const n of oyoo.cosmos.nodes) {
      const d = Math.hypot(n.x - cx, n.y - cy);
      if (d < minD) {
        minD = d;
        closest = n;
      }
    }
    setSelectedNodeId(closest ? closest.id : null);
  };

  const telemetry = oyoo.cosmos.telemetry();
  const observed = oyoo.callidus.observe(oyoo.cosmos);
  const selectedNode =
    oyoo.cosmos.nodes.find((n) => n.id === selectedNodeId) ||
    oyoo.cosmos.nodes[0] ||
    null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-serif-sacred text-lg font-bold text-amber-300">
                Cosmic Engine — {telemetry.status}
              </h2>
              <p className="text-xs text-slate-400">
                Epoch {oyoo.cosmos.epoch} • Sovereign: {oyoo.cosmos.sovereign || "VOID"} • Reclaimed:{" "}
                {oyoo.cosmos.reclaimed.length}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex rounded-lg overflow-hidden border border-slate-700 bg-slate-950">
                <button
                  onClick={() => setViewMode("3d")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition ${
                    viewMode === "3d"
                      ? "bg-amber-500/20 text-amber-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Box className="w-3.5 h-3.5" /> 3D WebGL
                </button>
                <button
                  onClick={() => setViewMode("2d")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition ${
                    viewMode === "2d"
                      ? "bg-amber-500/20 text-amber-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" /> 2D Grid
                </button>
              </div>
              <button
                onClick={() => setRunning((r) => !r)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium border border-slate-700 transition"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => {
                  const res = oyoo.inject_miracle();
                  setEvents((prev) => [
                    `[MIRACLE] Hot-patched ${res.patched} nodes to +ATR`,
                    ...prev.slice(0, 14),
                  ]);
                  setTickCounter((c) => c + 1);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium border border-amber-500/40 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Inject Miracle (+ATR)
              </button>
              <button
                onClick={() => {
                  const res = oyoo.cosmic_dwoko();
                  setEvents((prev) => [
                    `[COSMIC DWOKO] Reclaimed ${res.reclaimed}, active ${res.active}`,
                    ...prev.slice(0, 14),
                  ]);
                  setTickCounter((c) => c + 1);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-medium border border-cyan-500/30 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Cosmic Dwoko (GC)
              </button>
            </div>
          </div>

          {viewMode === "3d" ? (
            <CosmicField3D
              oyoo={oyoo}
              synth={synthRef.current!}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
            />
          ) : (
            <canvas
              ref={canvasRef}
              width={720}
              height={400}
              onClick={handleCanvasClick}
              className="w-full h-[360px] rounded-lg border border-slate-800 cursor-crosshair"
            />
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" /> +ATR Node
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> -ATR Stable
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" /> Drifting (&lt;40%)
              </span>
            </div>
            <span>
              {viewMode === "3d"
                ? "Drag to orbit • Scroll to zoom • Click node to inspect"
                : "Click any node to inspect"}
            </span>
          </div>
        </div>

        <TelemetryChartD3 data={telemetryHistory} />
      </div>

      <div className="space-y-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-amber-400" />
            Trinity Telemetry &amp; Controls
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
              <div className="text-slate-400">Active Nodes</div>
              <div className="text-lg font-mono-code font-bold text-slate-100">
                {telemetry["active nodes"]}
              </div>
            </div>
            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
              <div className="text-slate-400">Unstable (&lt;40%)</div>
              <div className="text-lg font-mono-code font-bold text-rose-300">
                {observed.unstable.length}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Teko-Chwech Creation Energy
                </span>
                <span className="font-mono-code text-amber-300">{Math.round(creationRate)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={creationRate}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setCreationRate(v);
                  oyoo.set_creation_rate(v);
                }}
                className="w-full accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 flex items-center gap-1">
                  <Radio className="w-3 h-3 text-cyan-400" /> Aetherion-Piny Mesh Sync
                </span>
                <span className="font-mono-code text-cyan-300">{Math.round(meshSync)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={meshSync}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setMeshSync(v);
                  oyoo.set_mesh_sync(v);
                }}
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1 text-slate-400">
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3 text-purple-400" /> Callidus Observation Depth
              </span>
              <span className="font-mono-code text-purple-300">
                {telemetry["Observation Depth"]} (0 hidden branches)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              {audioEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              Ambient Harmonic Synth
            </h3>
            <button
              onClick={() => {
                const synth = synthRef.current!;
                if (audioEnabled) {
                  synth.stop();
                  setAudioEnabled(false);
                } else {
                  synth.start(baseHz, volume);
                  setAudioEnabled(true);
                }
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition ${
                audioEnabled
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
              }`}
            >
              {audioEnabled ? "Mute Audio" : "Start Audio"}
            </button>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Harmonic Presets</span>
              <span className="font-mono-code text-amber-300">{baseHz} Hz</span>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {HARMONIC_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  title={preset.subtitle}
                  onClick={() => {
                    setActivePreset(preset.id);
                    setBaseHz(preset.baseHz);
                    setRatio2(preset.ratio2);
                    setRatio3(preset.ratio3);
                    setLfoHz(preset.lfoHz);
                    setResonanceQ(preset.resonanceQ);
                    synthRef.current?.applyPreset(preset);
                  }}
                  className={`px-1.5 py-1.5 rounded border font-mono-code text-[11px] transition ${
                    activePreset === preset.id && baseHz === preset.baseHz
                      ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Fine Tune Fundamental</span>
                <span className="font-mono-code text-slate-200">{baseHz} Hz</span>
              </div>
              <input
                type="range"
                min={60}
                max={640}
                step={1}
                value={baseHz}
                onChange={(e) => {
                  const hz = Number(e.target.value);
                  setBaseHz(hz);
                  synthRef.current?.setBaseFrequency(hz);
                }}
                className="w-full accent-amber-400"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-400">Interval Tuning</span>
              <div className="flex gap-1">
                {[
                  { label: "Fifth", r2: 1.5, r3: 2.0 },
                  { label: "Fourth", r2: 1.333, r3: 2.0 },
                  { label: "Triad", r2: 1.25, r3: 1.5 },
                ].map((iv) => (
                  <button
                    key={iv.label}
                    onClick={() => {
                      setRatio2(iv.r2);
                      setRatio3(iv.r3);
                      synthRef.current?.setHarmonicRatios(iv.r2, iv.r3);
                    }}
                    className={`px-2 py-1 rounded border text-[11px] ${
                      Math.abs(ratio2 - iv.r2) < 0.01 && Math.abs(ratio3 - iv.r3) < 0.01
                        ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {iv.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">LFO Rate</span>
                  <span className="font-mono-code text-slate-300">{lfoHz.toFixed(2)} Hz</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={2.0}
                  step={0.01}
                  value={lfoHz}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setLfoHz(v);
                    synthRef.current?.setLfoRate(v);
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Resonance Q</span>
                  <span className="font-mono-code text-slate-300">{resonanceQ.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={7.5}
                  step={0.1}
                  value={resonanceQ}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setResonanceQ(v);
                    synthRef.current?.setFilterQ(v);
                  }}
                  className="w-full accent-purple-400"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Synth Gain</span>
                <span className="font-mono-code text-slate-300">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.5}
                step={0.01}
                value={volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  synthRef.current?.setVolume(v);
                }}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          <div className="text-[11px] font-mono-code text-slate-400 bg-slate-950/70 px-2.5 py-2 rounded-lg border border-slate-800 flex justify-between">
            <span>Cutoff: {Math.round(280 + (creationRate / 100) * 900)} Hz</span>
            <span>Ratios: {ratio2.toFixed(2)}× / {ratio3.toFixed(1)}×</span>
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-200 mb-2">
            Node Inspector
          </h3>
          {selectedNode ? (
            <pre className="text-xs font-mono-code bg-slate-950/90 p-3 rounded-lg border border-slate-800 text-emerald-300 overflow-x-auto">
              {JSON.stringify(selectedNode.inspect(), null, 2)}
            </pre>
          ) : (
            <div className="text-xs text-slate-500">No active nodes in cosmos.</div>
          )}
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-200 mb-2">
            Runtime Event Log
          </h3>
          <div className="h-36 overflow-y-auto font-mono-code text-[11px] space-y-1 bg-slate-950/90 p-2.5 rounded-lg border border-slate-800">
            {events.length === 0 ? (
              <div className="text-slate-500">Waiting for epoch events...</div>
            ) : (
              events.map((ev, i) => (
                <div key={i} className="text-slate-300">
                  {ev}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
