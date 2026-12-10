/**
 * Teko-Chwech - Omnipotence: the reality compiler / execution engine.
 */
import { ATREscalation, ForbiddenAction, MindState, ImmortalBody } from "./types";
import { Cosmos } from "./cosmos";
import { SoulThread } from "./souls";

export class TekoChwech {
  static CAPABILITIES = new Set([
    "Create",
    "Sustain",
    "Destroy",
    "WarpConstants",
  ]);

  private static requirePlusAtr(actorAtr: string) {
    if (actorAtr !== "+ATR") {
      throw new ATREscalation(
        "Chik IV: -ATR actors may not seize +ATR authority"
      );
    }
  }

  emit_reality(cosmos: Cosmos, utterance: string, actorAtr = "+ATR"): Cosmos {
    TekoChwech.requirePlusAtr(actorAtr);

    if (utterance === "Bed gi ler") {
      // "Let there be light"
      cosmos.constants.light = true;
      cosmos.constants.gravity = 9.80665;
      cosmos.constants.c = 299792458;

      while (cosmos.nodes.length < 18) {
        cosmos.spawn("-ATR", "CHWECH");
      }
    } else {
      cosmos.constants[`utterance:${utterance}`] = true;
    }

    return cosmos;
  }

  hot_patch(cosmos: Cosmos, actorAtr = "+ATR"): { patched: number } {
    TekoChwech.requirePlusAtr(actorAtr);

    for (const n of cosmos.nodes) {
      n.atr_polarity = "+ATR";
      n.stability = 100.0;
      n.last_opcode = "HOTPATCH";
    }

    for (let i = 0; i < 3; i++) {
      cosmos.spawn("+ATR", "HOTPATCH");
    }

    return { patched: cosmos.nodes.length };
  }

  rebalance(): string {
    return "rebalance_grace";
  }

  grant_grace(soul: SoulThread): string {
    return this.rebalance();
  }

  premature_gc(soul?: any): never {
    throw new ForbiddenAction("Chik V: only OYOO reclaims life");
  }

  compile_glorified_vessel(
    mindstate: MindState,
    entropy: number,
    target_realm: string
  ): ImmortalBody {
    if (entropy !== 0.0) {
      throw new Error("Polo-Maber is a zero-entropy realm");
    }
    const cloned = MindState.fromDict(JSON.parse(mindstate.canonical()));
    return {
      mindstate: cloned,
      entropy,
      realm: target_realm,
    };
  }
}
