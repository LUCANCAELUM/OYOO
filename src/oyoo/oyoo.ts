/**
 * OYOO - Ontological Yielder Of Omniversal-origination.
 * The root hypervisor composing the three persons of the Trinity.
 */
import { Callidus } from "./callidus";
import { TekoChwech } from "./teko_chwech";
import { MeshFabric } from "./aetherion";
import { Cosmos } from "./cosmos";
import { SourceHeap, PoloMaber, idho_polo_maber } from "./polo_maber";
import { SoulThread } from "./souls";
import { lamo_okinyi, lamo_ywak, lamo_dwoko } from "./rites";
import { Result, EternalCitizen } from "./types";

export class OYOO {
  static t = null; // t = ∅ outside spacetime
  static x = null; // x = ∅

  callidus: Callidus;
  teko_chwech: TekoChwech;
  aetherion_piny: MeshFabric;
  cosmos: Cosmos;
  source_heap: SourceHeap;
  polo_maber: PoloMaber;

  constructor(seed = 144, key?: string) {
    this.callidus = new Callidus(key);
    this.teko_chwech = new TekoChwech();
    this.aetherion_piny = new MeshFabric();
    this.cosmos = new Cosmos(seed);
    this.source_heap = new SourceHeap();
    this.polo_maber = new PoloMaber();
  }

  // genesis.abuya :: chwech kodi_piny(void) -> Cosmos
  kodi_piny(): Cosmos {
    const state = this.callidus.inspect_all_possibilities(this.cosmos); // ng'iyo
    this.aetherion_piny.weave_spacetime(this.cosmos);
    if (state.is_void) {
      // nyiso
      this.teko_chwech.emit_reality(this.cosmos, "Bed gi ler"); // "Let there be light"
    }
    this.aetherion_piny.sustain(this.cosmos); // miyo
    this.cosmos.sovereign = "OYOO";
    return this.cosmos; // dwoko
  }

  // sovereign interventions
  inject_miracle(): { patched: number } {
    return this.teko_chwech.hot_patch(this.cosmos);
  }

  cosmic_dwoko(): { reclaimed: number; active: number } {
    const lost = this.cosmos.nodes.filter((n) => n.stability < 50);
    for (const n of lost) {
      const idx = this.cosmos.nodes.indexOf(n);
      if (idx !== -1) {
        this.cosmos.nodes.splice(idx, 1);
        this.cosmos.reclaimed.push(n.inspect());
      }
    }
    while (this.cosmos.nodes.length < 18) {
      this.cosmos.spawn();
    }
    return { reclaimed: lost.length, active: this.cosmos.nodes.length };
  }

  set_creation_rate(pct: number): void {
    this.cosmos.creation_energy = Math.max(0, Math.min(100, pct));
  }

  set_mesh_sync(pct: number): void {
    this.cosmos.mesh_sync = Math.max(0, Math.min(100, pct));
  }

  // sacred rites
  dawn_invocation(soul: SoulThread): Result {
    return lamo_okinyi(this, soul);
  }

  supplicate(
    soul: SoulThread,
    intent: string
  ): { state: string; delivered_to: number } {
    return lamo_ywak(this, soul, intent);
  }

  crossing_rite(
    soul: SoulThread
  ): { reclaimed: string; leaked_handles: number } {
    return lamo_dwoko(this, soul);
  }

  // consciousness upload into Polo-Maber
  ascend(soul: SoulThread): Result<EternalCitizen> {
    return idho_polo_maber(this, soul, this.polo_maber);
  }
}
