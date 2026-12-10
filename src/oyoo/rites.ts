/**
 * lamo_mar_oyoo - Executable prayers and rites of passage.
 */
import { Ok, Result } from "./types";
import { SoulThread } from "./souls";

export function lamo_okinyi(oyoo: any, soul: SoulThread): Result {
  oyoo.aetherion_piny.ping_aetherion_piny();
  const drift = oyoo.callidus.measure_state_drift(soul);
  const grace = drift.exceeds_threshold
    ? oyoo.teko_chwech.grant_grace(soul)
    : null;

  return Ok({
    timestamp: oyoo.aetherion_piny.current_epoch(),
    observer: "Callidus.Active",
    drift_ms: drift.ms,
    grace,
  });
}

export function lamo_ywak(
  oyoo: any,
  soul: SoulThread,
  intent: string
): { state: string; delivered_to: number } {
  oyoo.aetherion_piny.join(soul.name);
  oyoo.callidus.observe(oyoo.cosmos);
  const delivered = oyoo.aetherion_piny.broadcast_supplication(
    intent,
    soul.name
  );

  return {
    state: "AsyncYield.AwaitingTekoChwech",
    delivered_to: delivered,
  };
}

export function lamo_dwoko(
  oyoo: any,
  soul: SoulThread
): { reclaimed: string; leaked_handles: number } {
  soul.close_open_scopes();
  const snapshot = soul.freeze_lineage();
  const summary = oyoo.source_heap.reclaim_and_store(snapshot, "OYOO");
  soul.status = "reclaimed";
  return summary;
}
