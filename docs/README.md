# KI-tty knowledge base

Everything needed to understand what KI-tty is, why it is built this way, and what comes next.

| Where | What | Read it when |
|---|---|---|
| [SPEC.md](SPEC.md) | The specification: purpose, principles, platform, curriculum, story engine, acceptance criteria, open decisions | First, and before building anything |
| [adr/](adr/README.md) | One record per decision, with options and reasoning | You wonder "why is it like this?", or a decision is about to change |
| [plans/](plans/README.md) | Plans written by the planner agent, approved by the owner | Before splitting work into tasks |
| [tasks/](tasks/README.md) | Task files with acceptance criteria, status and log | Following or doing the build work |
| [proposals/math-modules.md](proposals/math-modules.md) | Math catalogue: 8 modules, 66 stories | Writing or reviewing math stories |
| [proposals/science-and-thinking.md](proposals/science-and-thinking.md) | Science catalogue (6 modules, 32 scenarios), thinking modules (2, 10 scenarios), safety rules | Writing or reviewing science or pattern stories |
| [proposals/language-modules.md](proposals/language-modules.md) | Language catalogue (6 modules, 36 scenarios), full German/Turkish text for Module 1, style guide for KI-tty's voice | Writing any child-facing text |

## How work flows

1. A change starts in **SPEC.md** (what and why) or as a **proposed ADR** (a decision with options).
2. The project owner approves. Accepted decisions are marked in the ADR.
3. Content goes through the five review gates (ADR-0015) before the child sees it.
4. Work is checked against the acceptance criteria in SPEC.md, section 13.

## Status on 2026-12-03

- Spec v0.3: draft, awaiting approval
- ADRs: 7 accepted, 11 proposed
- Stack: React, Motion, TypeScript and Vite (ADR-0012)
- Agent pipeline: five agents and `/ki-tty-build` (ADR-0017), see `CLAUDE.md`
- Content: catalogue proposed; 21 [CHECK] phrases await native review
- Code: none yet
