# Review sheet: `swap-multi`

Review state: **draft** (a release build leaves this module out)

Written by `npm run content` from `swap-multi.yaml`; change the source, not this sheet.

## Summary

- 0 scenarios, 1 practice generator, 13 lines.
- Native check (a native speaker reads these before approval): none.
- Compiler warnings: none.

## Scenarios

None in this module.

## Practice generators

### `fixture.swap-multi`

Big idea `fixture.swap`, checker MULTI, widget `swap-cards`, answer step do.

Purpose training, tool none, production no, meta moment `none`.

#### Templates

Templates show the source text. `{a}` is the number a in digits; `{a:word.m}` and `{a:word.f}` its German word (ein, eine); `{a:acc}`, `{a:dat}`, `{a:loc}` and `{a:abl}` the number with its Turkish suffix (7'yi, 4'e, 6'da, 3'ten); `{tr:...}` in a German text and `{de:...}` in a Turkish text are words in the other language.

| Line | Mood | Deutsch | Türkçe | Marks |
| --- | --- | --- | --- | --- |
| `bubble` | curious | Probeblase Tauschen | Deneme değiştirme balonu |  |
| `card` |  | Probekarte {a} und {b} | Deneme kartı {a} ve {b} |  |
| `channels.0.prompt` |  | Probeauftrag Tauschen | Deneme değiştirme görevi |  |
| `hints.0` |  | Probehinweis Strategie | Deneme strateji ipucu |  |
| `hints.1` |  | Probehinweis Bild | Deneme resim ipucu |  |
| `hints.2` |  | Probehinweis erster Schritt | Deneme ilk adım ipucu |  |
| `slips.0.reaction`<br>after slip `face == plus or face == times or face == minus` |  | Probereaktion Minuskarte | Deneme eksi kartı tepkisi |  |
| `rightReaction` | happy | Proberichtig Tauschen | Deneme doğru değiştirme |  |
| `gentleReaction` |  | Probesanft Tauschen | Deneme nazik değiştirme |  |

Cards from the card generator `face-cards`; a card is right when its face's belongs holds.

| Face | Deutsch | Türkçe | Belongs when | Props | Marks |
| --- | --- | --- | --- | --- | --- |
| `plus` | {a} + {b}<br>*spoken:* {a} plus {b} | {a} + {b}<br>*spoken:* {a} artı {b} | `a + b == b + a` | `left = a`, `right = b`, `sign = face` |  |
| `times` | {a} × {b}<br>*spoken:* {a} mal {b} | {a} × {b}<br>*spoken:* {a} kere {b} | `a * b == b * a` | `left = a`, `right = b`, `sign = face` |  |
| `minus` | {a} − {b}<br>*spoken:* {a} minus {b} | {a} − {b}<br>*spoken:* {a} eksi {b} | `a - b == b - a` | `left = a`, `right = b`, `sign = face` |  |
| `divide` | {a} : {b}<br>*spoken:* {a} geteilt durch {b} | {a} : {b}<br>*spoken:* {a} bölü {b} | `a / b == b / a` | `left = a`, `right = b`, `sign = face` |  |

Card constraints:

- `face != divide or whole(a / b)`

#### Channels

- `channels.0`: screen; safety none; away from the screen: no; materials: none

#### Parameters

- `a`: a whole number from `band.a`
- `b`: a whole number from `band.b`

#### Bands

| Band | a | b | cards |
| --- | --- | --- | --- |
| warmup | 2 to 9 | 2 to 9 | 3 to 4 |
| climb | 2 to 20 | 2 to 20 | 3 to 4 |

#### Constraints

- `a != b`

#### Derived values

- `total = a + b`
- Answer: every card whose face's belongs holds (see the cards above)
- Slip `slips.0`: `face == plus or face == times or face == minus`

#### Ranges over the test draws

Every one of the 1000 test-draw seeds, per band.

| Value | warmup | climb |
| --- | --- | --- |
| `a` | 2 to 9 | 2 to 20 |
| `b` | 2 to 9 | 2 to 20 |
| `total` | 5 to 17 | 5 to 39 |
| Right card | `2 + 3`, `2 + 4`, `2 + 5`, `2 + 6`, `2 + 7`, `2 + 8`, `2 + 9`, `2 × 3`, and 104 more | `10 + 11`, `10 + 12`, `10 + 13`, `10 + 14`, `10 + 15`, `10 + 16`, `10 + 17`, `10 + 18`, and 590 more |
| Slip `slips.0` card | `2 + 3`, `2 + 4`, `2 + 5`, `2 + 6`, `2 + 7`, `2 + 8`, `2 + 9`, `2 × 3`, and 160 more | `10 + 11`, `10 + 12`, `10 + 13`, `10 + 14`, `10 + 15`, `10 + 16`, `10 + 17`, `10 + 18`, and 889 more |
| Other cards | `4 : 2`, `6 : 2`, `6 : 3`, `8 : 2`, `8 : 4`, `9 : 3` | `10 : 2`, `10 : 5`, `12 : 2`, `12 : 3`, `12 : 4`, `12 : 6`, `14 : 2`, `14 : 7`, and 19 more |

