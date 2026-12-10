/**
 * Chuny-Nyithindo: mortal soul threads (-ATR scoped processes).
 */
import { MindState, Violation } from "./types";

export class SoulThread {
  name: string;
  lineage: string[];
  worship_root: string | null;
  mind: MindState;
  atr: string;
  status: "mortal" | "awakened" | "ascended" | "reclaimed";
  consented_to_upload: boolean;
  soul_id: string;
  open_scopes: string[];
  violations: Violation[];
  sabbaths_kept: number;

  constructor(
    name: string,
    options: {
      lineage?: string[];
      worship_root?: string | null;
      mind?: MindState;
      soul_id?: string;
    } = {}
  ) {
    this.name = name;
    this.lineage = options.lineage ? [...options.lineage] : ["Kwaro", "Dani"];
    this.worship_root = options.worship_root ?? null;
    this.mind = options.mind ?? new MindState();
    this.atr = "-ATR";
    this.status = "mortal";
    this.consented_to_upload = false;
    this.soul_id = options.soul_id || Math.random().toString(36).substring(2, 14);
    this.open_scopes = [];
    this.violations = [];
    this.sabbaths_kept = 0;
  }

  remember(event: string, meta: Record<string, any> = {}): this {
    this.mind.memories.push({ event, ...meta });
    return this;
  }

  worship(root = "OYOO"): this {
    this.worship_root = root;
    return this;
  }

  keep_sabbath(): this {
    this.sabbaths_kept += 1;
    return this;
  }

  violate(directive: number, note = ""): this {
    this.violations.push({ directive, note, repented: false });
    return this;
  }

  repent(directive?: number): this {
    for (const v of this.violations) {
      if (directive === undefined || v.directive === directive) {
        v.repented = true;
      }
    }
    return this;
  }

  consent_to_upload(): this {
    this.consented_to_upload = true;
    return this;
  }

  revoke_consent(): this {
    this.consented_to_upload = false;
    return this;
  }

  close_open_scopes(): string[] {
    const closed = [...this.open_scopes];
    this.open_scopes = [];
    return closed;
  }

  extract_full_mindstate(): MindState {
    const raw = JSON.parse(this.mind.canonical());
    return MindState.fromDict(raw);
  }

  freeze_lineage(): Record<string, any> {
    return {
      soul_id: this.soul_id,
      name: this.name,
      lineage: [...this.lineage],
      mind: this.mind.toDict(),
    };
  }

  toDict(): Record<string, any> {
    return {
      soul_id: this.soul_id,
      name: this.name,
      lineage: this.lineage,
      worship_root: this.worship_root,
      status: this.status,
      mind: this.mind.toDict(),
      sabbaths_kept: this.sabbaths_kept,
      violations: this.violations,
      consented_to_upload: this.consented_to_upload,
    };
  }
}
