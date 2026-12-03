# 0002: No AI at runtime in version 1; all content is pre-written

| | |
|---|---|
| **Status** | accepted |
| **Date** | 2026-12-03 |
| **Deciders** | Project owner (parent) |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

The mascot is called KI-tty (KI is German for AI), and a talking AI cat is an appealing idea. But
the project owner has no AI subscription or server and wants something free or credit-based. The
user is an 8-year-old child, so every word she reads matters, and her conversations are personal
data. AI is still useful while building: it can draft stories and code, which a person then checks.

## Decision drivers

- No AI plan or server available; running cost should be zero
- Full control over every word a child reads
- A child's conversations should not leave the device
- The app should work offline

## Options considered

### Option A: Scripted KI-tty (no AI at runtime)

All of KI-tty's lines are written in advance, with AI help during authoring, and reviewed by a parent.

- **Strongest argument for:** safe, free, offline, and every word is controlled.
- **Cost:** authoring time; no running cost.
- **Against:** KI-tty cannot answer questions nobody anticipated.

### Option B: Real AI KI-tty

The cat talks freely with the child through an AI model behind safety rules.

- **Strongest argument for:** KI-tty can respond to anything, which feels magical to a child.
- **Cost:** a server or proxy, ongoing API cost, child-safety and data-protection work, and the provider's rules for apps used by minors.
- **Against:** unpredictable output in front of a child; conversations leave the device; needs internet.

### Option C: Scripted first, AI later for narrow jobs

Version 1 is scripted; AI may be added later for narrow, reviewable tasks.

- **Strongest argument for:** ships quickly and safely without closing the door on AI.
- **Cost:** as Option A now; as Option B for the narrow parts, later.
- **Against:** two designs to think about over time.

## Decision

We use Option A for version 1, within the path of Option C. The project owner chose "Version 1"
on 2026-12-03, after asking for something free and having no AI plan or server. AI is used only
while authoring content and code, never while the child uses the app. Any later runtime AI follows
ADR-0006.

## Consequences

**Positive**
- Zero running cost and no AI account needed
- Every word the child reads has been checked by a person
- Works fully offline; nothing leaves the device

**Negative**
- KI-tty cannot handle unexpected questions; "your turn" responses are limited to rules in the data (ADR-0011)
- All 144 proposed scenarios must be written and reviewed by hand, in two languages
- The name "KI-tty" promises more AI than version 1 delivers

**Neutral**
- AI work moves from runtime to authoring time

## Revisit when

During the first weeks of use the child repeatedly tries to talk to KI-tty or ask her open
questions, or the parent wants free-form feedback on the child's own stories. Then decide on
runtime AI under ADR-0006.

## Links

- ADR-0006 (future runtime AI)
- ADR-0011 (story engine and "your turn")
- `docs/SPEC.md`, sections 4 and 12
