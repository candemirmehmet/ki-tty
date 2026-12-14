# Play kit: how to write a story

A story is a folder `src/play/stories/<id>/` with `index.tsx` (default export below), `text.ts` (every
line `{ de, tr }`, new lines marked `// NEW`; Swiss German with "ss", never the sharp s; full Turkish alphabet;
no dashes) and the component. Nothing else changes: the home tile appears by itself. Open it at `/#<id>`.
Import only from `../../kit/index.ts`. Examples: `stories/apples/`, `stories/fish/`.

```tsx
// index.tsx
export default defineStory({ id: "coins", category: "zeit-geld", order: 30, title: T.title, icon: <CoinSvg size={90} />, Component: CoinsStory });
```

`category` is the door the story lives behind on the home screen (the ids are in `kit/categories.tsx`); `order` places it among the tiles behind that door. Home shows one door per category that has a story; the home button of a story leads back to its door.

**Screen.** KI-tty and her bubble sit left; your component fills the right. Return
`<><Scene>pictures</Scene><Actions>buttons</Actions></>`. A home button is always in the bar.

**KI-tty:** `const k = useKitty()` gives `k.lang`, `k.calm`, `k.t(bi)`, and
- `k.say(bi, { mood?, queue?, then? })`: shows and speaks a line; `then` runs when it is over (chain lines with it).
- `k.setMood("curious" | "thinking" | "confused" | "happy" | "proud" | "sleepy")`
- `k.react("hop" | "dance" | "sneeze" | "tumble" | "squash" | "search" | "cheer", { item? })`: `cheer` = hearts, purr, tada; `tumble` drops `item` (default apples).
- `k.setHat(node | null)`: something on her head. `k.later(ms, fn)`: a delayed step, cancelled on leaving.

**Hands on.** `<PickPlace onPlace={(pieceId, spotId) => ...}>` around `<Piece id label={bi} disabled? wiggle? layoutId?>pic</Piece>`
and `<Spot id label={bi} accepts? onClick?>contents</Spot>`. Drag, click-then-click and Enter all work; with one
accepting Spot a click places at once. You decide in `onPlace`: return `true` to keep it, `false` to refuse (add a line); the kit plays the sound.
`<ToKitty label={bi} disabled? onArrive={fn}>pic</ToKitty>` feeds KI-tty (click, drag onto her, Enter).
Give the placed copy the same `layoutId` and it flies. All targets are at least 48 px.

**UI.** `BigButton` (`tone`: go, same, diff, sun, plain), `SameOrDifferent onPick`, `Hint line`, `Txt line`,
`Card active?`, `MathCard` ("2 + 3 = 5", use "−" for minus), `TitleCard title>pics</TitleCard>`.
`BigButton pop` is hers to press when her turn begins: it pops with the pieces and is locked while KI-tty shows
something. `BigButton guide` makes the show-me hand point at it; never on the one right answer of a decision.

**A number to pick.** `<NumberChoices options={[4, 5, 6]} onPick={n => ...} picked? tried? text? say? label? disabled? guide? size? />`
shows 2 to 6 numbers, smallest first, for a prediction or a guess. The kit never judges: no right or wrong colour;
`picked` gets a neutral outline. `text={(n) => ...}` changes what a button shows (a time goes in as minutes, money
through your own helper). `tried` (paler, still tappable) is for exploring only, never in a prediction round. Never
tell options apart by their position. Use it for every number she picks: no hand-rolled number buttons.

**WHY.** `<WhyChooser reasons={[{ id, text }]} onPick={id => ...} prompt? />` shuffles 2 or 3 cards and asks
"Warum?" (`prompt={null}` for a guess). Give every wrong reason its own gentle line plus a counting help; never "falsch".

**Counting help.** `const c = useCounting()`; `c.run(key, n, { speak?, then? })` ticks 1..n with dings;
`<Pile n item={pic} shown={c.shown(key)} faded? />` draws n pictures with the badges.

**Practice.** A module constant `const SPEC: PracticeSpec<"a" | "b"> = { normal: { a: [2, 6], b: [2, 6] }, steep: { a: [7, 15], b: [7, 15] }, where: (n) => n.a > n.b }`,
then `const p = usePractice(SPEC)`. `p.next(band?)` draws numbers that never repeat the last draw.
`{p.nums && <Round key={p.round} {...p.nums} />}` and `<PracticeBar practice={p} />` ("Nochmal mit neuen Zahlen", "Steiler").
Also `drawNumbers`, `randInt`, `shuffle`.

