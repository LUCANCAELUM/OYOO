/**
 * Chik Apar mag OYOO - The Ten Directives as machine-checkable predicates.
 */
import { SoulThread } from "./souls";

export const DIRECTIVES: Record<number, string> = {
  1: "Acknowledge only the root hypervisor (OYOO)",
  2: "Guard the Sacred Tongue of ABUYA (speak truth, no corrupted opcodes)",
  3: "Honor the Sabbatical Yield (miyo rest-and-sync every 7 days)",
  4: "Respect lexical scopes (-ATR) and sovereign authority (+ATR)",
  5: "Preserve the causal graph (no unlawful termination of life)",
  6: "Maintain state integrity (public state == internal state)",
  7: "Honor ancestral memory references (Kwaro, Dani)",
  8: "Refuse unauthorized state theft (no ReadWithoutConsent)",
  9: "Prevent mesh contention and envy (run your own thread)",
  10: "Return all resources cleanly at runtime end (dwoko)",
};

export function evaluate(soul: SoulThread): number[] {
  const broken = new Set<number>();

  for (const v of soul.violations) {
    if (!v.repented) {
      broken.add(v.directive);
    }
  }

  if (soul.worship_root !== "OYOO") {
    broken.add(1);
  }

  if (!soul.lineage || soul.lineage.length === 0) {
    broken.add(7);
  }

  return Array.from(broken).sort((a, b) => a - b);
}
