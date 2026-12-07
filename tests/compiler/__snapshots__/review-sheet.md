# Review sheet: `review-sheet`

Review state: **draft** (a release build leaves this module out)

Written by `npm run content` from `review-sheet.yaml`; change the source, not this sheet.

## Summary

- 1 scenario, 1 practice generator, 38 lines.
- Native check (a native speaker reads these before approval):
  - `fixture.review-scene.steps.0.lines.1`: Turkish (the German text holds a Turkish part)
  - `fixture.review-choice.gentleReaction`: German and Turkish
- Compiler warnings: none.

## Scenarios

### `fixture.review-scene`

Level warmup, big idea `fixture.review`, purpose training.

Tool none, production no, meta moment `none`, callback to none.

| Line | Mood | Deutsch | Türkçe | Marks |
| --- | --- | --- | --- | --- |
| `bubble` | curious | Probeblase Rückblick | Deneme gözden geçirme balonu |  |
| `card` |  | Probekarte Rückblick | Deneme kartı gözden geçirme |  |
| `channels.0.prompt` |  | Probeauftrag Rückblick | Deneme gözden geçirme görevi |  |
| `channels.1.materials.0` |  | Probepapier | Deneme kağıdı |  |
| `channels.1.materials.1` |  | Probestift | Deneme kalemi |  |
| `channels.1.prompt` |  | Probeauftrag Hände | Deneme eller görevi |  |
| `hints.0` |  | Probehinweis Strategie | Deneme strateji ipucu |  |
| `hints.1` |  | Probehinweis Bild | Deneme resim ipucu |  |
| `steps.0.lines.0` | thinking | Probeszene 3 \* 4<br>*spoken:* Probeszene drei mal vier | Deneme sahne 3 \* 4<br>*spoken:* Deneme sahne üç çarpı dört |  |
| `steps.0.lines.1` |  | Probeszene mit elma gemischt<br>*source:* Probeszene mit {tr:elma} gemischt | Deneme karışık sahne | **native check: Turkish** |
| `steps.0.lines.2` |  | Probebehauptung Katze | Deneme kedi iddiası | claim, audio: parent |
| `steps.1.options.0.text` |  | Probeoption stimmt | Deneme seçenek doğru |  |
| `steps.1.options.1.text` |  | Probeoption stimmt nicht | Deneme seçenek tutmuyor |  |
| `steps.1.expectedSlips.0.reaction` |  | Probereaktion zugestimmt | Deneme katılma tepkisi |  |
| `steps.1.rightReaction` | proud | Proberichtig Rückblick | Deneme doğru gözden geçirme |  |
| `steps.1.gentleReaction` |  | Probesanft Rückblick | Deneme nazik gözden geçirme |  |
| `steps.2.prompt` |  | Probefrage Warum Rückblick | Deneme neden sorusu gözden geçirme |  |
| `steps.2.options.0.text` |  | Probegrund gezählt | Deneme sebebi sayıldı |  |
| `steps.2.options.1.text` |  | Probegrund geraten | Deneme sebebi tahmin |  |
| `steps.2.options.1.reaction` |  | Probereaktion geraten | Deneme tahmin tepkisi |  |
| `steps.2.rightReaction` |  | Proberichtig Warum Rückblick | Deneme doğru neden gözden geçirme |  |
| `steps.2.gentleReaction` |  | Probesanft Warum Rückblick | Deneme nazik neden gözden geçirme |  |

#### Answer key

- `steps.1` (decide, widget `select-cards`): right: `disagree` (Probeoption stimmt nicht); expected slip `agree` (Probeoption stimmt), reaction `steps.1.expectedSlips.0.reaction`; **KI-tty is wrong on purpose** in this step
- `steps.2` (why, widget `why-cards`): reason `count` (Probegrund gezählt) right; reason `guess` (Probegrund geraten) wrong, misconception `guessing`

#### Channels

- `channels.0`: screen; safety none; away from the screen: no; materials: none
- `channels.1`: hands; safety together; away from the screen: **yes**; twin seated; materials:
  - `channels.1.materials.0` (Probepapier)
  - `channels.1.materials.1` (Probestift)

## Practice generators

### `fixture.review-choice`

Big idea `fixture.review`, checker CHOICE, widget `select-cards`, answer step compare.

Purpose training, tool none, production no, meta moment `none`.

#### Templates

Templates show the source text. `{a}` is the number a in digits; `{a:word.m}` and `{a:word.f}` its German word (ein, eine); `{a:acc}`, `{a:dat}`, `{a:loc}` and `{a:abl}` the number with its Turkish suffix (7'yi, 4'e, 6'da, 3'ten); `{tr:...}` in a German text and `{de:...}` in a Turkish text are words in the other language.

