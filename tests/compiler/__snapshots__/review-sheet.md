# Review sheet: `review-sheet`

Review state: **draft** (a release build leaves this module out)

Written by `npm run content` from `review-sheet.yaml`; change the source, not this sheet.

## Summary

- 1 scenario, 1 practice generator, 38 lines.
- Native check (a native speaker reads these before approval):
  - `fixture.review-scene.steps.0.lines.1`: German and Turkish (the German text holds a Turkish part)
  - `fixture.review-choice.gentleReaction`: German and Turkish
- Compiler warnings: none.

## Scenarios

### `fixture.review-scene`

Level warmup, big idea `fixture.review`, purpose training.

| Line | Mood | Deutsch | Türkçe | Marks |
| --- | --- | --- | --- | --- |
| `fixture.review-scene.bubble` | curious | Probeblase Rückblick | Deneme gözden geçirme balonu |  |
| `fixture.review-scene.card` |  | Probekarte Rückblick | Deneme kartı gözden geçirme |  |
| `fixture.review-scene.channels.0.prompt` |  | Probeauftrag Rückblick | Deneme gözden geçirme görevi |  |
| `fixture.review-scene.channels.1.materials.0` |  | Probepapier | Deneme kağıdı |  |
| `fixture.review-scene.channels.1.materials.1` |  | Probestift | Deneme kalemi |  |
| `fixture.review-scene.channels.1.prompt` |  | Probeauftrag Hände | Deneme eller görevi |  |
| `fixture.review-scene.hints.0` |  | Probehinweis Strategie | Deneme strateji ipucu |  |
| `fixture.review-scene.hints.1` |  | Probehinweis Bild | Deneme resim ipucu |  |
| `fixture.review-scene.steps.0.lines.0` | thinking | Probeszene 3 \* 4<br>*spoken:* Probeszene drei mal vier | Deneme sahne 3 \* 4<br>*spoken:* Deneme sahne üç çarpı dört |  |
| `fixture.review-scene.steps.0.lines.1` |  | Probeszene mit {tr:elma} gemischt | Deneme karışık sahne | **native check** |
| `fixture.review-scene.steps.0.lines.2` |  | Probebehauptung Katze | Deneme kedi iddiası | claim, audio: parent |
| `fixture.review-scene.steps.1.options.0.text` |  | Probeoption stimmt | Deneme seçenek doğru |  |
| `fixture.review-scene.steps.1.options.1.text` |  | Probeoption stimmt nicht | Deneme seçenek tutmuyor |  |
| `fixture.review-scene.steps.1.expectedSlips.0.reaction` |  | Probereaktion zugestimmt | Deneme katılma tepkisi |  |
| `fixture.review-scene.steps.1.rightReaction` | proud | Proberichtig Rückblick | Deneme doğru gözden geçirme |  |
| `fixture.review-scene.steps.1.gentleReaction` |  | Probesanft Rückblick | Deneme nazik gözden geçirme |  |
| `fixture.review-scene.steps.2.prompt` |  | Probefrage Warum Rückblick | Deneme neden sorusu gözden geçirme |  |
| `fixture.review-scene.steps.2.options.0.text` |  | Probegrund gezählt | Deneme sebebi sayıldı |  |
| `fixture.review-scene.steps.2.options.1.text` |  | Probegrund geraten | Deneme sebebi tahmin |  |
| `fixture.review-scene.steps.2.options.1.reaction` |  | Probereaktion geraten | Deneme tahmin tepkisi |  |
| `fixture.review-scene.steps.2.rightReaction` |  | Proberichtig Warum Rückblick | Deneme doğru neden gözden geçirme |  |
| `fixture.review-scene.steps.2.gentleReaction` |  | Probesanft Warum Rückblick | Deneme nazik neden gözden geçirme |  |

#### Answer key

- `steps.1` (decide, widget `select-cards`): right: `disagree` (Probeoption stimmt nicht); expected slip `agree` (reaction `steps.1.expectedSlips.0.reaction`); **KI-tty is wrong on purpose** in this step
- `steps.2` (why, widget `why-cards`): reason `count` right; reason `guess` wrong, misconception `guessing`

#### Channels

