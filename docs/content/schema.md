# KI-tty content schema and content checks

Status: **proposed** with [ADR-0021](../adr/0021-content-source-format-and-checks.md)
Last updated: 2026-12-04

The contract between authors (people and agents) and the story engine: what a task looks like in
data, which answer checkers exist, and which deterministic checks run before any person reviews a
story. Built on Gemini's follow-up input
([story_data_schema_linter_specification.md](../reviews/2026-12-04-gemini-inputs/story_data_schema_linter_specification.md)),
fitted to [SPEC.md](../SPEC.md) v0.5. Where they differ, the spec wins; the differences are listed in
[the response](../reviews/2026-12-04-gemini-inputs-response.md).

## 1. Authoring flow

1. Authors edit **one source file per module**, `content/src/<moduleId>.yaml`, German and Turkish
   side by side so a reviewer sees both at once.
2. `tools/content/compile` validates every file against the schema (section 2), runs the content
   checks (section 4) and stops on any error.
3. It writes `public/data/<moduleId>.structure.json`, `<moduleId>.de.json` and `<moduleId>.tr.json`;
   the engine reads only these.
4. It hashes each spoken line and asks `tools/voice/` to render only lines that changed, at the
   project pitch (230 Hz by default, SPEC section 7).

The schema lives once, in `src/schemas/story.ts`, and both the engine and the compiler import it, so
data and engine cannot drift apart.

## 2. Task shape

Internal ids are English; the child sees the German and Turkish names.

| Internal id | DE | TR | Catalogue code |
|---|---|---|---|
| `warmup` | Weg | yol | W |
| `climb` | Hügel | tepe | C |
| `steep` | Berg | dağ | S |
| `summit` | Gipfel | zirve | Su |

```ts
export type Lang = "de" | "tr";
export type Level = "warmup" | "climb" | "steep" | "summit";
export type Channel = "screen" | "body" | "hands" | "voice" | "rhythm" | "story" | "together" | "outside";
export type Purpose = "werkzeug" | "training" | "staunen";
// All 13 tools of content/strategy-toolbox.md. Version 1 uses the first 7 (SPEC section 18).
export type ToolId = "ZE" | "ZI" | "LI" | "MU" | "KS" | "RW" | "VE"
                   | "SW" | "AU" | "RP" | "WB" | "GL" | "EX";
export type Mood = "curious" | "thinking" | "confused" | "happy" | "proud" | "sleepy";
export type MetaMoment = "none" | "tool-pick" | "compare" | "steepness"; // one per task at most

export interface Line {
  de: string;
  tr: string;
  sayDe?: string;    // spoken form; required when de has a symbol or a number to inflect (rule 6)
  sayTr?: string;
  mood?: Mood;
  claim?: boolean;   // KI-tty's deliberate claim: shown in the claim frame (detective hat)
  audio?: "tts" | "parent"; // "parent": a family recording for stress, irony, tongue twisters
}

export interface ChannelOption {
  channel: Channel;
  awayFromScreen: boolean;  // true pauses the hint lantern; Space means "Ich bin zurück" / "Döndüm"
  safety: "none" | "together" | "grown-up";
  materials?: string[];
  twin?: "screen" | "seated" | "silent"; // same question, same checker as the option it twins
  prompt: Line;
}

export interface WhyOption {
  id: string;
  text: Line;
  correct: boolean;
  misconception?: string; // required on a wrong reason above warmup: the real idea it stands for
  reaction?: Line;        // a concrete next step, never "wrong"
}

export interface Task {
  id: string;               // "m1.climb.swap-detective"
  module: string;           // catalogue id: "M1", "D1", "L1"
  bigIdea: string;
  level: Level;
  purpose: Purpose;
  tool?: ToolId;
  production: boolean;      // she makes something: a rule, a problem, a story, a design
  metaMoment: MetaMoment;
  bubble: Line;             // KI-tty's short spoken line (rule 7)
  card: Line;               // the quiet task card; replayed on return from an away task
  channels: [ChannelOption, ...ChannelOption[]];
  reportBack?: Line;        // what she brings back from an away task, checkable by `check`
  check: Check;
  expectedSlips?: { answer: string; reaction: Line }[];
  why?: { prompt: Line; options: [WhyOption, WhyOption, ...WhyOption[]] };
  hints: [Line, Line, Line?]; // strategy, picture, first step; never the answer
  rightReaction: Line;        // at warmup brief and plain ("Mhm, genau.")
  callbackTo?: string;        // an earlier task or creation this one returns to
  lifeBridge?: Line;          // optional "where you will meet this at home"
}
```

## 3. Answer checkers

A fixed library written once in code; every new task is data only. Rule-based, never AI.

