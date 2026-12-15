# Architecture decision records

Each file records one decision: the problem, the options considered, what was decided and why,
the consequences, and when to revisit it. They answer the question "why is it like this?" months
later.

**Status meanings**
- **accepted**: the project owner decided it
- **proposed**: drafted (by Claude or an agent), awaiting the project owner
- **superseded by ADR-NNNN**: replaced by a later decision; kept as history
- **deprecated**: no longer applies

## Index

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-spec-driven-development.md) | Build spec-first, with acceptance criteria, ADRs and human approval | accepted |
| [0002](0002-no-ai-at-runtime-in-v1.md) | No AI at runtime in version 1; all content is pre-written | accepted |
| [0003](0003-no-server-zero-running-cost.md) | No server: static hosting, on-device storage and browser speech | accepted (narration part superseded by 0019) |
| [0004](0004-web-app-chrome-macos-first.md) | Web app (PWA), with Chrome on macOS as the primary target | accepted |
| [0005](0005-ki-tty-cat-mascot.md) | KI-tty the cat is the mascot, with an original design the child chooses | accepted |
| [0006](0006-future-ai-prepaid-credits-not-free-tier.md) | If runtime AI is added, use prepaid credits behind a proxy, not a free tier | proposed |
| [0007](0007-pedagogy-discover-first.md) | Pedagogy: discover first, KI-tty sometimes wrong, always ask why, no pressure | proposed |
| [0008](0008-swiss-german-spelling-full-turkish-alphabet.md) | Swiss Standard German spelling and the full Turkish alphabet | proposed |
| [0009](0009-mixed-language-narration.md) | Narration: text and say fields, each language read by its own voice | proposed |
| [0010](0010-trackpad-and-keyboard-input.md) | Every drag also works as click-to-place; everything works from the keyboard | proposed |
| [0011](0011-one-story-engine-driven-by-data.md) | One story engine, four story types, content in data files | proposed |
| [0012](0012-react-motion-typescript-vite.md) | React, Motion, TypeScript and Vite | accepted |
| [0013](0013-curriculum-and-v1-scope.md) | Curriculum of four subjects; version 1 is three threads (updated 2026-12-04) | proposed |
| [0014](0014-science-optional-home-experiments-and-safety.md) | Science: optional home experiments under fixed safety rules; bread mould screen-only | proposed |
| [0015](0015-content-review-gates.md) | Every story passes five review gates before the child sees it | proposed |
| [0016](0016-language-modules-show-both-languages.md) | Language modules show both languages at once | proposed |
| [0017](0017-agent-pipeline.md) | Five-agent pipeline with local task files and approval gates | accepted |
| [0018](0018-visual-and-interaction-style.md) | Visual and interaction style: playful, animated and funny, with a calm mode | proposed |
| [0019](0019-kitty-voice-free-local-build-time.md) | KI-tty's voice is generated at build time with free, local tools | accepted; engine superseded by 0024 |
| [0020](0020-challenge-ladder-and-multimodal-learning.md) | Four-level challenge ladder the child steers, met in several ways of learning | proposed |
| [0021](0021-content-source-format-and-checks.md) | Side-by-side content source, compiled to JSON, with deterministic checks | accepted |
| [0022](0022-static-scenarios-and-generated-practice.md) | Static scenarios and generated practice; practice speech has no numbers | accepted |
| [0024](0024-kitty-voice-chatterbox-lively.md) | KI-tty's voice is Chatterbox Multilingual's built-in voice, lively, in both languages | accepted; voice and settings superseded by 0027 |
| [0025](0025-light-scrum-on-the-agent-pipeline.md) | Light Scrum on top of the agent pipeline: stories, sprints, review by playtest, retro | accepted |
| [0026](0026-mob-and-design-sessions.md) | Design sessions before screen work, and live sessions at the plan and merge gates | accepted |
| [0027](0027-kitty-voice-cloned-references-checked-takes.md) | KI-tty's voice is cloned from two reference voices, and every take is checked by ear | accepted |

## Adding or changing a decision

1. Copy `template.md` to the next number: `NNNN-short-title.md`.
2. Fill every section. At least two options, each with its strongest argument. The Negative
   consequences list is never empty. "Revisit when" names a concrete trigger.
3. Add a row to the index above.
4. **Never edit an accepted ADR to change its decision.** Write a new ADR, set the old one to
   "superseded by ADR-NNNN", and link both ways.
5. When the project owner accepts a proposed ADR, change its status, set "Deciders" to the
   project owner, and update the index.