- `channels.0`: screen; safety none; away from the screen: no; materials: none
- `channels.1`: hands; safety together; away from the screen: **yes**; materials: `channels.1.materials.0` (Probepapier), `channels.1.materials.1` (Probestift); twin seated

## Practice generators

### `fixture.review-choice`

Big idea `fixture.review`, checker CHOICE, widget `select-cards`, answer step compare.

#### Card template

| Line | Mood | Deutsch | Türkçe | Marks |
| --- | --- | --- | --- | --- |
| `fixture.review-choice.card` |  | Probekarte {a} und {b} | Deneme kartı {a:acc} ve {b:dat} |  |

#### Other lines

| Line | Mood | Deutsch | Türkçe | Marks |
| --- | --- | --- | --- | --- |
| `fixture.review-choice.channels.0.prompt` |  | Probeauftrag Summe | Deneme toplam görevi |  |
| `fixture.review-choice.claim.line` | thinking | Probebehauptung erste grösser | Deneme iddiası ilk büyük |  |
| `fixture.review-choice.why.prompt` |  | Probefrage Warum | Deneme neden sorusu |  |
| `fixture.review-choice.why.options.0.text` |  | Probegrund erste grösser | Deneme sebebi ilk büyük |  |
| `fixture.review-choice.why.options.0.reaction` |  | Probereaktion erste | Deneme ilk tepkisi |  |
| `fixture.review-choice.why.options.1.text` |  | Probegrund zweite grösser | Deneme sebebi ikinci büyük |  |
| `fixture.review-choice.why.options.1.reaction` |  | Probereaktion zweite | Deneme ikinci tepkisi |  |
| `fixture.review-choice.why.rightReaction` |  | Proberichtig Warum | Deneme doğru neden |  |
| `fixture.review-choice.why.gentleReaction` |  | Probesanft Warum | Deneme nazik neden |  |
| `fixture.review-choice.slips.0.reaction` |  | Probereaktion eins zu viel | Deneme bir fazla tepkisi |  |
| `fixture.review-choice.hints.0` |  | Probehinweis Strategie | Deneme strateji ipucu |  |
| `fixture.review-choice.hints.1` |  | Probehinweis Bild | Deneme resim ipucu |  |
| `fixture.review-choice.bubble` | curious | Probeblase Summe | Deneme toplam balonu |  |
| `fixture.review-choice.rightReaction` | proud | Proberichtig Summe | Deneme doğru toplam |  |
| `fixture.review-choice.gentleReaction` |  | Probesanft Summe | Deneme nazik toplam | **native check** |

#### Channels

- `channels.0`: screen; safety none; away from the screen: no; materials: none

#### Parameters

- `a`: a whole number from `band.a`
- `b`: a whole number from `band.b`

#### Bands

| Band | a | b |
| --- | --- | --- |
| warmup | 2 to 9 | 2 to 9 |
| climb | 2 to 20 | 2 to 20 |

#### Constraints

- `a != b`

#### Derived values

- `sum = a + b`
- `bigger = a > b`
- Answer: `sum`
- Slip 1: `sum + 1`
- Distractor 1: `sum + 2`
- KI-tty's claim holds when: `bigger`
- Why reason `first-bigger` is right when: `bigger`; misconception `order`
- Why reason `second-bigger` is right when: `not bigger`; misconception `order`

#### Ranges over the test draws

Every one of the 1000 test-draw seeds, per band.

| Value | warmup | climb |
| --- | --- | --- |
| `a` | 2 to 9 | 2 to 20 |
| `b` | 2 to 9 | 2 to 20 |
| `sum` | 5 to 17 | 5 to 39 |
| `bigger` | yes 488, no 512 | yes 510, no 490 |
| Right card | 5 to 17 | 5 to 39 |
| Slip 1 card | 6 to 18 | 6 to 40 |
| Other cards | 7 to 19 | 7 to 41 |
| KI-tty's claim holds | 488 of 1000 | 510 of 1000 |
| Why reason `first-bigger` right | 488 of 1000 | 510 of 1000 |
| Why reason `second-bigger` right | 512 of 1000 | 490 of 1000 |

#### Sample items

5 seeds per band. Show one again with `npm run content -- --show fixture.review-choice --band <band> --seed <seed>`.

##### warmup, seed 2654435761

