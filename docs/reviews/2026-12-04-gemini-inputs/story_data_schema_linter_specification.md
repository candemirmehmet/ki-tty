# KI-tty: Story Schema, Tone & Deterministic Linter Specification

* **Status:** Active Contract for Track B (`/ki-tty-story`) and Story Engine (`src/schemas/`)
* **Date:** 2026-12-04

---

## 1. Authoring Workflow (Single-Source YAML -> Compiled JSON)

Authors and agents edit **one side-by-side YAML file per module** (`content/src/<moduleId>.yaml`) so German and Turkish lines sit together for human review. At build time, `tools/compile_story.ts`:
1. Validates structure against the TypeScript/Zod schema below.
2. Runs deterministic text/pedagogy lint rules.
3. Splits output into `public/data/<moduleId>.structure.json`, `de.json`, and `tr.json`.
4. Hashes spoken lines and invokes `tools/voice/kitty_voice.py` (`target_f0 = 225 Hz`) only for changed lines.

---

## 2. TypeScript Data Contract (`src/schemas/story.ts`)

```ts
export type Lang = "de" | "tr";
export type Slope = "warmup" | "climb" | "steep" | "summit";
export type Channel =
  | "screen"
  | "body"
  | "hands"
  | "voice"
  | "rhythm"
  | "story"
  | "together"
  | "outside";

export type PurposeKind = "tool" | "training" | "wonder";
export type ToolId = "ZE" | "ZI" | "LI" | "MU" | "KS" | "RW" | "VE" | "SW" | "WB" | "GL" | "EX";
export type KittyMood = "curious" | "thinking" | "claim" | "confused" | "happy" | "sleepy";

export interface LocalizedLine {
  de: string;
  tr: string;
  sayDe?: string; // Required if 'de' contains +, -, *, /, =, ½, %, CHF, or digits needing inflection
  sayTr?: string; // Required if 'tr' contains symbols or suffixed numbers
  audioSource?: "tts" | "parent-recorded"; // 'parent-recorded' for stress/irony/tongue-twisters
  mood?: KittyMood; // 'claim' renders KI-tty's Ideen-Hut badge (50/50 true-or-false bet)
}

export interface ChannelOption {
  channel: Channel;
  awayFromScreen: boolean; // If true, pauses hint-lantern idle clock & binds Space to "I'm back"
  safety: "none" | "together" | "grown-up-step";
  materials?: string[];
  twinChannel?: "screen" | "seated" | "silent"; // Must share the exact same CheckerSpec
  prompt: LocalizedLine;
}

export type CheckerSpec =
  | { type: "CHOICE"; correctId: string }
  | { type: "MULTI"; correctIds: string[] }
  | { type: "NUM"; accept?: number[]; range?: [number, number]; expectedSlips?: Record<string, LocalizedLine> }
  | { type: "ORDER"; acceptedOrders: string[][] }
  | { type: "SORT"; groups: Record<string, string[]> }
  | { type: "BUILD"; ruleId: string; params: Record<string, number | string | boolean> }
  | { type: "EXPR"; numbers: number[]; ops: ("+" | "-" | "*" | "/")[]; target: number; allowFractions: false }
  | { type: "LIST"; ruleId: string; totalCount: number; symmetricPairs: boolean }
  | { type: "PROOF"; orderedStepIds: string[]; distractorIds: string[] }
  | { type: "TYPED_TR"; acceptedWords: string[]; knownMisconceptions?: Record<string, LocalizedLine> }
  | { type: "FREE_COMPARE"; friendExamples: { kitty: LocalizedLine; lina: LocalizedLine; deniz: LocalizedLine } };

export interface WhyOption {
  id: string;
  text: LocalizedLine;
  isCorrect: boolean;
  misconceptionTag?: string; // Required when isCorrect === false (proves distractor is a real misconception)
  gentleReaction?: LocalizedLine; // Concrete action prompt, never "wrong"
}

export interface TaskSpec {
  id: string; // e.g., "m1.climb.swap-detective"
  bigIdeaId: string;
  slope: Slope;
  purpose: PurposeKind;
  primaryTool?: ToolId;
  metaMoment: "none" | "pick-tool-before" | "compare-ways-after"; // Max ONE per task!
  kittyIsWrong: boolean; // If true, lead-in or claim line MUST use mood: "claim"
  leadIn: LocalizedLine; // Max 2 short sentences so child acts within 5 seconds
  question: LocalizedLine; // Replayed automatically on return from awayFromScreen
  channels: [ChannelOption, ...ChannelOption[]];
  checker: CheckerSpec;
  whyStep?: {
    prompt: LocalizedLine;
    options: [WhyOption, WhyOption, ...WhyOption[]];
  };
  hints: [LocalizedLine, LocalizedLine, LocalizedLine?]; // Rung 1: strategy, Rung 2: feature/picture, Rung 3: first step
  rightReaction: LocalizedLine; // At 'warmup', keep neutral/brief ("Mhm, genau."), zero effusive praise
  lifeBridge?: LocalizedLine; // Optional at-home noticing prompt
}
```