#### Sample items

5 seeds per band. Show one again with `npm run content -- --src <source folder> --show fixture.swap-multi --band <band> --seed <seed>`.

##### warmup

| Sample | Seed | Drawn | Cards | Card (Deutsch) | Card (Türkçe) |
| --- | --- | --- | --- | --- | --- |
| warmup 1 of 5 | 2654435761 | `a = 5`, `b = 2`; `total = 7` | **5 + 2**, **5 × 2**, 5 − 2 (slip `slips.0`) | Probekarte 5 und 2 | Deneme kartı 5 ve 2 |
| warmup 2 of 5 | 1013904226 | `a = 8`, `b = 2`; `total = 10` | 8 : 2, **8 × 2**, **8 + 2**, 8 − 2 (slip `slips.0`) | Probekarte 8 und 2 | Deneme kartı 8 ve 2 |
| warmup 3 of 5 | 3668339987 | `a = 3`, `b = 9`; `total = 12` | **3 × 9**, **3 + 9**, 3 − 9 (slip `slips.0`) | Probekarte 3 und 9 | Deneme kartı 3 ve 9 |
| warmup 4 of 5 | 2027808452 | `a = 6`, `b = 2`; `total = 8` | **6 + 2**, 6 − 2 (slip `slips.0`), 6 : 2, **6 × 2** | Probekarte 6 und 2 | Deneme kartı 6 ve 2 |
| warmup 5 of 5 | 387276917 | `a = 4`, `b = 2`; `total = 6` | 4 − 2 (slip `slips.0`), 4 : 2, **4 × 2**, **4 + 2** | Probekarte 4 und 2 | Deneme kartı 4 ve 2 |

| Sample | Line | Deutsch | Türkçe |
| --- | --- | --- | --- |
| warmup 1 of 5 | card 1 of 3 | 5 + 2<br>*spoken:* 5 plus 2 | 5 + 2<br>*spoken:* 5 artı 2 |
| warmup 1 of 5 | card 2 of 3 | 5 × 2<br>*spoken:* 5 mal 2 | 5 × 2<br>*spoken:* 5 kere 2 |
| warmup 1 of 5 | card 3 of 3 | 5 − 2<br>*spoken:* 5 minus 2 | 5 − 2<br>*spoken:* 5 eksi 2 |
| warmup 2 of 5 | card 1 of 4 | 8 : 2<br>*spoken:* 8 geteilt durch 2 | 8 : 2<br>*spoken:* 8 bölü 2 |
| warmup 2 of 5 | card 2 of 4 | 8 × 2<br>*spoken:* 8 mal 2 | 8 × 2<br>*spoken:* 8 kere 2 |
| warmup 2 of 5 | card 3 of 4 | 8 + 2<br>*spoken:* 8 plus 2 | 8 + 2<br>*spoken:* 8 artı 2 |
| warmup 2 of 5 | card 4 of 4 | 8 − 2<br>*spoken:* 8 minus 2 | 8 − 2<br>*spoken:* 8 eksi 2 |
| warmup 3 of 5 | card 1 of 3 | 3 × 9<br>*spoken:* 3 mal 9 | 3 × 9<br>*spoken:* 3 kere 9 |
| warmup 3 of 5 | card 2 of 3 | 3 + 9<br>*spoken:* 3 plus 9 | 3 + 9<br>*spoken:* 3 artı 9 |
| warmup 3 of 5 | card 3 of 3 | 3 − 9<br>*spoken:* 3 minus 9 | 3 − 9<br>*spoken:* 3 eksi 9 |
| warmup 4 of 5 | card 1 of 4 | 6 + 2<br>*spoken:* 6 plus 2 | 6 + 2<br>*spoken:* 6 artı 2 |
| warmup 4 of 5 | card 2 of 4 | 6 − 2<br>*spoken:* 6 minus 2 | 6 − 2<br>*spoken:* 6 eksi 2 |
| warmup 4 of 5 | card 3 of 4 | 6 : 2<br>*spoken:* 6 geteilt durch 2 | 6 : 2<br>*spoken:* 6 bölü 2 |
| warmup 4 of 5 | card 4 of 4 | 6 × 2<br>*spoken:* 6 mal 2 | 6 × 2<br>*spoken:* 6 kere 2 |
| warmup 5 of 5 | card 1 of 4 | 4 − 2<br>*spoken:* 4 minus 2 | 4 − 2<br>*spoken:* 4 eksi 2 |
| warmup 5 of 5 | card 2 of 4 | 4 : 2<br>*spoken:* 4 geteilt durch 2 | 4 : 2<br>*spoken:* 4 bölü 2 |
| warmup 5 of 5 | card 3 of 4 | 4 × 2<br>*spoken:* 4 mal 2 | 4 × 2<br>*spoken:* 4 kere 2 |
| warmup 5 of 5 | card 4 of 4 | 4 + 2<br>*spoken:* 4 plus 2 | 4 + 2<br>*spoken:* 4 artı 2 |

