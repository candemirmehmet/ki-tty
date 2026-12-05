# 0021: Side-by-side content source, compiled to JSON, with deterministic checks

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-04; accepted 2026-12-05 |
| **Deciders** | Project owner, at gate 1 of plan 0001 (proposed by Claude, from Gemini's review and follow-up inputs) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none (changes the file layout proposed in ADR-0011) |

## Context and problem statement

ADR-0011 puts each module in one structure file plus one text file per language. That suits the
engine but not the reviewer: the parent checks every German line against its Turkish twin, and with
separate files the two drift apart unnoticed. Every story also has to pass rules that are easy to
break by hand: no "ß", no dashes, full Turkish letters, no cleverness praise, only the allowed family
names, a spoken form for every symbol, at least three channels before a Gipfel. Checking these with
a language model is slow and unreliable; most of them are plain text rules.

## Decision drivers

- The parent reviews German and Turkish side by side
- The engine reads simple, validated data (ADR-0011)
- Rule breaks are caught before a person spends time reviewing
- One schema for authors, compiler and engine, so they cannot drift apart
- No AI in the checks, as no AI at runtime (ADR-0002)

## Options considered

### Option A: Keep ADR-0011's layout, check by review only

- **Strongest argument for:** nothing to build; the engine reads what authors write.
- **Cost:** none up front.
- **Against:** German and Turkish sit in different files; every rule depends on a tired reviewer.

### Option B: Side-by-side source per module, compiled and checked

Authors edit `content/src/<moduleId>.yaml` with both languages together. A compile step validates it
against the schema in `src/schemas/story.ts`, runs the content checks of `docs/content/schema.md`
section 6, writes the structure and language JSON files the engine reads, and renders voice only for
changed lines.

- **Strongest argument for:** easy review, and rule breaks stop the build before review.
- **Cost:** a compiler and checker before the first story.
- **Against:** one more build step; YAML has its own pitfalls (indentation, "no" read as false).

### Option C: Option B, with a language model checking tone

- **Strongest argument for:** catches tone problems no word list sees.
- **Cost:** model calls on every change.
- **Against:** not repeatable, can be talked around by the text it checks, and the parent reads tone
  anyway at review gate 2.

## Decision

We use Option B, because it puts both languages in front of the reviewer and catches the
mechanical rules for free. The compiler and checker are written in TypeScript and import the
engine's schema, so there is one schema. Gemini proposed a Python checker; Python stays for the voice
and bundle tools. The engine still reads one structure file and one file per language, as ADR-0011
describes; only the source authors edit changes.

## Consequences

**Positive**
- German and Turkish reviewed together
- Thirteen rules enforced by code, not memory
- The engine's input is always valid

**Negative**
- The compiler and checker must exist before the first real story
- Authors need the compile step to see a change in the app

**Neutral**
- The banned word list is read from `docs/style-guide.md` section C5, so it is maintained once
- Each checker exception is listed in `docs/content/schema.md` section 6.1

## Revisit when

After three playtests logged in `docs/playtests/log.md`, or if the source format becomes harder to
edit than the JSON it replaces.

## Links

- ADR-0002, ADR-0008, ADR-0011, ADR-0015, ADR-0019
- `docs/content/schema.md`
- `docs/SPEC.md`, sections 11 and 14
- `docs/reviews/2026-12-04-gemini-inputs/` (source material) and `docs/reviews/2026-12-04-gemini-inputs-response.md`