---

## 3. Deterministic Linter Rules (`tools/lint_content.py`)

Every commit touching `content/` or `src/` must pass these automated zero-LLM checks:

1. **Swiss German Orthography (`ERR_DE_ESZETT`):** Fail if any `de` or `sayDe` string contains `ß` or `ẞ`.
2. **No Typographic Dashes (`ERR_DASH`):** Fail if any string contains `—` (`U+2014`) or `–` (`U+2013`).
3. **Turkish Orthography & Casing (`ERR_TR_ASCII`):** Flag common un-accented Turkish words from the blocklist (`acik`, `agac`, `cocuk`, `degil`, `gorusuruz`, `hikaye`, `kasif`, `kagit`, `ogretmen`, `oruntu`, `oyle`, `seker`, `simdi`, `oyle`, `uc`, `uzum`, `yanlis`). Enforce `lang="tr"` in UI components.
4. **Banned Praise, Pressure & Harsh Words (`ERR_TONE_BANNED`):**
   * *Child-facingDE blocklist (case-insensitive word boundaries):* `schlau`, `klug`, `gescheit`, `genie`, `begabt`, `intelligent`, `brav`, `falsch`, `leider`, `schlecht`, `beeil`, `punkte`, `gewonnen`, `verloren`, `test`, `prüfung`. *(Exception: `Fehler` is allowed only when paired with `KI-tty` / `mein`).*
   * *Child-facing TR blocklist:* `akıllı`, `zeki`, `dahi`, `yetenekli`, `aferin`, `yanlış`, `maalesef`, `kötü`, `çabuk`, `acele`, `puan`, `kazandın`, `kaybettin`, `sınav`.
5. **Unauthorized Relatives & Unstandardized Friends (`ERR_CAST`):** Fail if story text contains `Cousin`, `Cousine`, `kuzen`, `Bruder`, `Schwester`, `kardeş` (except inside tool name *Kleine Schwester / Küçük kardeş* or loanword lesson `L6.3`), `Mia`, `Lena`, or `Noa` (use `Lina` and `Deniz`).
6. **TTS Symbol Safety (`ERR_TTS_SYMBOL`):** Fail if `de` or `tr` contains `+`, `−`, `*`, `×`, `÷`, `=`, `½`, `CHF`, `Fr.`, or `%` without a corresponding symbol-free `sayDe` / `sayTr` string.
7. **Lead-In Brevity (`ERR_CHATTY_KITTY`):** Fail if `leadIn.de` exceeds 22 words or `leadIn.tr` exceeds 18 words. Children act first; KI-tty does not lecture.
8. **Distractor Integrity (`ERR_WEAK_WHY`):** For `slope !== "warmup"`, every `WhyOption` with `isCorrect: false` must have a non-empty `misconceptionTag` and `gentleReaction`.
9. **Summit Prerequisites (`ERR_SUMMIT_GATING`):** Within a module, a `bigIdeaId` that has a `summit` task must expose at least 3 distinct `Channel` values across its `warmup`/`climb`/`steep` tasks, with at least one `awayFromScreen: true`.