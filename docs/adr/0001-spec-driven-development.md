# 0001: Build spec-first, with acceptance criteria, ADRs and human approval

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

KI-tty is built by one parent with AI help, in spare time, for one child. The parent also wants
to learn how AI-assisted development works, moving from "vibe coding" (prompt, run, eyeball) to a
spec-driven way of working modelled on the AI-Driven Development Lifecycle (AI-DLC, published by
AWS at https://github.com/awslabs/aidlc-workflows). AI agents can produce a lot of content quickly:
three agents produced 144 scenarios in one session. Without a written target, it is impossible to
tell whether that output is right, and content for a child must be checked by a person.

## Decision drivers

- The parent wants to learn spec-driven development on a real project
- AI output needs something written to be checked against
- Content for a child must be approved by a person before she sees it
- Spare-time project: decisions must survive weeks between sessions

## Options considered

### Option A: Vibe coding

Describe what you want, let the AI build it, adjust by feel.

- **Strongest argument for:** fastest way to a first working screen; no documents to maintain.
- **Cost:** low up front; high later, because nothing records what "done" means or why things are as they are.
- **Against:** no way to check AI output except by looking; decisions get lost between sessions; does not teach the method the parent wants to learn.

### Option B: Spec-first with ADRs and human approval

A spec (`docs/SPEC.md`) states purpose, principles, scope and acceptance criteria. Every
significant decision gets an ADR. AI agents propose; the parent approves.

- **Strongest argument for:** every piece of AI output can be checked against written criteria, and every decision can be explained months later.
- **Cost:** time spent writing and updating documents before and alongside code.
- **Against:** slower start; the documents can drift from the code if not kept up.

## Decision

We build spec-first. The project owner decided this on 2026-12-03 when asking to learn
spec-driven development on this project. Nothing is built until the relevant part of the spec is
approved; work is checked against the spec's acceptance criteria; decisions are recorded as ADRs
in `docs/adr/`; AI agents draft, and a person approves every story before the child sees it
(see ADR-0015).

## Consequences

**Positive**
- AI output is checkable against acceptance criteria rather than judged by feel
- Decisions survive gaps between sessions and can be explained later
- The parent learns the method on a real project

**Negative**
- Slower first visible result than vibe coding
- Documents must be kept in step with the code; stale documents are worse than none
- More reading for the parent before each step

**Neutral**
- AI agents still do most of the drafting; the change is in who decides and how it is checked

## Revisit when

Keeping the spec and ADRs up to date takes longer than building the feature itself for two
modules in a row. Then lighten the process (shorter ADRs, spec per module) rather than drop it.

## Links

- `docs/SPEC.md`
- ADR-0015 (content review gates)
- https://github.com/awslabs/aidlc-workflows