**Art.** `AppleSvg`, `PearSvg`, `BasketSvg`, `FishSvg ghost?`, `PlateSvg`, `CoinSvg value?`, `NoteSvg value width?` (a banknote; the story names the currency), `BlockSvg color?`
(`BLOCK_COLORS`), `Person who="papa" | "mama" | "dede" | "babaanne"` (`WHO_NAME`), `HeartSvg`. Your own SVG: a
component in your folder; any ReactNode works as a picture. Names: `KIT.papa` and so on.

**Sound.** `sfx.pickUp | place | group | done | lookAgain | page | tap` for the usual moments, and
`pop | ding(n) | boing | meow | purr | chomp | sneeze | whoosh | snip | clack | tumble | tada`. All follow
the sound switch and are silent in calm mode by themselves.

| Moment | Sound | Who plays it |
|---|---|---|
| pick up a Piece (click to hold, or start a drag) | `pickUp` | kit, automatic |
| put down | `place` | kit, when `onPlace` returns `true` |
| a gentle "look again" | `lookAgain` | kit, when `onPlace` returns `false`; else the story |
| button press | `tap` | kit: `BigButton` (`quiet` turns it off), `SameOrDifferent`, why cards, top bar |
| step change, new round, other screen | `page` | kit: StepNav, browser back, `PracticeBar`, home tiles, home button |
| feeding KI-tty, counting | `whoosh`, `ding(n)` | kit: `ToKitty`, `useCounting` |
| a row or group complete | `group` | **story** calls it |
| the whole task done | `done`, or `k.react("cheer")` (tada and purr) | **story** calls it |
| `s.to()` in the story's own flow | `page` if wanted | **story** calls it |

`onPlace` may return nothing (as before): then the kit plays nothing and the story plays its own.

**Voice.** Every `k.say` line is spoken. `Hint` reads its line once, after KI-tty's current line, and again on
a click (`silent` turns that off). Lines in your own markup are not spoken: put KI-tty's words in `k.say`.

**She must always know what to do.** Three things, all needed in every step where she acts:
1. KI-tty says what to do, in doing words, before the hands-on part: what to take, where to put it, how
   (drag it, or click it and then click the place). The step's `line` or a `k.say` carries it.
2. A `Hint` under the scene repeats it in one short sentence ("Zieh die Äpfel in den Korb.").
3. A help line: `help: T.helpBuild` on the step (`StepDef.help`), or `useHelp(T.helpX)` inside a part when
   one step has several things to do in a row. KI-tty's "Was soll ich tun?" button says it (two or three short
   sentences, more patient than the hint, naming the things on screen) and shows the hand.
The show-me hand comes by itself after 9 quiet seconds: ring 1 on what to take, ring 2 on where it goes. It
finds the first free `Piece` and the first open `Spot`, a `ToKitty` piece, or the only big button. When that
would show the wrong move (several spots, only one is right; a custom button; an order), mark the right ones:
`<Piece guide>`, `<Spot guide>`, or `data-guide="from" | "to" | "tap"` on your own element (`tap` = click
here, wins over the rest). Keep `accepts` false on spots where nothing can go and nothing needs saying, so no ring shows there. Where a wrong drop
should get its own line, give the spot `accepts` and `unmarked`: the drop reaches `onPlace`, but no ring shows, it is
not the one-click place and the hand never ends there. `guide` goes only on the right spot.
Never leave her with a screen where nothing is marked, nothing is said and something must be found by trying.

**Steps.** Every story keeps its steps with `useSteps`. The stage then shows the step bar in the top bar next
to the home button: a back arrow, one dot per step, a next arrow (48 px or more, labelled "Zurück", "Weiter").
Back is off only on the first step, next only on the last; every dot jumps, also ahead. The browser's back
button goes one step back, and from the first step home. The bar hides for a story with fewer than two steps.

```tsx
type Step = "intro" | "build" | "decide" | "why" | "practice";
const STEPS: readonly StepDef<Step>[] = [            // module constant, in story order
  { id: "intro", line: T.intro, mood: "curious" },   // said when the story opens: drop your mount say
  { id: "build", line: T.scene1 },
  { id: "decide" },                                  // no line: speak in onEnter instead
  { id: "why", line: KIT.whyPrompt },
  { id: "practice", line: T.practice },
];
const s = useSteps(STEPS, {
  onEnter: (id) => {                                  // the bar brought her here: set up this step fresh,
    setPlaced(id === "build" || id === "intro" ? {} : FULL); // as if every step before it were done
    if (id === "decide") k.say(T.claim, { mood: "proud", then: () => k.say(T.question) });
    if (id === "practice") practice.next();
  },
});
// in your own flow (a click, a `then`): s.to("decide") instead of setStep("decide")
return <>{s.step === "build" && <Board key={s.visit} />}</>;
```

