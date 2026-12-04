# KI-tty: Agent Governance & Workflow Rules

KI-tty is an offline bilingual (Swiss Standard German / Turkish) thinking app for an advanced 8-year-old.

## 1. Context Hygiene (Read First — Anti-Collapse Rule)

To prevent context dilution, **only** treat these files as authoritative:
1. `docs/SPEC.md` (v1.0 Master Specification — single source of truth)
2. `docs/CONTENT_SPEC.md` (TypeScript/JSON story schema, tone rules, and deterministic linter contract)
3. `docs/adr/README.md` and **accepted** ADRs (`0001–0005`, `0012`, `0017`, `0019`, `0021`)

**CRITICAL:** Never read files in `docs/archive/` or unmerged `docs/proposals/` during coding or planning tasks unless the owner explicitly names a file to extract a scenario from.

## 2. Hybrid Development Mode: SDD vs. Vibe Coding

We intentionally separate **Spec-Driven Development (SDD)** from **Vibe Coding**:

* **Strict SDD Zone (`src/engine/`, `src/checkers/`, `src/state/`, `src/schemas/`):**
  * Never invent props, story steps, or scoring fields outside `docs/SPEC.md` and `docs/CONTENT_SPEC.md`.
  * Write unit/property tests first for every answer checker (`NUM`, `BUILD`, `EXPR`, `LIST`, `TYPED_TR`).
* **Vibe Coding Sandbox (`src/sandbox/` and `src/components/kitty/`):**
  * Rapid visual iteration is encouraged for KI-tty SVG expressions, spring physics, slapstick animations, and trail-map aesthetics.
  * Sandbox experiments must respect `prefers-reduced-motion` / Calm Mode and 48 px click targets before promotion into `src/components/`.

## 3. Non-Negotiable Hard Rules

1. **Zero runtime AI, zero backend, zero post-load network calls.**
2. **Zero timers, scores, stars, streaks, empty-slot progress bars, or completion counts.**
3. **Orthography:** Swiss Standard German uses `ss`, **never `ß`**. Turkish uses full `ç, ğ, ı, İ, ö, ş, ü` and `toLocaleLowerCase('tr-TR')` (never plain `.toLowerCase()`).
4. **No em or en dashes (`—`, `–`)** in any document, comment, or UI text.
5. **Tone & Praise:** Never use ability/intelligence labels (`schlau`, `klug`, `Genie`, `begabt`, `zeki`, `akıllı`, `dahi`) or harsh error words (`falsch`, `Fehler`, `yanlış`, `hata`) toward the child.
6. **Metacognitive Cap:** Maximum 1 meta-prompt per task; pause hint-lantern idle detection whenever `awayFromScreen === true`.
7. **Git Hygiene:** Commits happen **only** after project owner approval at the merge gate. No pushes. Zero AI/Claude attribution trailers in commit messages.

## 4. Two-Track Agent Pipeline

Run `npm run lint:content && npm test` **before** handing work to any review agent. Deterministic scripts check mechanical rules; LLM agents check logic, UX, and pedagogy.

### Track A: Code Pipeline (`/ki-tty-build <goal>`)
* `ki-tty-planner` -> writes plan in `docs/plans/` (**Gate 1: Owner approves**)
* `ki-tty-splitter` -> writes atomic tasks in `docs/tasks/` (**Gate 2: Owner approves**)
* `ki-tty-coder` -> implements on task branch; runs typecheck + unit tests; never commits
* `ki-tty-reviewer` -> read-only check against `SPEC.md`, accessibility, and keyboard/click-to-place parity
* `ki-tty-tester` -> writes Playwright/Vitest tests verifying acceptance criteria (**Gate 3: Owner approves & commits**)

### Track B: Story & Audio Pipeline (`/ki-tty-story <module-id>`)
* `ki-tty-story-drafter` -> drafts side-by-side DE/TR YAML in `content/src/<module>.yaml`
* `tools/lint_content.py` -> **Zero-token deterministic gate** (fails on `ß`, dashes, banned words, bubble word count, schema mismatch)
* `ki-tty-pedagogy-critic` -> fresh-context red-team review checking **only**: (1) Are wrong *Why* distractors genuinely tempting rather than silly? (2) Can KI-tty's lead-in chatter be cut by 50%? (3) Is Turkish idiomatic rather than calqued from German?
* **Human Review Gate (`ADR-0015`):** Native DE/TR check, parent approval, home fact check, and `220–235 Hz` voice listen test.

### Maintenance Agent (`/ki-tty-archive`)
* `ki-tty-archivist` -> folds newly accepted owner decisions into `SPEC.md` and moves superseded drafts to `docs/archive/`.