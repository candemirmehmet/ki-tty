# KI-tty knowledge base

Everything needed to understand what KI-tty is, why it is built this way, and what comes next.

| Where | What | Read it when |
|---|---|---|
| [SPEC.md](SPEC.md) | **The specification (v0.5).** Purpose, principles, challenge model, interaction rules, ways of learning, version 1, engine, safety, review, acceptance criteria, decisions and open decisions | First, and before building anything |
| [catalogue.md](catalogue.md) | Every module with its four levels, purpose label, channels and where its tasks are written | Choosing or writing content |
| [content/v1-threads.md](content/v1-threads.md) | Build-ready content of version 1: three threads from Weg to Gipfel | Building version 1 |
| [content/strategy-toolbox.md](content/strategy-toolbox.md) | The problem-solving toolbox (13 tools) used in every subject | Writing any task |
| [content/schema.md](content/schema.md) | Task data shape, answer checkers, content checks | Writing a story file or building the engine |
| [style-guide.md](style-guide.md) | Tone, words to avoid, spelling, KI-tty's voice in German and Turkish | Writing any child-facing line |
| [guides/co-design-with-children.md](guides/co-design-with-children.md) | Testing with the real child: protocol, observation sheet, ethics | Before a playtest |
| [adr/](adr/README.md) | One record per decision, with options and reasoning | You wonder "why is it like this?", or a decision is about to change |
| [review-request.md](review-request.md) | Brief for an outside reviewer (another AI or a teacher) | Asking for an outside opinion |
| [reviews/](reviews/) | Outside reviews and our point-by-point responses; Gemini's follow-up inputs kept as received | Before acting on a review |
| [archive/proposals/](archive/proposals/) | The fifteen expert and panel proposals and the first catalogue, superseded by the spec and catalogue | Looking up the full text of a task the catalogue points to |
| [plans/](plans/README.md), [tasks/](tasks/README.md), [sprints/](sprints/README.md) | Plans, task files and sprints of the build pipeline (ADR-0017, ADR-0025) | Following or doing the build work |
| `tools/kb-bundle/build_bundle.py` | Builds the whole knowledge base into one Markdown file (full and core) in `dist/review/` | Before an outside review |
| [`scripts/voice/`](../scripts/voice/README.md) | KI-tty's voice: the generator, the check and the reference voices (ADR-0027) | Recording lines or changing the voice |

## How work flows

1. A change starts in **SPEC.md** (what and why) or as a **proposed ADR** (a decision with options).
2. The project owner approves. Accepted decisions are marked in the ADR.
3. Content goes through the review gates (spec section 14) before the child sees it.
4. Work is checked against the acceptance criteria in SPEC.md, section 16.
5. No new proposal files: new ideas go into the catalogue or an ADR, so the agents read one source.

## Status on 2026-12-04 (voice and ADR counts: 2027-01-01)

- Spec v0.5: consolidation draft with Gemini's follow-up inputs, awaiting approval
- ADRs: 11 accepted, 3 superseded, 12 proposed
- Version 1: three threads, M1, D1 and L1 (confirmed), with the 7 core tools
- Voice: Chatterbox Multilingual through two cloned reference voices, every take checked with Whisper
  (ADR-0027); every line recorded on 2027-01-01
- Code: a prototype of Module 1 stories 1 and 7 in `prototype/` (built before the pipeline)
