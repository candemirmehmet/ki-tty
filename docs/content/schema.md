# KI-tty content schema and content checks

Status: **accepted** with [ADR-0021](../adr/0021-content-source-format-and-checks.md) and
[ADR-0022](../adr/0022-static-scenarios-and-generated-practice.md) (owner, 2026-12-05)
Last updated: 2026-12-06

The contract between authors (people and agents) and the story engine: what a task looks like in
data, which answer checkers exist, and which deterministic checks run before any person reviews a
story. Built on Gemini's follow-up input
([story_data_schema_linter_specification.md](../reviews/2026-12-04-gemini-inputs/story_data_schema_linter_specification.md)),
fitted to [SPEC.md](../SPEC.md) v0.5. Where they differ, the spec wins; the differences are listed in
[the response](../reviews/2026-12-04-gemini-inputs-response.md).

## 1. Authoring flow

1. Authors edit **one source file per module**, `content/src/<moduleId>.yaml`, German and Turkish
   side by side so a reviewer sees both at once.
2. `tools/content/compile` validates every file against the schema (section 3), runs the content
   checks (section 6) and stops on any error.
3. It writes `public/data/<moduleId>.structure.json`, `<moduleId>.de.json` and `<moduleId>.tr.json`;
   the engine reads only these.
4. It hashes each spoken line and asks `tools/voice/` to render only lines that changed, at the
   project pitch (230 Hz by default, SPEC section 7).

The schema lives once, in `src/schemas/story.ts`, and both the engine and the compiler import it, so
data and engine cannot drift apart.

## 2. Two kinds of content

| | Scenario | Practice generator |
|---|---|---|
| What it is | One fixed task, written in full | A recipe for endless items of one kind, linked to a big idea |
| Numbers | Fixed | Drawn per item under constraints, from a level band |
| Spoken lines | Written and recorded, may contain numbers | Written and recorded **without numbers** (ADR-0022) |
| Review (ADR-0015) | Line by line | Spoken lines line by line; templates, bands and a fixed sample of draws read by the parent; every draw path tested at compile time |
| Used for | Opener, first meeting, discovery | Weg reviews, repeats, practice rounds |

Both compile into the same task shape (section 3), so the engine has one runner. Every entry in a
source file carries `kind: scenario` or `kind: practice`, and every module `review: draft |
approved`; a production build leaves out draft modules. A line that needs a native check carries
`nativeCheck: true`; the text "[CHECK]" never reaches the compiled JSON.

## 3. Task shape

Internal ids are English; the child sees the German and Turkish names.

| Internal id | DE | TR | Catalogue code |
|---|---|---|---|
| `warmup` | Weg | yol | W |
| `climb` | Hügel | tepe | C |
| `steep` | Berg | dağ | S |
| `summit` | Gipfel | zirve | Su |

**Source of truth:** [`src/schemas/story.ts`](../../src/schemas/story.ts) (Zod; the TypeScript
types are inferred from it). Every object is strict: an unknown or misspelled key is an error, never
silently dropped. The one open object is a widget's `props`, which holds layout only and never
child-facing text. Summary:

| Object | Fields |
|---|---|
| `Line` | `de`, `tr` (both non-empty); optional `sayDe`, `sayTr` (spoken form, required by rule 6 for symbols), `mood`, `claim` (claim frame), `audio` (`tts` or `parent`), `nativeCheck` |
| `ChannelOption` | `channel`, `awayFromScreen` (pauses the hint lantern), `safety`, `materials`, `twin` (`screen`, `seated`, `silent`), `prompt` |
| `Task` | `id`, `module`, `bigIdea`, `level`, `purpose`, `tool`, `production`, `metaMoment` (one value), `bubble` (KI-tty's spoken line), `card` (the quiet task card), `channels` (at least one), `reportBack`, `hints` (two or three: strategy, picture, first step), `steps` (at least one), `callbackTo`, `lifeBridge` |
| Scene step | `kind: scene`, `lines`, optional widget; no check, no reactions |
| Answer step | `kind` (do, compare, predict, try, decide, react, create, reflect), `widget`, `props`, optional per-step `bubble` and `card`, `options` (CHOICE and MULTI only), `check`, `expectedSlips`, `rightReaction`, `gentleReaction`, `kittyWrong` |
| Why step | `kind: why`, `widget`, `prompt`, `options` (two or more `WhyOption`, exactly one correct), `rightReaction`, `gentleReaction` |
| `AnswerOption` | `id` (unique in the step), `text: Line`. A CHOICE or MULTI check's correct ids must be option ids |
| `WhyOption` | `id`, `text`, `correct`, `misconception` (required on a wrong reason above warmup, rule 8), `reaction` |

A **scene-only task** (an opener) may leave out `card` and `hints`; any task with an answer step
needs both. ORDER, SORT and PROOF will get typed answer cards the same way (`options` with id rules)
when the plan that adds their checkers is written; until then their card texts have no typed place.

**Steps.** A task may chain several answers (M1-B2: a number, then an order, then a choice, then
why). The compiled task then holds an ordered list of `steps`, each with its own widget and check;
level, purpose, hints, meta moment and a practice item's draw are shared by all steps. A step names
its interaction widget (`widget: swap-cards`); a task that uses existing widgets and checkers needs
no code.

**Clarified at gate 2 of plan 0001 (owner, 2026-12-05):**

- Every step carries its own `rightReaction`, `gentleReaction` (the fallback for an answer that is
  neither right nor an expected slip, never "wrong") and `expectedSlips`.
- The why step is a step (`kind: why`) rather than the task-level `why` field.
- A **scene-only** task (an opener) has no check, hints or reactions; it has lines and a "Weiter".
- A step where KI-tty is deliberately wrong carries `kittyWrong: true`; rule 12 (`CLAIM`) reads it.
- A practice item that draws a set of cards (as `m1.swap-or-not` does) uses a small named generator,
  so the expression language stays numbers and true or false.
- The device stores one `met` flag per scenario (yes or no, never a count, never shown), so a
  scenario plays as written once and later repeats come from practice.
- `npm run build` includes draft modules with a badge; `npm run build:release` leaves them out and
  is the build she uses.
- Test-only generators and fixtures live under `tests/`, never in the shipped app. One exception:
  `fixture-pairs` sits in the shipped registry, because plan 0001 proves "one file and one registry
  line" on the real registry (task 0009); an entry in `content/src/` may not name a `fixture-*`
  generator (task 0010).

## 4. Practice generators

```yaml
- kind: practice
  id: m1.swap-or-not
  bigIdea: m1.swap
  widget: swap-cards
  checker: MULTI
  params:
    op: { oneOf: [plus, times, minus, divide] }
    a:  { int: band.a }
    b:  { int: band.b }
  bands:                       # ranges widen as she climbs
    warmup: { a: [2, 12], b: [2, 12] }
    climb:  { a: [2, 20], b: [2, 20] }
  constraints:
    - a != b
    - op != divide or whole(a / b)
    - op != times or a * b <= 100
  derive:
    keeps: op == plus or op == times
  card:  { de: "... {a} ... {b} ...", tr: "... {a:acc} ... {b:dat} ..." }
  slips: [ ... ]               # expressions over the draw, each with its own reaction
  hints: [ ..., ..., ... ]
```

- **Parameters:** a whole number in a band's range, a choice from a list, or a pick from a **named
  verified set** (`content/sets/`, with the verifier that produced it; the compiler re-runs it).
- **Verified sets** are JSON files, `content/sets/<name>.json` holding `{ verifier, entries }`; the
  set's name is its file name. A set holds **one kind**: all whole numbers, or all non-empty lists
  of whole numbers. No words. Lists are part of the draw but not visible to expressions.
- **Derived values** see the parameters only and must be a **whole number or yes/no**; a fraction
  is an error naming the entry, band, seed and value (write `whole(...)` or a constraint instead).
- **Seeds** are whole numbers from 0 to 2^32 - 1 (Mulberry32, `src/practice/random.ts`). A draw
  that meets no constraint in 10,000 attempts is an error listing every constraint's rejections.
- **Constraints and derived values** are expressions over the parameters (`+ - * / %`,
  comparisons, `and`, `or`, `not`, `whole`, `carry`, `abs`, `min`, `max`), read by a small
  evaluator. No `eval`, no functions in data.
- **Everything that depends on the numbers is derived:** answer, checker parameters, expected
  slips, KI-tty's claim, why options, hints. A draw is rejected if a slip equals the answer or
  another slip.
- **Extendable:** a new practice type is a new entry. What the expressions cannot say (dice, a
  solver-verified set) goes in a small named generator, `src/practice/generators/<name>.ts`,
  registered in one list and referenced by name; the engine does not change. Widening a range is
  editing a band.
- **Seeded:** the same generator, band and seed always give the same item, so "show me what she
  saw" and tests can reproduce it. The device keeps the last few draws per generator (never shown)
  and avoids repeating them.
- **Numbers in text:** `{a}` writes the digits; `{a:word.m}` and `{a:word.f}` the German word by
  gender (ein, eine); `{a:acc}`, `{a:dat}`, `{a:loc}`, `{a:abl}` the Turkish suffix after a number,
  by the spoken word's last vowel and sound (7'yi, 4'e, 6'ya, 3'ten), checked once against a 0 to
  100 table by a native speaker.
- **Spoken lines** of a practice generator (bubble, reactions, hints) contain no number
  placeholders (ADR-0022); numbers sit on the card and in pictures.
- **Test draws:** the compiler draws at least 1,000 items per generator and band with fixed seeds
  and runs every check of section 6 on each. A generator that cannot meet its constraints, or can
  produce a bad line, fails the build and names the seed.

### 4.1 Expression language

What constraints and derived values may say (`src/engine/expr/`, task 0003):

- **Values:** whole numbers (`0`, `12`), parameters, and symbols (bare words from `oneOf`, such as
  `plus`). No decimals, no unary minus (write `0 - a`), no `true` or `false`.
- **Precedence**, lowest first: `or`, `and`, `not`, comparisons, `+ -`, `* / %`, then function
  calls and parentheses. Operators of one level group from the left.
- **One comparison per level:** `a < b < c` is refused; write `a < b and b < c`.
- **Division is exact:** `7 / 2` is seven halves, never 3. Ask `whole(a / b)` whether it divides.
- **`%`** works on whole numbers and keeps the sign of the left side: `(3 - 10) % 3` is -1.
- **`and` and `or` stop early:** `b == 0 or whole(a / b)` never divides by zero. The compiler
  still checks names and types on both sides (task 0008).
- **Static types** (task 0008): a parameter whose `oneOf` lists only numbers is a number, one that
  lists only words is a symbol, and a list mixing both is an error. Values from a verified set are
  numbers. Names a named generator outputs are accepted as they are; `derive` names are checked like
  parameters.
- **Functions**, each with a fixed number of arguments: `whole(x)`, `carry(a, b)` (true when adding
  a and b carries in any column), `abs(x)`, `min(x, y)`, `max(x, y)`.
- **Symbols** can only be compared (`op == plus`); an expression whose result is a bare symbol is
  an error. A parameter must not be named like a symbol of the same module (task 0008).
- **Limits:** every value stays within the safe integer range, otherwise the error is
  `too-large`; an expression has at most 256 operators (task 0008).
- **Errors** have a kind (`syntax`, `unknown-name`, `unknown-function`, `argument-count`, `type`,
  `division-by-zero`, `too-large`) and the position in the expression.

## 5. Answer checkers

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
| `EXPR` | Builds a calculation from number tiles | Section 5.1 |
| `LIST` | Adds solutions to a list | Each row valid, doubles removed (with "same if swapped" rules), compared with the full set |
| `PROOF` | Arranges statement cards | The needed cards in order; distractor cards left out |
| `TYPED_TR` | Types a Turkish word | Section 5.2 |
| `MYWAY` | Types or draws her own explanation | Not checked; kept on the device for her Gipfelbuch and the weekly letter |
| `COMPARE` | After committing, sees other correct ways (KI-tty's, Lina's, Deniz's) | Not ranked; she marks "like mine" or "new to me" |

The why step (`why` in the task) is the choose-why format: one correct reason, the others real
misconceptions.

### 5.1 EXPR rules

Every number tile is used exactly once, and **an operation sits between every two tiles**: tiles
cannot be glued into new numbers, so 2, 2, 2, 2 cannot become 22 + 2. **Every intermediate result is
a whole number**: division only where it comes out exactly. 3, 3, 8, 8 therefore has no solution
here and is not used. Each EXPR task card says both rules in words. If she finds a glued answer
anyway, the reaction treats it as a discovery about the rules, not a mistake.

```ts
{ type: "EXPR"; numbers: number[]; ops: ("+" | "-" | "×" | ":")[]; target: number }
```

### 5.2 TYPED_TR rules

Both her answer and the accepted words are compared after `toLocaleLowerCase("tr-TR")`, so "I"
becomes "ı" and "İ" becomes "i"; plain lower-casing would turn "IŞIK" into "işik". An answer that
matches only once the Turkish letters are removed (sira for sıra) gets a gentle nudge about the
missing letter, never "wrong": in Turkish it is a different word. Every Turkish text element carries
`lang="tr"`.

## 6. Content checks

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
| 13 | `SPOKEN_NUMBER` | error | A number placeholder in a spoken line of a practice generator (ADR-0022) |

### 6.1 Allowed exceptions

- **TONE:** KI-tty may own her own slip ("Mein Fehler!", "Benim hatam!"); "Fair-Test" in the X1
  module name; "aferin" is a warning, not an error, because C5 says "sparingly".
- **CAST:** inside the tool name *Kleine Schwester / Küçük kardeş* (KS), and in a language task that
  is about the word itself.

Each exception is written in the checker with this file as its reason. A new exception needs a line
here first.

## 7. What this file does not decide

Which voices KI-tty uses (ADR-0019, SPEC open decision 3).