Drawn: `a = 5`, `b = 2`. Derived: `sum = 7`, `bigger = yes`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 7 | 7 | right |
| 9 | 9 |  |
| 8 | 8 | slip 1: `sum + 1` |

KI-tty's claim holds: yes.

Right why reason: `first-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 5 und 2 | Deneme kartı 5'i ve 2'ye |

##### warmup, seed 1013904226

Drawn: `a = 5`, `b = 7`. Derived: `sum = 12`, `bigger = no`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 12 | 12 | right |
| 13 | 13 | slip 1: `sum + 1` |
| 14 | 14 |  |

KI-tty's claim holds: no, so KI-tty is wrong on purpose.

Right why reason: `second-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 5 und 7 | Deneme kartı 5'i ve 7'ye |

##### warmup, seed 3668339987

Drawn: `a = 5`, `b = 8`. Derived: `sum = 13`, `bigger = no`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 14 | 14 | slip 1: `sum + 1` |
| 13 | 13 | right |
| 15 | 15 |  |

KI-tty's claim holds: no, so KI-tty is wrong on purpose.

Right why reason: `second-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 5 und 8 | Deneme kartı 5'i ve 8'e |

##### warmup, seed 2027808452

Drawn: `a = 8`, `b = 9`. Derived: `sum = 17`, `bigger = no`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 19 | 19 |  |
| 18 | 18 | slip 1: `sum + 1` |
| 17 | 17 | right |

KI-tty's claim holds: no, so KI-tty is wrong on purpose.

Right why reason: `second-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 8 und 9 | Deneme kartı 8'i ve 9'a |

##### warmup, seed 387276917

Drawn: `a = 4`, `b = 7`. Derived: `sum = 11`, `bigger = no`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 13 | 13 |  |
| 12 | 12 | slip 1: `sum + 1` |
| 11 | 11 | right |

KI-tty's claim holds: no, so KI-tty is wrong on purpose.

Right why reason: `second-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 4 und 7 | Deneme kartı 4'ü ve 7'ye |

##### climb, seed 2654435761

Drawn: `a = 9`, `b = 17`. Derived: `sum = 26`, `bigger = no`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 26 | 26 | right |
| 28 | 28 |  |
| 27 | 27 | slip 1: `sum + 1` |

KI-tty's claim holds: no, so KI-tty is wrong on purpose.

Right why reason: `second-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 9 und 17 | Deneme kartı 9'u ve 17'ye |

##### climb, seed 1013904226

Drawn: `a = 3`, `b = 16`. Derived: `sum = 19`, `bigger = no`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 19 | 19 | right |
| 20 | 20 | slip 1: `sum + 1` |
| 21 | 21 |  |

KI-tty's claim holds: no, so KI-tty is wrong on purpose.

Right why reason: `second-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 3 und 16 | Deneme kartı 3'ü ve 16'ya |

##### climb, seed 3668339987

Drawn: `a = 14`, `b = 10`. Derived: `sum = 24`, `bigger = yes`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 25 | 25 | slip 1: `sum + 1` |
| 24 | 24 | right |
| 26 | 26 |  |

KI-tty's claim holds: yes.

Right why reason: `first-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 14 und 10 | Deneme kartı 14'ü ve 10'a |

##### climb, seed 2027808452

Drawn: `a = 18`, `b = 11`. Derived: `sum = 29`, `bigger = yes`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 31 | 31 |  |
| 30 | 30 | slip 1: `sum + 1` |
| 29 | 29 | right |

KI-tty's claim holds: yes.

Right why reason: `first-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 18 und 11 | Deneme kartı 18'i ve 11'e |

##### climb, seed 387276917

Drawn: `a = 19`, `b = 9`. Derived: `sum = 28`, `bigger = yes`.

| Card (Deutsch) | Card (Türkçe) | Role |
| --- | --- | --- |
| 30 | 30 |  |
| 29 | 29 | slip 1: `sum + 1` |
| 28 | 28 | right |

KI-tty's claim holds: yes.

Right why reason: `first-bigger`.

| Line | Deutsch | Türkçe |
| --- | --- | --- |
| `fixture.review-choice.card` | Probekarte 19 und 9 | Deneme kartı 19'u ve 9'a |