| Line | Mood | Deutsch | Türkçe | Marks |
| --- | --- | --- | --- | --- |
| `bubble` | curious | Probeblase Summe | Deneme toplam balonu |  |
| `card` |  | Probekarte {a} und {b} | Deneme kartı {a:acc} ve {b:dat} |  |
| `channels.0.prompt` |  | Probeauftrag Summe | Deneme toplam görevi |  |
| `claim.line` | thinking | Probebehauptung erste grösser | Deneme iddiası ilk büyük |  |
| `hints.0` |  | Probehinweis Strategie | Deneme strateji ipucu |  |
| `hints.1` |  | Probehinweis Bild | Deneme resim ipucu |  |
| `slips.0.reaction`<br>after slip `sum + 1` |  | Probereaktion eins zu viel | Deneme bir fazla tepkisi |  |
| `rightReaction` | proud | Proberichtig Summe | Deneme doğru toplam |  |
| `gentleReaction` |  | Probesanft Summe | Deneme nazik toplam | **native check: German and Turkish** |
| `why.prompt` |  | Probefrage Warum | Deneme neden sorusu |  |
| `why.options.0.text` |  | Probegrund erste grösser | Deneme sebebi ilk büyük |  |
| `why.options.0.reaction` |  | Probereaktion erste | Deneme ilk tepkisi |  |
| `why.options.1.text` |  | Probegrund zweite grösser | Deneme sebebi ikinci büyük |  |
| `why.options.1.reaction` |  | Probereaktion zweite | Deneme ikinci tepkisi |  |
| `why.rightReaction` |  | Proberichtig Warum | Deneme doğru neden |  |
| `why.gentleReaction` |  | Probesanft Warum | Deneme nazik neden |  |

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
- Slip `slips.0`: `sum + 1`
- Distractor 1: `sum + 2`
- KI-tty's claim holds when: `bigger`
- Why reason `first-bigger` (Probegrund erste grösser) is right when: `bigger`; misconception `order`
- Why reason `second-bigger` (Probegrund zweite grösser) is right when: `not bigger`; misconception `order`

#### Ranges over the test draws

Every one of the 1000 test-draw seeds, per band.

| Value | warmup | climb |
| --- | --- | --- |
| `a` | 2 to 9 | 2 to 20 |
| `b` | 2 to 9 | 2 to 20 |
| `sum` | 5 to 17 | 5 to 39 |
| `bigger` | yes 488, no 512 | yes 510, no 490 |
| Right card | 5 to 17 | 5 to 39 |
| Slip `slips.0` card | 6 to 18 | 6 to 40 |
| Other cards | 7 to 19 | 7 to 41 |
| KI-tty's claim holds | 488 of 1000 | 510 of 1000 |
| Why reason `first-bigger` (Probegrund erste grösser) right | 488 of 1000 | 510 of 1000 |
| Why reason `second-bigger` (Probegrund zweite grösser) right | 512 of 1000 | 490 of 1000 |

#### Sample items

5 seeds per band. Show one again with `npm run content -- --src <source folder> --show fixture.review-choice --band <band> --seed <seed>`.

##### warmup

| Sample | Seed | Drawn | Cards | KI-tty's claim holds | Right why reason | Card (Deutsch) | Card (Türkçe) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| warmup 1 of 5 | 2654435761 | `a = 5`, `b = 2`; `sum = 7`, `bigger = yes` | **7**, 9, 8 (slip `slips.0`) | yes | `first-bigger` (Probegrund erste grösser) | Probekarte 5 und 2 | Deneme kartı 5'i ve 2'ye |
| warmup 2 of 5 | 1013904226 | `a = 5`, `b = 7`; `sum = 12`, `bigger = no` | **12**, 13 (slip `slips.0`), 14 | no, so KI-tty is wrong on purpose | `second-bigger` (Probegrund zweite grösser) | Probekarte 5 und 7 | Deneme kartı 5'i ve 7'ye |
| warmup 3 of 5 | 3668339987 | `a = 5`, `b = 8`; `sum = 13`, `bigger = no` | 14 (slip `slips.0`), **13**, 15 | no, so KI-tty is wrong on purpose | `second-bigger` (Probegrund zweite grösser) | Probekarte 5 und 8 | Deneme kartı 5'i ve 8'e |
| warmup 4 of 5 | 2027808452 | `a = 8`, `b = 9`; `sum = 17`, `bigger = no` | 19, 18 (slip `slips.0`), **17** | no, so KI-tty is wrong on purpose | `second-bigger` (Probegrund zweite grösser) | Probekarte 8 und 9 | Deneme kartı 8'i ve 9'a |
| warmup 5 of 5 | 387276917 | `a = 4`, `b = 7`; `sum = 11`, `bigger = no` | 13, 12 (slip `slips.0`), **11** | no, so KI-tty is wrong on purpose | `second-bigger` (Probegrund zweite grösser) | Probekarte 4 und 7 | Deneme kartı 4'ü ve 7'ye |

##### climb

| Sample | Seed | Drawn | Cards | KI-tty's claim holds | Right why reason | Card (Deutsch) | Card (Türkçe) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| climb 1 of 5 | 2654435761 | `a = 9`, `b = 17`; `sum = 26`, `bigger = no` | **26**, 28, 27 (slip `slips.0`) | no, so KI-tty is wrong on purpose | `second-bigger` (Probegrund zweite grösser) | Probekarte 9 und 17 | Deneme kartı 9'u ve 17'ye |
| climb 2 of 5 | 1013904226 | `a = 3`, `b = 16`; `sum = 19`, `bigger = no` | **19**, 20 (slip `slips.0`), 21 | no, so KI-tty is wrong on purpose | `second-bigger` (Probegrund zweite grösser) | Probekarte 3 und 16 | Deneme kartı 3'ü ve 16'ya |
| climb 3 of 5 | 3668339987 | `a = 14`, `b = 10`; `sum = 24`, `bigger = yes` | 25 (slip `slips.0`), **24**, 26 | yes | `first-bigger` (Probegrund erste grösser) | Probekarte 14 und 10 | Deneme kartı 14'ü ve 10'a |
| climb 4 of 5 | 2027808452 | `a = 18`, `b = 11`; `sum = 29`, `bigger = yes` | 31, 30 (slip `slips.0`), **29** | yes | `first-bigger` (Probegrund erste grösser) | Probekarte 18 und 11 | Deneme kartı 18'i ve 11'e |
| climb 5 of 5 | 387276917 | `a = 19`, `b = 9`; `sum = 28`, `bigger = yes` | 30, 29 (slip `slips.0`), **28** | yes | `first-bigger` (Probegrund erste grösser) | Probekarte 19 und 9 | Deneme kartı 19'u ve 9'a |