##### climb

| Sample | Seed | Drawn | Cards | Card (Deutsch) | Card (Türkçe) |
| --- | --- | --- | --- | --- | --- |
| climb 1 of 5 | 2654435761 | `a = 2`, `b = 7`; `total = 9` | **2 × 7**, 2 − 7 (slip `slips.0`), **2 + 7** | Probekarte 2 und 7 | Deneme kartı 2 ve 7 |
| climb 2 of 5 | 1013904226 | `a = 12`, `b = 6`; `total = 18` | 12 : 6, 12 − 6 (slip `slips.0`), **12 × 6** | Probekarte 12 und 6 | Deneme kartı 12 ve 6 |
| climb 3 of 5 | 3668339987 | `a = 9`, `b = 11`; `total = 20` | 9 − 11 (slip `slips.0`), **9 × 11**, **9 + 11** | Probekarte 9 und 11 | Deneme kartı 9 ve 11 |
| climb 4 of 5 | 2027808452 | `a = 12`, `b = 6`; `total = 18` | 12 : 6, 12 − 6 (slip `slips.0`), **12 + 6** | Probekarte 12 und 6 | Deneme kartı 12 ve 6 |
| climb 5 of 5 | 387276917 | `a = 4`, `b = 15`; `total = 19` | **4 × 15**, 4 − 15 (slip `slips.0`), **4 + 15** | Probekarte 4 und 15 | Deneme kartı 4 ve 15 |

| Sample | Line | Deutsch | Türkçe |
| --- | --- | --- | --- |
| climb 1 of 5 | card 1 of 3 | 2 × 7<br>*spoken:* 2 mal 7 | 2 × 7<br>*spoken:* 2 kere 7 |
| climb 1 of 5 | card 2 of 3 | 2 − 7<br>*spoken:* 2 minus 7 | 2 − 7<br>*spoken:* 2 eksi 7 |
| climb 1 of 5 | card 3 of 3 | 2 + 7<br>*spoken:* 2 plus 7 | 2 + 7<br>*spoken:* 2 artı 7 |
| climb 2 of 5 | card 1 of 3 | 12 : 6<br>*spoken:* 12 geteilt durch 6 | 12 : 6<br>*spoken:* 12 bölü 6 |
| climb 2 of 5 | card 2 of 3 | 12 − 6<br>*spoken:* 12 minus 6 | 12 − 6<br>*spoken:* 12 eksi 6 |
| climb 2 of 5 | card 3 of 3 | 12 × 6<br>*spoken:* 12 mal 6 | 12 × 6<br>*spoken:* 12 kere 6 |
| climb 3 of 5 | card 1 of 3 | 9 − 11<br>*spoken:* 9 minus 11 | 9 − 11<br>*spoken:* 9 eksi 11 |
| climb 3 of 5 | card 2 of 3 | 9 × 11<br>*spoken:* 9 mal 11 | 9 × 11<br>*spoken:* 9 kere 11 |
| climb 3 of 5 | card 3 of 3 | 9 + 11<br>*spoken:* 9 plus 11 | 9 + 11<br>*spoken:* 9 artı 11 |
| climb 4 of 5 | card 1 of 3 | 12 : 6<br>*spoken:* 12 geteilt durch 6 | 12 : 6<br>*spoken:* 12 bölü 6 |
| climb 4 of 5 | card 2 of 3 | 12 − 6<br>*spoken:* 12 minus 6 | 12 − 6<br>*spoken:* 12 eksi 6 |
| climb 4 of 5 | card 3 of 3 | 12 + 6<br>*spoken:* 12 plus 6 | 12 + 6<br>*spoken:* 12 artı 6 |
| climb 5 of 5 | card 1 of 3 | 4 × 15<br>*spoken:* 4 mal 15 | 4 × 15<br>*spoken:* 4 kere 15 |
| climb 5 of 5 | card 2 of 3 | 4 − 15<br>*spoken:* 4 minus 15 | 4 − 15<br>*spoken:* 4 eksi 15 |
| climb 5 of 5 | card 3 of 3 | 4 + 15<br>*spoken:* 4 plus 15 | 4 + 15<br>*spoken:* 4 artı 15 |
