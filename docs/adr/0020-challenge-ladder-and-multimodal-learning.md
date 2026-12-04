# 0020: Challenge ladder and many ways of learning

| | |
|---|---|
| **Status** | proposed |
| **Date** | 2026-12-04 |
| **Deciders** | Proposed by Claude from eight expert proposals; awaiting project owner |
| **Engagement** | Personal project, not client work |
| **Supersedes** | none (extends ADR-0007 and ADR-0011, both proposed) |

## Context and problem statement

The catalogue so far (spec v0.3, section 7) pitches every story at one level, roughly what an
average 8-year-old finds right. The owner reports that she is far ahead: "3 + 5 is very, very
trivial for my daughter." In the owner's picture, she idles at 2,000 rpm over every existing hill;
the app must build much steeper hills that take her to about 4,000 rpm, with 8,000 rpm as the
limit, and always start with warm-up rounds.

The owner also asked for different ways of learning: moving, writing by hand, talking to oneself.

The hard rules still hold: no AI at runtime, no network after load, no timers, scores, points,
stars or leaderboards (ADR-0002, ADR-0003, ADR-0007). So difficulty must adapt, and progress must
be visible, without any number on screen, and every reaction must be written in advance.

Eight expert proposals (psychology, math, language, science, learning science, movement, hands,
voice) are merged in
[proposals/challenge-and-modality-synthesis.md](../archive/proposals/challenge-and-modality-synthesis.md).

## Decision drivers

- She must think hard most of the time, not cruise.
- Hard must never become pressure: an 8-year-old's emotional regulation, perfectionism and
  avoidance risks in able children (Mueller and Dweck).
- No scores or timers, no runtime AI.
- Stories stay data, so content grows without code (ADR-0011).
- Evidence: meeting an idea in several ways and actively producing something helps every child;
  matching teaching to one fixed "learning style" does not (Pashler and others, 2008).

## Options considered

### Option A: one level per story, harder content

Rewrite the catalogue at a higher level and keep one difficulty per story.

- **Strongest argument for:** simplest to build and review; no adaptation logic.
- **Cost:** a full rewrite of the catalogue.
- **Against:** one level is wrong on some days and in some subjects. No warm-up, no room for a
  tired evening, no peak to aim for. She would either cruise or hit a wall.

### Option B: a four-level ladder the child steers, in several channels

Every big idea has hills at four levels: Warm-up (about 2k rpm), Climb (about 4k, the target),
Steep (about 6k) and Summit (about 8k, optional). The app proposes the next level from her hint
use, retries and a quick rating of the hill; she decides. Each idea is met in several channels
(screen, body, hands, voice, rhythm, story, together, outside), every movement or talk task has a
seated or silent twin, and she can pick the channel on hard problems. Level, channel, materials,
report-back and calm alternative are fields in the story data.

- **Strongest argument for:** keeps her in the target zone on any day and in any subject, with
  real peaks, while she stays in control. Matches what all eight experts recommend.
- **Cost:** about four times the content per idea; more review; a level field and a session
  planner in the engine; a small set of rule-based answer checkers.
- **Against:** more to write and check in two languages before she sees anything.

### Option C: a fully adaptive hidden algorithm

The app alone picks each next task from a model of her skill, as commercial adaptive apps do.

- **Strongest argument for:** fine-grained difficulty without asking her.
- **Cost:** a skill model and tuning; needs far more content to choose from.
- **Against:** takes the choice away from her, which the psychology proposal names as the main
  protection against pressure and avoidance; opaque to the parent; hard to do well without data.

## Decision

Proposed: **Option B**, because it is the only option that keeps her in the target zone while she
stays in charge of how steep she goes, and it fits the no-scores rule. Awaiting the project owner;
the open details (level names, microphone, warm-up rules and others) are listed in section 5 of
the synthesis.

Details the owner has already decided (2026-12-04): the guardrails in rules 3, 4 and 6 below and
a weekly parent letter with no numbers; level names Weg, Hügel, Berg, Gipfel / yol, tepe, dağ,
zirve; the microphone as listen-back only, in memory, off until the parent turns it on.

Core rules if accepted:

1. Steeper means deeper (more steps, generalising, proving, inventing), never bigger numbers or
   more writing.
2. Every session starts with a short warm-up, offered and skippable once she is warm, and ends on a
   success.
3. Climb is the cruising band. Summits are optional, at most one per session, never forced, and
   unsolved Summits are parked, not failed.
4. The app proposes, she decides. An easier route is only ever offered. Nothing on screen shows a
   number, level count or gauge.
5. Hints only when asked: strategy, picture, first step, never the answer.
6. Praise effort and strategy, never cleverness.
7. Every big idea is met in at least three channels before its Summit, one away from the screen and
   one where she produces something. Every session has an away-from-screen block.
8. She is never labelled with a learning style.

## Consequences

**Positive**
- She can be challenged every day without pressure, and the parent's rpm goal becomes a design rule.
- Movement, hands and voice make the app less screen-bound.
- Review is built in: yesterday's Climb becomes today's Warm-up.

**Negative**
- Content volume roughly quadruples; native review in two languages becomes the bottleneck
  (about 140 [CHECK] marks already).
- The story engine needs new fields, a session planner and rule-based checkers.
- Away-from-screen tasks cannot be verified; the design trusts her and offers twins instead.
- The parent has to accept her choosing easy routes sometimes, without comment.

**Neutral**
- ADR-0007 (pedagogy) and ADR-0011 (story engine) gain rules but keep their decisions.
- SPEC.md sections 3, 7, 8 and 13 need updating once this is accepted.

## Revisit when

- After four weeks of real use, or
- she declines every Steep and Summit offer for two weeks, or
- she skips the warm-up in most sessions, or
- the parent sees signs of pressure (tears, avoidance of the app).

## Links

- [Synthesis](../archive/proposals/challenge-and-modality-synthesis.md) and the eight proposals it links
- [ADR-0007](0007-pedagogy-discover-first.md), [ADR-0011](0011-one-story-engine-driven-by-data.md), [ADR-0015](0015-content-review-gates.md), [ADR-0019](0019-kitty-voice-free-local-build-time.md)
