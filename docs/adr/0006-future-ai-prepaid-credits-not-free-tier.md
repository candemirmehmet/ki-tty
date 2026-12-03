# 0006: If runtime AI is added, use prepaid credits behind a proxy, not a free tier

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-03 |
| **Deciders** | Proposed by Claude; awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none |

## Context and problem statement

Version 1 has no runtime AI (ADR-0002), but AI may be added later. The project owner has no AI
plan and wants something free or credit-based. The person typing to the AI would be a child.
Several providers offer free API tiers, but free tiers often allow the provider to use inputs to
improve its models, and some restrict use in particular countries. Any API key must never sit on
the child's device, where it could be extracted.

## Decision drivers

- A child's conversations must not be used for model training
- Low cost
- The API key must stay off the device
- Allowed for use in Switzerland

## Options considered

### Option A: On-device model in the browser

A small model downloaded into the browser and run locally.

- **Strongest argument for:** free and fully private.
- **Cost:** a download of 1 GB or more (estimate, typical for small browser models); needs a capable GPU.
- **Against:** slow or unusable on many devices; weaker answers.

### Option B: Free API tier

- **Strongest argument for:** free.
- **Cost:** nothing in money; possibly the child's inputs, if the terms allow training on them.
- **Against:** training on a child's conversations; regional restrictions; rate limits.

### Option C: Prepaid credits behind a small proxy

Top up a small amount; a free serverless function (for example a Cloudflare Worker) holds the key
and forwards requests.

- **Strongest argument for:** paid API use is usually excluded from training, and the key never reaches the device.
- **Cost:** small, depending on usage; a proxy to set up. Exact cost to be calculated from real usage before deciding.
- **Against:** needs internet; adds a component outside "no server" (ADR-0003).

### Option D: Never add runtime AI

- **Strongest argument for:** keeps every advantage of ADR-0002 forever.
- **Cost:** none.
- **Against:** rules out features the child may come to want.

## Decision

Proposed: if runtime AI is added, we use Option C, because it keeps the child's conversations out
of model training and the key off the device. Before adoption, confirm the chosen provider's data
and regional terms and estimate cost from real usage. This was Claude's recommendation on
2026-12-03 and was listed in spec v0.2's decisions log by mistake; the project owner has not yet
confirmed it.

## Consequences

**Positive**
- A clear, privacy-first path if AI is ever wanted
- Rules out the riskiest option (free tiers that may train on inputs) in advance

**Negative**
- Adds a running cost and a proxy component, partly reversing ADR-0003
- Requires internet for AI features
- Requires a careful review of the provider's terms for apps used by children

**Neutral**
- No effect on version 1

## Revisit when

Runtime AI is actually planned, or a provider's free tier contractually excludes training and
allows use in Switzerland.

## Links

- ADR-0002, ADR-0003
