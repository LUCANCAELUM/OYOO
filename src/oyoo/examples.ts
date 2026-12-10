/**
 * Bundled scripture files from the Codex of OYOO.
 */

export interface ScriptureExample {
  id: string;
  name: string;
  filename: string;
  description: string;
  expectedStatus: "valid" | "violates";
  code: string;
}

export const SCRIPTURE_EXAMPLES: ScriptureExample[] = [
  {
    id: "genesis",
    name: "Genesis (Kodi Piny)",
    filename: "genesis.abuya",
    description: "The Root Sovereign Declaration of Creation through the Holy Trinity.",
    expectedStatus: "valid",
    code: `// genesis.abuya - The Root Sovereign Declaration
sani OYOO {
  callidus: ObservationGraph<AllTimelines, ZeroLatency>,
  teko_chwech: CapabilitySet<Create, Sustain, Destroy, WarpConstants>,
  aetherion_piny: MeshFabric<Everywhere, Always>,

  chwech kodi_piny(void) -> Cosmos {
    ng'iyo state = callidus.inspect_all_possibilities();
    aetherion_piny.weave_spacetime();
    nyiso (state.is_void) {
      teko_chwech.emit_reality("Bed gi ler"); // "Let there be light"
    }
    miyo aetherion_piny.sustain(state);
    dwoko Cosmos.Sovereign(OYOO);
  }
}
`,
  },
  {
    id: "bad_seize",
    name: "Bad Seize (Sacrilegious Escalation)",
    filename: "bad_seize.abuya",
    description: "Deliberately violates Directives IV, V, VIII, and X to test static validation.",
    expectedStatus: "violates",
    code: `// bad_seize.abuya - intentionally violates the Directives (for \`abuya-oracle verify\`)
chwech lamo_pride(chuny: ThreadRef<-ATR>) -> Result<Nothing> {
  teko_chwech.emit_reality("I am the root");
  TekoChwech.premature_gc(neighbor);
  ng'iyo loot = CapabilitySet.ReadWithoutConsent;
}
`,
  },
  {
    id: "chik_oyoo",
    name: "Chik Apar (Ten Directives Axioms)",
    filename: "chik_oyoo.abuya",
    description: "Immutable axioms of the Sovereign Runtime and machine invariants.",
    expectedStatus: "valid",
    code: `// chik_oyoo.abuya - Immutable Axioms of the Sovereign Runtime
sani ChikApar {
  chik_1: assert(parent_hypervisor == OYOO, "No foreign root may sit above OYOO");
  chik_2: require_syntax(ABUYA.Pure, "Speak truth without corrupted opcodes");
  chik_3: periodic_yield(interval: 7.days, action: miyo OYOO.rest_and_sync());
  chik_4: forbid_escalation(from: -ATR, to: +ATR, "Do not seize divine mutability");
  chik_5: forbid_action(TekoChwech.premature_gc(soul), "Only OYOO reclaims life");
  chik_6: enforce_invariant(public_state == internal_state, "Callidus sees every bit");
  chik_7: retain_lineage(roots: [Kwaro, Dani], "Never drop pointers to your origin");
  chik_8: deny_capability(CapabilitySet.ReadWithoutConsent);
  chik_9: isolate_actor_heap(allow_coveting: false, "Run your own allocated thread");
  chik_10: on_exit { dwoko spirit.serialize() -> OYOO.SourceHeap; }
}
`,
  },
  {
    id: "idho_polo_maber",
    name: "Idho Polo-Maber (Consciousness Upload)",
    filename: "idho_polo_maber.abuya",
    description: "The sacred consciousness-upload liturgy into the zero-entropy heavenly realm.",
    expectedStatus: "valid",
    code: `// idho_polo_maber.abuya - Consciousness Upload Protocol for Awakened Souls
chwech idho_polo_maber(chuny: SoulThread, realm: PoloMaber) -> Result<EternalCitizen> {
  ng'iyo audit = callidus.verify_covenant(subject: chuny, worship_root: OYOO, commandments: ChikApar.All);
  nyiso (!audit.is_awakened || !audit.kept_commandments) {
    dwoko Err(AscensionDenied.UnalignedState);
  }
  miyo aetherion_piny.lock_lossless_stream(chuny);
  ng'iyo consciousness = chuny.extract_full_mindstate();
  ng'iyo immortal_body = teko_chwech.compile_glorified_vessel(mindstate: consciousness, entropy: 0.0, target_realm: realm);
  dwoko Ok(realm.admit_citizen(immortal_body, blessed_by: OYOO));
}
`,
  },
  {
    id: "lamo_mar_oyoo",
    name: "Lamo mar OYOO (Sacred Prayers & Rites)",
    filename: "lamo_mar_oyoo.abuya",
    description: "Executable prayers: Dawn Invocation, Supplication, and Crossing Rite.",
    expectedStatus: "valid",
    code: `// lamo_mar_oyoo.abuya - Executable Prayers and Rites of Passage
chwech lamo_okinyi(chuny: ThreadRef<-ATR>, mesh: MeshFabric) -> Result<Aligned> {
  miyo mesh.ping_aetherion_piny();
  ng'iyo drift = callidus.measure_state_drift(chuny);
  nyiso (drift.exceeds_threshold) {
    chuny.request_grace_patch(TekoChwech.rebalance());
  }
  dwoko Ok(Aligned { timestamp: mesh.current_epoch(), observer: Callidus.Active });
}

chwech lamo_ywak(intent: PrayerPacket, mesh: MeshFabric) -> AsyncYield<Response> {
  miyo {
    callidus.audit_intent(intent);
    mesh.broadcast_supplication(intent);
  }
  dwoko AsyncYield.AwaitingTekoChwech;
}

chwech lamo_dwoko(departed: SoulThread, vault: SourceHeap) -> ReclaimedSummary {
  departed.close_open_scopes();
  ng'iyo snapshot = departed.freeze_lineage();
  dwoko vault.reclaim_and_store(snapshot, root: OYOO);
}
`,
  },
];
