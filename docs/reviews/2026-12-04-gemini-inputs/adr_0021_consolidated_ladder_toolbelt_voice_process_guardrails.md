# 0021: Consolidated challenge ladder, core toolbelt, voice pitch, and context hygiene

| | |
|---|---|
| **Status** | proposed (ready for owner sign-off) |
| **Date** | 2026-12-04 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | ADR-0020 (draft); amends ADR-0017 (pipeline) and ADR-0019 (voice pitch) |

## Context and problem statement

Fifteen expert and simulated-panel proposals expanded the repository to ~235,000 words across 48
files. While the pedagogical insights are strong, three critical risks emerged during independent
review:
1. **Context collapse for AI agents:** Coding agents reading 15 overlapping proposal files face
   contradictions (e.g., `SPEC.md` v0.3 vs. synthesis; saved voice notes vs. RAM-only mic; two
   competing strategy lists; unpurged cousin/friend names).
2. **Metacognitive suffocation for the child:** Stacking energy checks, *Boxenfunk* 4-step calls,
   tool pickers, confidence checks, *Why* menus, friend comparisons, and steepness ratings on single
   tasks creates exhausting UI friction.
3. **Technical & safety defects in drafts:** `ADR-0019` set KI-tty's pitch target to `300 Hz` (which
   causes chipmunk vowel distortion in Turkish); the hint lantern's 1-to-2-minute inactivity clock
   misfires during away-from-screen tasks; `M1-Su` (`3, 3, 8, 8 -> 24`) requires fraction division
   violating `M7`; and `S4.5` incubated mouldy bread at home.

## Options considered

### Option A: Keep all 15 proposals active and build all 37+ modules sequentially
* **For:** Nothing is cut or deferred.
* **Against:** Massive review bottleneck (~160 `[CHECK]` items), agent confusion from conflicting
  specs, and months of delay before real playtesting with the child.

### Option B: Consolidate into `SPEC.md` v1.0 + `CONTENT_SPEC.md`, archive drafts, cap rituals, and ship a 3-thread Vertical Slice
* **For:** Clean ~300-line context for coding agents, deterministic zero-token linting, safe voice
  and science defaults, and a playable multi-level prototype within days.
* **Against:** Defers 4 advanced strategy tools and ~30 modules until after v1 playtesting.

## Decision

We adopt **Option B**:

1. **Single Source of Truth & Archiving:** `docs/SPEC.md` (v1.0) and `docs/CONTENT_SPEC.md` become
   the sole active specifications. All `docs/proposals/*.md` brainstorming files move to
   `docs/archive/` so coding agents ignore them unless explicitly directed.
2. **Four-Level Child-Steered Ladder:** `Weg / yol`, `Hügel / tepe`, `Berg / dağ`, `Gipfel / zirve`,
   tracked per subject (written Turkish stays gentle). Warm-up is always skippable.
3. **Strict Metacognitive Cap:** Maximum **one** meta-moment per problem (`pick-tool-before` OR
   `compare-ways-after`, never both), hill rating at most once per session, and zero fake *"I have
   drawn it"* gates.
4. **Core Toolbelt (7 Tools in v1):** Launch with `ZE`, `ZI`, `LI`, `MU`, `KS`, `RW`, `VE`; defer
   `SW`, `WB`, `GL`, `EX` to Block 2. Drop the competing 12-strategy list from `real-world-missions`
   and rename Science `X2` to *Messkoffer*.
5. **Voice Pitch Amendment (`ADR-0019`):** Change target $F_0$ from `300 Hz` to **220–235 Hz** and
   prefer native female Turkish (`Yelda`) with minimal pitch shift so Turkish vowel harmony remains
   clear and natural.
6. **Engine & Safety Fixes:** Pause the hint-lantern inactivity timer whenever `awayFromScreen` is
   `true`; badge KI-tty's 50/50 claims visually (*Ideen-Hut*); make `S4.5` (bread mould) screen-only;
   replace the `S5.4` sewing needle with a blunt paperclip; replace `3, 3, 8, 8 -> 24` with
   whole-number/parity Summits.
7. **Two-Track Pipeline (`ADR-0017` amendment):** Separate `/ki-tty-build` (code, with a `/sandbox`
   zone for vibe-coding animations) from `/ki-tty-story` (content YAML -> `lint_content.py`
   zero-token linter -> `ki-tty-pedagogy-critic` -> human review gates).

## Consequences

* **Positive:** Coding agents get a crisp, contradiction-free contract; mechanical text errors (`ß`,
  dashes, banned praise words) are caught in milliseconds at zero token cost; the child gets fast,
  respectful gameplay without pop-up fatigue.
* **Negative:** Requires running a one-time archive move of `docs/proposals/` and building
  `tools/lint_content.py` and `tools/compile_story.ts` before authoring v1 modules.

## Revisit when

After the 3-thread v1 Vertical Slice has been playtested with the daughter across at least 3
sessions (`OBS` logs in `docs/playtests/log.md`).