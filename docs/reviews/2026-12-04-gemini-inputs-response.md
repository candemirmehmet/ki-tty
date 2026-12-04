# Response to Gemini's follow-up inputs (2026-12-04)

After its review, Gemini sent four more files, kept as received in
[2026-12-04-gemini-inputs/](2026-12-04-gemini-inputs/):

- a master specification v1.0
- an ADR-0021 that would supersede ADR-0020
- agent governance rules
- a story schema and checker specification

They were written against spec v0.3, before the consolidation, so most of their content was already
in spec v0.4. The owner chose on 2026-12-04 to keep **one spec** and merge the rest into it.

## Adopted

| Gemini's point | Where it went |
|---|---|
| Task data contract (TypeScript) | [content/schema.md](../content/schema.md) section 2, using the spec's vocabulary and fields (module, reportBack, production, callbackTo, steepness meta moment, separate bubble and card) |
| Answer checkers, including typed Turkish with `toLocaleLowerCase("tr-TR")` | schema.md section 3; the archive's MYWAY and COMPARE kept in place of FREE_COMPARE; GRID kept |
| Deterministic checker, 9 rules | schema.md section 4, as 12 rules (twins, one meta moment and claim marking added) |
| Side-by-side source per module, compiled to JSON | Proposed [ADR-0021](../adr/0021-content-source-format-and-checks.md); ADR-0011 notes the change |
| Energy check, wind-down after struggle signs, Basislager, Wanderkarte | SPEC section 4; open decision 20 |
| Hint lantern after 90 and 180 seconds, paused while away, Space for "I'm back" | SPEC section 5, rule 6 |
| 3-second hold for the parent corner; Chrome on macOS | SPEC sections 13 and 17 |
| Playtest log, revisit after three playtests | SPEC section 14; open decision 22 |
| Strict code zones and a free UI sandbox | Open decision 21 (an ADR-0017 addendum when coding starts) |

## Changed on the way in

| Gemini's version | Why it changed |
|---|---|
| Linter in Python | One schema shared by engine and compiler, so TypeScript; Python stays for voice and bundle |
| Its own banned word lists | The checker reads style-guide.md C5, so there is one list; C5 gained Prüfung, begabt, intelligent and yetenekli from Gemini's lists |
| Exception for "Fehler" next to KI-tty, no Turkish counterpart | Both "Mein Fehler!" and "Benim hatam!" allowed; "Fair-Test" in X1 allowed; "aferin" a warning, as C5 says "sparingly" |
| Lead-in up to 22 German or 18 Turkish words | The spec keeps KI-tty's spoken line at about 10 and 8 words at Weg and Hügel: warning above that, error above 22 and 18 |
| `allowFractions: false` on EXPR | Made exact: no glued tiles (22 + 2 from four 2s), every step a whole number |
| Deferred tools SW, WB, GL, EX | Six tools wait, not four: AU (Augenmass) and RP (Raten, prüfen, verbessern) were missing; the tool id type lists all 13 |
| KI-tty's claim as a mood | A separate `claim` flag; moods stay as in SPEC section 8 |

## Not adopted

| Gemini's point | Why |
|---|---|
| Master spec v1.0 as the source of truth | Two specs are the drift its own review warned about; spec v0.5 stays the only one |
| Its ADR-0021 superseding ADR-0020, and the governance file listing it as accepted | Only the owner accepts ADRs. ADR-0021 is now the content format record; purpose first and the toolbox move to 0022 (open decision 6) |
| Voice pitch fixed at 220 to 235 Hz, 225 in the compile step | The owner compares 300 and 230 Hz by ear (ADR-0019). The claim that 300 Hz distorts Turkish vowels is Gemini's own, not checked |
| Module ids T3 = Logik und Algorithmen, T4 = Daten und Zufall | The catalogue's ids stay: T3 Logik-Detektiv, T4 Algorithmen, D1 Daten und Zufall. The version 1 data thread is D1 |
| "Never read the archive" | The catalogue points into the archive for full task text; the CLAUDE.md rule (read it only there) stays |
| KI-tty as "a warm, witty older cousin" | No cousins in this family; the style guide's wording stays |
| Paths under `docs/proposals/` | That folder no longer exists |

## Still unverified

Lehrplan 21 NMG.5.2 for magnetism, and Gemini's child pitch figures. The governance file and the master
spec contain em dashes; they are kept as received.
