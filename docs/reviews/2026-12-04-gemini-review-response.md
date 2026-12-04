# Response to the Gemini review (2026-12-04)

The review: [2026-12-04-gemini-review.md](2026-12-04-gemini-review.md). Gemini reviewed the full
knowledge base bundle. Each point below was checked against the repository. Nothing has been changed
yet; the owner decides.

## Verdict

The review is sound and useful. Its two main warnings are right and match what the three simulated
children's panels said independently:

1. **Too much ceremony for the child.** If every expert's ritual reaches the screen (energy check,
   Boxenfunk, tool picker, confidence check, why step, method comparison, hill rating, "Wo braucht
   man das?", reflection), she drowns in prompts before she thinks.
2. **Too many proposals, too little product.** 48 files and about 235,000 words against a prototype
   with two Warm-up stories. Coding agents reading conflicting "proposed" drafts will drift.

## Point by point

| Gemini's point | Checked | Verdict | Proposed action |
|---|---|---|---|
| SPEC.md v0.3 is out of date against the synthesis and ADR-0020 | Yes | Right (already listed as a next step) | Update SPEC.md once ADR-0020 is decided |
| Cousins and a brother still appear in drafts | Yes: math-modules 3.4, 4.2 (brother), purpose table, L14 | Right (flagged in the synthesis, not yet fixed) | Fix in the consolidation pass; brother depends on the family |
| Friend names differ (Lina and Deniz; Lena, Emre, Noa, Mia) | Yes | Right | Standardise on Lina and Deniz |
| Psychology says "no undo", panels say "undo before committing" | Yes: challenge-psychology.md line 317 | Right, and its fix is good | Free undo before "check"; committed attempts stay visible |
| Purpose and psychology propose saved voice notes against decision 10 | Partly | **Overstated.** Psychology asked the question before decision 10 settled it. Purpose proposes family recordings made at build time (a decision 12 matter), not saving her voice | Align the wording; no conflict in substance |
| The hint lantern's "invisible clock" misfires during away-from-screen tasks | Yes: challenge-psychology.md 5.1 | **Right, a real design bug** | No idle clock while an away-from-screen task is active |
| Duplicate modules and two strategy lists | Yes | Right (flagged) | Merge as Gemini lists; rename X2 to Messkoffer |
| Short spoken lines cripple long Berg and Gipfel problems | Yes | Right | Separate KI-tty's short spoken bubble from a quiet task card she reads |
| Original M1 to M5 stories are far too easy | Yes | Right (the psychology expert said the same) | Keep 1 or 2 per module as skippable Weg recall |
| Silly "why" distractors | Yes | Right | Every distractor at Hügel and above must be tempting |
| 3, 3, 8, 8 needs fraction division | Yes; the review request already said "it needs a fraction" | Right that it clashes with "no fraction notation" | Replace the showcase Summit with "prove 2, 2, 2, 2 cannot make 24". **Gemini's own replacements are wrong:** 1, 3, 4, 6 and 2, 3, 5, 12 also need fractions (6 ÷ (1 − 3/4); checked by brute force during the catalogue consolidation) |
| Voice target pitch 300 Hz causes chipmunk distortion | Yes: `TARGET_F0 = 300`, shift up to 2.4 times | **Plausible.** Shifting a male Piper voice about 2.5 times distorts vowels; Yelda needs about 1.4 times. Its child pitch figures are its own | Render a 230 Hz set next to the 300 Hz set and decide by ear |
| Bread mould at home is a health risk | Yes: S4.5 already has sealed bags, never open, adult throws away, skip with asthma | **Overstated but defensible.** The safeguards exist; screen-only is stricter | Owner's call |
| Compass needle is a puncture hazard | Yes: S5.4 already offers a straightened paperclip and an adult handles the needle | Mostly already handled | Make the paperclip the default |
| Cap meta moments: one per problem, one reflection per session | | **Right, the most important change** | Adopt as a design rule |
| Badge KI-tty's deliberate claims (detective hat) | | Right; unannounced mistakes in instructions would erode trust | Adopt |
| Career cards occasional; immediate agency motivates more | | Right; matches the panels | Adopt |
| Toolbelt from 13 to 7 tools in version 1 | | Reasonable; the toolbox expert suggested holding some back | Owner's call |
| Version 1 as three threads (math, thinking, language) | | Reasonable; tests the engine with far less review | Owner's call |
| Deterministic content linter instead of LLM rule checks | | Right; the bundle script already does part of this | Build `tools/lint_content.py` |
| Archive superseded proposals after consolidation | | Right | Move to `docs/archive/` once SPEC.md absorbs them |
| One DE/TR side-by-side source file per module, compiled to JSON | | Good idea; changes ADR-0011's file layout | A new ADR if adopted |
| Pedagogy critic agent for stories | | Reasonable | Later, with the story pipeline |

## Facts Gemini states with high confidence

| Claim | My check |
|---|---|
| Swiss coin diameters: ½ Fr 18.20 mm, 10 Rp 19.15 mm, 20 Rp 21.05 mm; ½ Fr is marked "½ Fr." | Matches what I know; worth one look at real coins |
| Swiss Franken coins do not stick to magnets; euro 1, 2 and 5 cent coins do | Matches what I know |
| Lehrplan 21 places magnetism in NMG.5.2, not NMG.3 or NMG.4 | **Not verified by me**; check the official text |
| Cahit Arf is on the 10 TL banknote (2009 series) | Matches what I know |
| Turkish flag: one horizontal line of symmetry | Matches what I know |
| Turkish wording fixes (dizi instead of sıra, iş kelimesi, aysberg, uydurmak, the KI-tty joke) | **For the owner**, a native Turkish speaker |

## Gemini's 16 scenarios

I checked the arithmetic and logic of all 16: the dice sums, coin flips, sampling, unit prices,
time zones (Türkiye UTC+3 all year; Switzerland UTC+1 in winter, UTC+2 in summer), the cube
shadows, lift parity, the label puzzle, the 1, 3, 9 weights, shadow scaling and binary search are
correct. Small issues: a garbled German line in scenario 9; scenario 14's German reaction mentions
only the ş, not the u. Scenarios 2 (gambler's fallacy) and 9 (swapped labels) duplicate existing
tasks. The new ground worth adding: data and chance, algorithmic thinking, unit prices, the time
zone double trap, shadow scaling, the focus word "nur", and politeness forms in both languages.

## Not followed

The review ends with a video link. It was not opened; any source it names needs checking first.