| Type | She does | The app checks |
|---|---|---|
| `NUM` | Types a number | An exact value, a range, or consistency with her own earlier inputs (Fermi questions) |
| `CHOICE` | Picks one card | One correct id |
| `MULTI` | Picks every card that fits | The exact set |
| `ORDER` | Arranges cards | One of the accepted orders |
| `SORT` | Drags cards into groups | Each card in its group |
| `BUILD` | Places coins, tiles, clock hands | A named property (coin sum, count, balance, time shown), not one picture |
| `GRID` | Fills a grid or shape | A named rule (all different in rows and columns, equal line sums) |
| `EXPR` | Builds a calculation from number tiles | Section 3.1 |
| `LIST` | Adds solutions to a list | Each row valid, doubles removed (with "same if swapped" rules), compared with the full set |
| `PROOF` | Arranges statement cards | The needed cards in order; distractor cards left out |
| `TYPED_TR` | Types a Turkish word | Section 3.2 |
| `MYWAY` | Types or draws her own explanation | Not checked; kept on the device for her Gipfelbuch and the weekly letter |
| `COMPARE` | After committing, sees other correct ways (KI-tty's, Lina's, Deniz's) | Not ranked; she marks "like mine" or "new to me" |

The why step (`why` in the task) is the choose-why format: one correct reason, the others real
misconceptions.

### 3.1 EXPR rules

Every number tile is used exactly once, and **an operation sits between every two tiles**: tiles
cannot be glued into new numbers, so 2, 2, 2, 2 cannot become 22 + 2. **Every intermediate result is
a whole number**: division only where it comes out exactly. 3, 3, 8, 8 therefore has no solution
here and is not used. Each EXPR task card says both rules in words. If she finds a glued answer
anyway, the reaction treats it as a discovery about the rules, not a mistake.

```ts
{ type: "EXPR"; numbers: number[]; ops: ("+" | "-" | "×" | ":")[]; target: number }
```

### 3.2 TYPED_TR rules

Both her answer and the accepted words are compared after `toLocaleLowerCase("tr-TR")`, so "I"
becomes "ı" and "İ" becomes "i"; plain lower-casing would turn "IŞIK" into "işik". An answer that
matches only once the Turkish letters are removed (sira for sıra) gets a gentle nudge about the
missing letter, never "wrong": in Turkish it is a different word. Every Turkish text element carries
`lang="tr"`.

## 4. Content checks

`tools/content/compile` runs these on every source file. No language model is involved. An
**error** stops the build; a **warning** goes to the human reviewer.

| # | Code | Kind | Rule |
|---|---|---|---|
| 1 | `DE_ESZETT` | error | "ß" or "ẞ" in any German text |
| 2 | `DASH` | error | An em or en dash anywhere |
| 3 | `TR_ASCII` | error | A Turkish word written without its letters, from a blocklist (acik, agac, cocuk, degil, gorusuruz, hikaye, kagit, kasif, ogretmen, oruntu, oyle, seker, simdi, uzum, yanlis and more) |
| 4 | `TONE` | error | A word from the avoid table of [style-guide.md](../style-guide.md) section C5, matched as a whole word in child-facing text. The checker reads that table, so the list exists once |
| 5 | `CAST` | error | A relative or name outside the family rule (SPEC section 9): Cousin, Cousine, kuzen, Bruder, Schwester, Geschwister, kardeş, ağabey, abla, Onkel, Tante, amca, dayı, teyze, hala, Oma, Opa, Grosi, Grossvater, anneanne, and friend names other than Lina, Deniz and the owner's list of real friends |
| 6 | `TTS_SYMBOL` | error | A symbol (+, −, ×, :, =, ½, %, CHF, Fr.) in a spoken line without a `sayDe` or `sayTr` |
| 7 | `LONG_BUBBLE` | warning, error | KI-tty's `bubble` at warmup or climb: warning above 10 German or 8 Turkish words (SPEC section 5, rule 2); error above 22 or 18 words at any level |
| 8 | `WEAK_WHY` | error | Above warmup, a wrong why reason without `misconception` and `reaction` |
| 9 | `SUMMIT_GATE` | error | A big idea with a summit task whose earlier tasks use fewer than 3 channels, none away from the screen, or none with `production: true` |
| 10 | `TWIN` | error | An away option without a seated or silent twin, or a twin with a different checker |
| 11 | `META` | error | More than one meta moment in a task (the type allows only one; this catches hand-edited JSON) |
| 12 | `CLAIM` | error | A task where KI-tty is deliberately wrong whose claim line is not marked `claim: true` |

### 4.1 Allowed exceptions

- **TONE:** KI-tty may own her own slip ("Mein Fehler!", "Benim hatam!"); "Fair-Test" in the X1
  module name; "aferin" is a warning, not an error, because C5 says "sparingly".
- **CAST:** inside the tool name *Kleine Schwester / Küçük kardeş* (KS), and in a language task that
  is about the word itself.

Each exception is written in the checker with this file as its reason. A new exception needs a line
here first.

## 5. What this file does not decide

Which voices KI-tty uses (ADR-0019, SPEC open decision 3).
