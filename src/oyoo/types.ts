/**
 * Core type definitions for the ABUYA Divine Runtime / OYOO Codex architecture.
 */

export class ATREscalation extends Error {
  constructor(message = "Chik IV: -ATR actors may not seize +ATR authority") {
    super(message);
    this.name = "ATREscalation";
  }
}

export class ForbiddenAction extends Error {
  constructor(message = "Action violates one of the Ten Directives") {
    super(message);
    this.name = "ForbiddenAction";
  }
}

export interface Result<T = any> {
  ok: boolean;
  value?: T;
  error?: string;
}

export function Ok<T>(value?: T): Result<T> {
  return { ok: true, value };
}

export function Err<T = any>(error: string): Result<T> {
  return { ok: false, error };
}

export interface MemoryEntry {
  event: string;
  year?: number;
  rite?: string;
  [key: string]: any;
}

export interface MindStateDict {
  identity: Record<string, any>;
  memories: MemoryEntry[];
  values: Record<string, any>;
}

export class MindState {
  identity: Record<string, any>;
  memories: MemoryEntry[];
  values: Record<string, any>;

  constructor(
    identity: Record<string, any> = {},
    memories: MemoryEntry[] = [],
    values: Record<string, any> = {}
  ) {
    this.identity = { ...identity };
    this.memories = [...memories];
    this.values = { ...values };
  }

  toDict(): MindStateDict {
    return {
      identity: this.identity,
      memories: this.memories,
      values: this.values,
    };
  }

  static fromDict(d: Partial<MindStateDict>): MindState {
    return new MindState(d.identity || {}, d.memories || [], d.values || {});
  }

  canonical(): string {
    // Sort keys deterministically
    const sortedDict = {
      identity: Object.keys(this.identity)
        .sort()
        .reduce((acc, k) => ({ ...acc, [k]: this.identity[k] }), {}),
      memories: this.memories,
      values: Object.keys(this.values)
        .sort()
        .reduce((acc, k) => ({ ...acc, [k]: this.values[k] }), {}),
    };
    return JSON.stringify(sortedDict);
  }
}

export interface Violation {
  directive: number;
  note: string;
  repented: boolean;
}

export interface NodeInspect {
  "Node ID": number;
  "ATR Polarity": string;
  "Stability %": number;
  "Last Opcode": string;
}

export interface NodeData {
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
}

export interface CosmosTelemetry {
  "Creation Energy": string;
  "Observation Depth": string;
  "Mesh Synchronization": string;
  "active nodes": number;
  status: string;
}

export interface Audit {
  is_awakened: boolean;
  kept_commandments: boolean;
  violated: number[];
  reason: string;
}

export interface Drift {
  ms: number;
  exceeds_threshold: boolean;
}

export interface ImmortalBody {
  mindstate: MindState;
  entropy: number;
  realm: string;
}

export interface EternalCitizen {
  soul_id: string;
  name: string;
  body: ImmortalBody;
  seal: string;
  blessed_by: string;
}
