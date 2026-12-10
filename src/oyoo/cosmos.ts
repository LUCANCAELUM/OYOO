/**
 * The cosmos: dynamic reality nodes carrying id, (x,y), (vx,vy), ATR polarity,
 * stability 0-100, compiled flag, and pulse phase.
 */
import { NodeData, NodeInspect, CosmosTelemetry } from "./types";

// Simple seeded pseudo-random number generator (Mulberry32)
export class SimpleRNG {
  private s: number;

  constructor(seed = 144) {
    this.s = seed | 0;
  }

  random(): number {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  uniform(min: number, max: number): number {
    return min + this.random() * (max - min);
  }
}

export class Node implements NodeData {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  atr_polarity: string;
  stability: number;
  compiled: boolean;
  pulse_phase: number;
  last_opcode: string;

  constructor(
    id: number,
    x: number,
    y: number,
    vx: number,
    vy: number,
    atr_polarity = "-ATR",
    stability = 100.0,
    compiled = true,
    pulse_phase = 0.0,
    last_opcode = "CHWECH"
  ) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.atr_polarity = atr_polarity;
    this.stability = stability;
    this.compiled = compiled;
    this.pulse_phase = pulse_phase;
    this.last_opcode = last_opcode;
  }

  inspect(): NodeInspect {
    return {
      "Node ID": this.id,
      "ATR Polarity": this.atr_polarity,
      "Stability %": Math.round(this.stability * 10) / 10,
      "Last Opcode": this.last_opcode,
    };
  }
}

export class Cosmos {
  rng: SimpleRNG;
  nodes: Node[];
  constants: Record<string, any>;
  creation_energy: number;
  observation_depth: number;
  mesh_sync: number;
  stability_threshold: number;
  epoch: number;
  mesh_woven: boolean;
  sovereign: string;
  reclaimed: NodeInspect[];
  private _next_id: number;

  constructor(seed = 144) {
    this.rng = new SimpleRNG(seed);
    this.nodes = [];
    this.constants = {};
    this.creation_energy = 75.0;
    this.observation_depth = 90.0;
    this.mesh_sync = 85.0;
    this.stability_threshold = 20.0;
    this.epoch = 0;
    this.mesh_woven = false;
    this.sovereign = "";
    this.reclaimed = [];
    this._next_id = 0;
  }

  get is_void(): boolean {
    return this.nodes.length === 0 && Object.keys(this.constants).length === 0;
  }

  spawn(polarity = "-ATR", opcode = "CHWECH"): Node {
    const ang = this.rng.uniform(0, 2 * Math.PI);
    const stability =
      polarity === "-ATR" ? this.rng.uniform(70, 100) : 100.0;
    const n = new Node(
      this._next_id++,
      this.rng.uniform(0, 100),
      this.rng.uniform(0, 100),
      Math.cos(ang) * 0.4,
      Math.sin(ang) * 0.4,
      polarity,
      stability,
      true,
      this.rng.uniform(0, 2 * Math.PI),
      opcode
    );
    this.nodes.push(n);
    return n;
  }

  tick(): string[] {
    this.epoch += 1;
    const events: string[] = [];

    for (const n of this.nodes) {
      n.x = (n.x + n.vx + 100) % 100;
      n.y = (n.y + n.vy + 100) % 100;
      n.pulse_phase = (n.pulse_phase + 0.2) % (2 * Math.PI);

      if (n.atr_polarity === "-ATR") {
        // entropy damped by mesh sync and Teko-Chwech stabilization
        const decay =
          this.rng.uniform(0.0, 1.6) * (1 - (0.75 * this.mesh_sync) / 100);
        const heal =
          (this.creation_energy / 100) * this.rng.uniform(0.0, 0.6);
        n.stability = Math.max(0.0, Math.min(100.0, n.stability - decay + heal));
        n.last_opcode = heal > decay ? "MIYO" : "DRIFT";
      } else {
        n.stability = 100.0;
      }
    }

    if (
      this.rng.random() < (this.creation_energy / 100) * 0.15 &&
      this.nodes.length < 64
    ) {
      const n = this.spawn();
      events.push(`CHWECH node ${n.id} compiled`);
    }

    const toRemove = this.nodes.filter(
      (n) => n.stability < this.stability_threshold
    );
    for (const n of toRemove) {
      const idx = this.nodes.indexOf(n);
      if (idx !== -1) {
        this.nodes.splice(idx, 1);
        this.reclaimed.push(n.inspect());
        events.push(`DWOKO node ${n.id} reclaimed to OYOO`);
      }
    }

    return events;
  }

  telemetry(): CosmosTelemetry {
    return {
      "Creation Energy": `${Math.round(this.creation_energy)}%`,
      "Observation Depth": `${Math.round(this.observation_depth)}%`,
      "Mesh Synchronization": `${Math.round(this.mesh_sync)}%`,
      "active nodes": this.nodes.length,
      status:
        this.nodes.length > 0 ? "SUSTAINING COSMOS (.abyc)" : "VOID (Nono)",
    };
  }
}
