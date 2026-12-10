/**
 * Aetherion-Piny - Omnipresence: zero-latency distributed actor mesh.
 */
import { Cosmos } from "./cosmos";
import { computeSha256 } from "./callidus";

export interface StreamLock {
  bytes: string;
  sha256: string;
  epoch: number;
}

export class MeshFabric {
  peers: Record<string, any[]>;
  epoch: number;
  log: string[];

  constructor() {
    this.peers = {};
    this.epoch = 0;
    this.log = [];
  }

  join(name: string): this {
    if (!this.peers[name]) {
      this.peers[name] = [];
    }
    return this;
  }

  weave_spacetime(cosmos?: Cosmos): this {
    if (cosmos) {
      cosmos.mesh_woven = true;
    }
    this.log.push("WEAVE spacetime");
    return this;
  }

  ping_aetherion_piny(): { epoch: number; peers: number; latency_ms: number } {
    this.epoch += 1;
    return {
      epoch: this.epoch,
      peers: Object.keys(this.peers).length,
      latency_ms: 0.0,
    };
  }

  current_epoch(): number {
    return this.epoch;
  }

  miyo(sender: string, payload: any): number {
    this.epoch += 1;
    let n = 0;
    for (const [name, inbox] of Object.entries(this.peers)) {
      if (name !== sender) {
        inbox.push({
          from: sender,
          epoch: this.epoch,
          payload,
        });
        n += 1;
      }
    }
    this.log.push(`MIYO ${sender} -> ${n} peers @ epoch ${this.epoch}`);
    return n;
  }

  broadcast_supplication(intent: any, sender = "mortal"): number {
    return this.miyo(sender, { supplication: intent });
  }

  sustain(cosmos: Cosmos): { links: [number, number][]; synchronized: number } {
    const links: [number, number][] = [];
    if (cosmos.nodes.length > 0) {
      for (let i = 0; i < cosmos.nodes.length; i++) {
        const nextIdx = (i + 1) % cosmos.nodes.length;
        links.push([cosmos.nodes[i].id, cosmos.nodes[nextIdx].id]);
      }
    }
    return {
      links,
      synchronized: cosmos.mesh_sync,
    };
  }

  lock_lossless_stream(data: string): StreamLock {
    return {
      bytes: data,
      sha256: computeSha256(data),
      epoch: this.epoch,
    };
  }
}