`s.step`, `s.index`, `s.count`, `s.reached` (furthest index), `s.visit` (key that changes on every fresh start).
`s.go(id)`, `s.next()`, `s.back()` start a step fresh: speech, pending `then` and `later` and kit counting stop,
mood goes to the step's `mood` (default curious), `onEnter(id)` runs, then the step's `line` is said.
`s.to(id)` only changes the step, for the story's own flow. The hat stays: clear it in `onEnter` if needed.

**Rules.** Shape: scene, hands on, decide, WHY, the idea and what it is good for, practice; KI-tty wrong on purpose
once where it fits. No timers, scores, stars or counts of right and wrong. In calm mode (`k.calm`) nothing moves:
give loops and transforms a calm variant (`initial={{ opacity: 0 }}`). Mount effects only `say`, `setMood`,
`setHat`; start `later` chains from clicks (React StrictMode runs mount effects twice). Story CSS goes in a
`<style href="ki-tty-<id>" precedence="default">` with class names prefixed by your id.

## Whose turn it is (`turn.tsx`)

Every story shows it the same way. Three states:

- **Yours.** A `Piece` can be taken. KI-tty talking never locks anything: do not unlock on the end of a line.
- **Schau zu.** KI-tty moves things herself. Call `useWatch(showing)` with true for as long as her show runs.
  The kit locks every `Piece`, `Spot` and `ToKitty`, dims the board and shows the badge; at the end it chimes, pops the
  pieces and says "Du bist dran". Do not pass `disabled` to pieces for this, and do not write a "watch" hint.
- **Not yet.** A `Piece` with `disabled` belongs to a later part of the step. A tap on it reads the step's
  help and shows the hand.

Pieces carry `aria-disabled`, never the native `disabled`: style a locked piece with
`.pl-piece[aria-disabled="true"]`.

Anything that is not a `Piece` but is hers to press when her turn begins (a digit pad, a "bundle" button)
gets `data-pop`, so it pops with the pieces. Never put it on the one right answer. Such a control of your own
must also stay still during a show: `const watching = useWatching()`, then `aria-disabled={watching}` and in its
click handler `if (watching) { nudgeWatch(); return; }`.
The help button never cancels a `then`: no story needs its own guard for that.

## Nothing from before plays into what comes next

Three rules for every story, because a leftover line or timer says the wrong thing at the wrong moment and a
dropped `then` can leave a board she cannot finish:

1. **Every answer handler starts with `k.cut()`** (a pick, a reason, a decision, leaving a round, starting a new
   sum). It stops the line being said, its `then`, every `k.later` and all counting. `s.go` does the same by
   itself; `s.to` does not.
2. **A board change never waits inside a `then` or a `later`.** A new line drops the `then` before it. Change the
   state at once and let the line only talk about it, or set the state again at the start of the next handler.
3. **Spoken counting goes through `useCounting`**: `c.run(key, n, { say: (i) => String(i * 5) })` for a running
   total. A loop of `k.later` with `k.say` cannot be stopped by `c.clear()` and puts numbers into her bubble.

Asides (replay, the help button, a hint click, a tap on a not-yet piece, the sneeze) cut the line being said, and
that line's `then` runs when the aside is over. The cut line is not said again. The reason cards of `WhyChooser`
are locked during a show, like pieces.

## The words (`numbers.ts`, `npm run text:check`)

Rules for every line in a `text.ts`, checked by `npm run text:check`:

1. **Say what is and what to do.** "Mal 10 zieht jede Ziffer ein Haus nach links." Never "nicht zwei", never "do not". A
   wrong claim she must judge (a KI-tty mistake, a wrong reason card) and a fact that is itself a "not" ("2 minus 5 geht
   nicht") stay, marked on their line with `// neg-ok: <why>`.
2. **A number next to a word goes through `numbers.ts`** (import it directly in `text.ts`, not through the kit index):
   `count(n, { de: ["Setzling", "Setzlinge"], tr: "fide" })`, `sein(n)`, `one(n, "wohnt", "wohnen")`, Turkish `trToo(n)`
   ("3 de", "6 da") and `trCase(n, "abl")` ("3'ten"). A number that can never be 1 is marked `// num-ok: <why>`.
3. **One word for one thing.** Entering practice is `KIT.practise`, a new round is `KIT.again`. Turkish family words are
   common nouns: "dedenin", "babaannene", "annenin". "kâse" has its circumflex.
