# Play kit: how to write a story

A story is a folder `src/play/stories/<id>/` with `index.tsx` (default export below), `text.ts` (every
line `{ de, tr }`, new lines marked `// NEW`; Swiss German with "ss", never the sharp s; full Turkish alphabet;
no dashes) and the component. Nothing else changes: the home tile appears by itself. Open it at `/#<id>`.
Import only from `../../kit/index.ts`. Examples: `stories/apples/`, `stories/fish/`.

```tsx
// index.tsx
export default defineStory({
  id: "coins", category: "zeit-geld", order: 30, title: T.title, icon: <CoinSvg size={90} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.CoinsStory)),
});
```

`lazyStory` keeps the story's code in its own chunk, loaded when she opens it (a door preloads its tiles'
stories), so the home screen does not wait for every story. Do not import `Story.tsx` statically in
`index.tsx`: the chunk would fold back into the app's first load. The tile's `title` and `icon` load with the app.

`category` is the door the story lives behind on the home screen (the ids are in `kit/categories.tsx`); `order` places it among the tiles behind that door. Home shows one door per category that has a story; the home button of a story leads back to its door. A door with more than six stories shows smaller tiles in more columns (`.pl-tiles[data-many]` in `play.css`), so ten fit without scrolling at 1024 x 768 and on the tablet both ways round; the story icons are scaled to 0.64 there, so an icon drawn for the 110 px tile must stay within 126 px. The door `messen` (Messen / Ölçme, a kitchen weight on aqua `#a3e4db`) hangs after `zeit-geld`; like every door it shows only once a story lives behind it. Twelve doors fill two rows of six.

**Screen.** KI-tty and her bubble sit left; your component fills the right. Return
`<><Scene>pictures</Scene><Actions>buttons</Actions></>`. A home button is always in the bar. A story that throws goes Home;
KI-tty asks `KIT.homeAsk`. Below 1100 px wide the top bar is compact: the logo and the word on the
home button are hidden visually (screen readers still read them), and below 900 px the step bar takes its own row.
Button fills carry dark ink (`--ink`) and every button in the story and the step bar shows a 4 px violet ring on
keyboard focus (`play.css`): kit buttons, `Piece`, `Spot`, `Hint` and a story's own buttons alike, so a story needs
no focus rule of its own. A `TurnButton` draws it on its disc.
On an upright tablet (portrait below 1100 px) KI-tty and her bubble sit in one row above the story, the bubble
left of the cat with its tail pointing at her; the story gets the full width (about 768 x 870 at 800 x 1280). The
switch is CSS only, so turning the tablet keeps the step and its state. Side by side, the story alone sets the
height: KI-tty's column takes what the story leaves (CSS size containment), and a long line scrolls inside her
bubble, so she never makes the page scroll (1024 x 768 included). Heights use `dvh` (with a `vh` fallback) so
the browser's bars never push the cat off the screen. Hover looks live in `@media (hover: hover)`: a finger tap
leaves nothing lit, and a story's own hover rule goes there too.

**KI-tty:** `const k = useKitty()` gives `k.lang`, `k.calm`, `k.t(bi)`, and
- `k.say(bi, { mood?, queue?, then? })`: shows and speaks a line; `then` runs when it is over (chain lines with it).
  `then` always runs once: after a clip, the device voice, an aside that cut the line (it runs after the aside), a
  silent line (after the time it would take) or a lost end event (at the latest twice that plus 4 s). Only a new line
  without `queue`, `k.cut()`, a step change or the home button drop it. So no story keeps a fallback timer beside a
  `then` (no `sayThen`, no fixed `k.later` for the same move) (B5).
- `k.setMood("curious" | "thinking" | "confused" | "happy" | "proud" | "sleepy")`
- `k.react("hop" | "dance" | "sneeze" | "tumble" | "squash" | "search" | "cheer" | "wrongPick", { item? })`: `cheer` = hearts, purr, tada; `tumble` drops `item` (default apples) and is for KI-tty's own mistake.
  `wrongPick` is for her wrong pick, and every wrong pick calls it: KI-tty only looks thoughtful (`WRONG_PICK` in
  `tuning.ts`, playtest pending D23), no tumble, and the sound only if `WRONG_PICK.sound` (O1: no sound). A story never
  plays `sfx.lookAgain` (or `group`, `boing`) for her wrong pick itself; a refused drop (`onPlace` false) follows the same knob (B1).
  `tumble` is the one reaction when she catches KI-tty's own mistake (a claim she judged wrong), in every story; not
  `hop`, `sneeze` or a mood alone (B18).
- **Her right answer** (B7): `celebrate(k, "step")` (one right pick, a row filled: `done`) or `celebrate(k, "task")`
  (the task or round solved: `k.react("cheer")`). Never `sfx.done()` and a cheer together; the kit plays one rising chord
  per moment anyway (`done` and `tada` within 250 ms sound once).
- **Sleep.** After 30 quiet seconds KI-tty falls asleep (not in calm mode). She stays awake while she speaks, while
  her show runs and while a decision (`Decision`, JudgeButtons, WhyChooser, NumberChoices) is on screen. A click or key
  wakes her with a meow and a wake line; a tap on her bubble wakes her silently, so the button under the finger works.
  `k.say` wakes her too. In development a line longer than `MAX_LINE` logs a warning.
- `k.setHat(node | null)`: something on her head. `k.later(ms, fn)`: a delayed step, cancelled on leaving.

**Hands on.** `<PickPlace onPlace={(pieceId, spotId) => ...}>` around `<Piece id label={bi} disabled? wiggle? layoutId?>pic</Piece>`
and `<Spot id label={bi} accepts? onClick?>contents</Spot>`. Drag, click-then-click and Enter all work; with one
accepting Spot a click places at once. You decide in `onPlace`: return `true` to keep it, `false` to refuse (add a line); the kit plays the sound.
`<Piece onTap>`: a click or Enter without a drag calls `onTap` instead of picking the piece up (no one-click place, no
sound: you play it); a drag still drags, and a locked or watched piece answers as usual. A Piece's click never reaches a
Spot around it, so the Spot gets clicks on its own surface only (no story nests one today).
`<ToKitty label={bi} disabled? onArrive={fn}>pic</ToKitty>` feeds KI-tty (click, drag onto her, Enter).
Give the placed copy the same `layoutId` and it flies. All targets are at least 48 px.
Touch: a drop is read at the finger's client point (`dropPoint` in `pointer.ts`); the click that ends a mouse drag is
ignored (`clickIsDragTail`, `DRAG_TAIL_MS`), and the next pointer down clears it, so her next tap after a touch drag counts.

**UI.** `BigButton` (`tone`: go, same, diff, sun, plain), `Hint line`, `Txt line`,
`Card active?`, `MathCard` ("2 + 3 = 5", use "−" for minus), `TitleCard title>pics</TitleCard>`.
`BigButton pop` is hers to press when her turn begins: it pops with the pieces and is locked while KI-tty shows
something. `BigButton guide` makes the show-me hand point at it; inside a Decision it is ignored.
`BigButton notYet` is not open yet: it stays tappable, and a tap reads the help (or the hint) and shows the hand.
`<StartButton onClick quiet? pop? />` is "Los geht's! ▶" in the green `go` tone; use it for every start button. The
show-me hand always points at it (it is the way on), so it has no `guide` (B9).
`<NextButton onClick guide? quiet? />` is "Weiter ▶" in the `go` tone, the one in-board way on from a finished part (B3):
locked while KI-tty shows something (a tap nudges the badge), and the hand points at it unless `guide={false}` (a
decision waits beside it). `BigButton lock` is that lock without `pop` (it does not pop with the pieces). No story
builds its own Weiter. The step bar's arrows are navigation and stay free during a show, like `BackArrow`.
`<BackPill onClick />` is the labelled way back, "◀ Zurück" / "◀ Geri" as a white pill (B4): where a story showed a
word for back (inside an extra example or a practice round). It turns the page and is never locked. `BackArrow` (the
round 52 px icon) stays where a story has it; no story draws its own back button. `arrowInName` keeps a pill whose
accessible name is "◀ Zurück" today (no aria-hidden arrow, word in `Txt`) exactly as it reads.
`<TapButton onClick notYet? disabled? quiet? ...button props>` is a story's own `<button>` under the kit's tap rule (B6):
`aria-disabled` and a nudge during a show, `notYet` answers with the help and the hand, else the tap sound and
`onClick`. Every raw `<button>` she presses in a story is a TapButton (or uses `useTapGate`); `<MotionTapButton>` is the same
as a `motion.button`, for a button that animates itself.
`<MoreExamples line={T.more} onClick guide? quiet? arrow? pop? lock? />` is the story's own line and "▶" in the yellow `sun` tone, for one
more example; it is the one look for "one more example" in every story (B8). `quiet` and `pop` work as on `BigButton`
and default to false; `arrow={false}` drops the "▶" for a label that never had one. Swap a hand-made button for either only where its visible and aria labels stay the same.
`PractiseButton` ("Jetzt üben ▶", `guide?` only) turns the page; the step change after it adds no second page sound:
the kit plays one `page` per moment (B17). Every way into practice is a PractiseButton, so the structure check runs (B10).
**Nochmal.** `PracticeBar`'s "Nochmal" is where the show-me hand points once the round is over: by itself when every
decision on the board is answered, and with `guide={roundDone}` in a round that has no decision (B13).

**Decisions.** The right answer is never findable by colour or position.
- `<JudgeButtons choices={[{ id, line, sign?, tone?, picture? }, ...]} onPick={id => ...} label? disabled? size? order? />` for every verdict
  on a claim: 2 or 3 choices, shuffled once per mount (a language switch or a re-render keeps the order), one
  neutral tone, locked while KI-tty shows something; `disabled` answers a tap with the help and the hand. Give a choice
  `tone` only where an existing line names that button's colour. No `guide`: the hand never points at a verdict.
  Start `onPick` with `k.cut()`.
  `size="compact"` (default `"big"`): 22 px text, 20 px side padding, 64 px high, whenever you ask for it, so two
  labels of about 23 characters fit one row of the 660 px story area. A choice with `picture` shows only the picture;
  its `line` is the button's accessible name and is said as an aside when the button gets keyboard focus
  (`:focus-visible`, never on a tap). It keeps its shuffle, tone and Decision, and stays at least 64 px high.
- `<SameOrDifferent onPick keepTone? size? />` is JudgeButtons with "= gleich" and "≠ anders": order per mount, neutral.
  `keepTone` keeps mint and coral where a line names the colour; that line goes to section 11 (FT8). `size` as above.
- `<Decision>` wraps any choice of your own (piles, sort targets, rule cards, a digit pad) so the kit knows it is
  a decision. Never write `data-decision` by hand.

JudgeButtons `order` (optional): indices into `choices` kept by the caller, used in place of the per-mount
shuffle, so an order can hold across a remount (a revisited step). An array of the wrong length is ignored.

**A number to pick.** `<NumberChoices options={[4, 5, 6]} onPick={n => ...} picked? tried? text? say? label? disabled? guide? size? pic? />`
shows 2 to 6 numbers, smallest first, for a prediction or a guess. The kit never judges: no right or wrong colour;
`picked` gets a neutral outline. `text={(n) => ...}` changes what a button shows (a time goes in as minutes, money
through your own helper). `tried` (paler, still tappable) is for exploring only, never in a prediction round. Never
tell options apart by their position. Use it for every number she picks: no hand-rolled number buttons. It is a
Decision by itself: `guide` has no effect, the hand rings the whole row once.
**Her wrong pick stays marked** (B11), one convention: after a wrong pick keep `picked={herPick}` (the neutral outline)
until her next pick or the next question. Not `tried` (that is exploring, never a question with a right answer), not a
faded button, not no mark. `pic={(n) => <MoneyPic ... />}` puts a
picture above the face of each option; the button grows to hold it and `size` (at least 48) is then its least height.
The picture is hidden from screen readers: the name stays `say` or the face.

**Options with a right answer.** `answerOptions(right, mistakes, { count?, key?, min?, max?, rand? })` gives the
`options` for every `NumberChoices` that has a right answer (count 2 to 4, default 3; `min` 0 and `max` unbounded by
default, widened to hold `right`). Her real slips come first, in the order you give them (off by ten, digit swap,
forgot the start, a +1 jump); only then neighbours fill up, never both the number just below and the one just above
the answer. The answer's place is drawn: under one `key` it sits in one place at most 2 times running and never
alternates past four (A, B, A, B, then not A). Give every question a `key`, one-off questions too. When the bounds
hold too few numbers it gives fewer options, down to 2 (and only `[right]`, with a warning in development, when not
even 2 fit). In development StrictMode runs `useState` initializers twice, so the place rule is checked in production
builds and tests only.
`poolOptions(right, pool, { count?, key, rand? })` is the same rule when every filler must come from a pool of her likely
slips (minutes, money, far-apart values): it ranks the pool and runs `answerOptions` over the ranks (D5). No story keeps
its own copy.
Every list of answers with a right one goes through one of the two (B15), whatever draws it: NumberChoices, a row of
pictures, scraper or bed positions, a set of cards. Never place the right answer first, last or in the middle by hand,
and never sort a hand-made list so the answer lands in a fixed place.

**Help after misses** (B12). `const m = useMisses(questionKey)` counts her misses in one question (`m.miss()` returns the
new count); `afterMisses(m.count, normalHelp, strongerHelp)` gives the stronger help once she missed `MISS_HELP_AT`
times (`tuning.ts`). Only with help lines and shows the story already has: no new lines for it.

**WHY.** `<WhyChooser reasons={[{ id, text }]} onPick={id => ...} prompt? right? />` shuffles 2 or 3 cards once per
mount and asks "Warum?" (`prompt={null}` for a guess). Each card has its own speaker ("Nochmal hören") that reads it
aloud and does not pick; it sits in the card's top right corner, and a float keeps the card's first two lines clear
of it, so the lines below use the full width. A picked card keeps a quiet tried mark and stays tappable. All cards share one box size.
A tap within `WHY_SETTLE_MS` (400 ms) of mount, on a card or its speaker, is ignored (no sound, no mark, no pick): the
second tap of a double tap on the verdict lands on whatever card took the button's place. A story needs no guard of
its own for this.
Pass `right` (the right card's id): in development a warning names a right card that stands out, more than 25 %
longer than the shortest card, so short that every other card is more than 25 % longer than it, the only card with
a digit, or the only card that lacks the first word all the other cards (at least two) share, "Denn" among "Weil" and
"Weil" (`whyGiveaway` in `why-check.ts` gives `"length"`, `"short"`, `"digit"` or `"first-word"`). Keep the chooser
mounted for the whole decision, so the order and the tried marks hold. Give every wrong reason its own gentle line
plus a counting help; never "falsch".

**Counting help.** `const c = useCounting()`; `c.run(key, n, { speak?, then? })` ticks 1..n with dings;
`<Pile n item={pic} shown={c.shown(key)} faded? />` draws n pictures with the badges. A spoken count (`speak` or
`say`) shows badge i + 1 only once number i is said and a beat has passed, and holds KI-tty's new lines back until
its last number is over: a story line asked for meanwhile waits and comes after the count, then `then` runs. A
hint (a patient line) that a number cut, or that came during the count, also waits for its end.
Asides still come through. `c.clear()`, `k.cut()`, a step change and an unmount end the hold.

**Practice.** A module constant `const SPEC: PracticeSpec<"a" | "b"> = { normal: { a: [2, 6], b: [2, 6] }, steep: { a: [7, 15], b: [7, 15] }, where: (n) => n.a > n.b }`,
then `const p = usePractice(SPEC)`. `p.next(band?)` draws numbers that repeat the last draw only when no other draw fits.
`{p.nums && <Round key={p.round} {...p.nums} />}` and `<PracticeBar practice={p} />` ("Nochmal mit neuen Zahlen", "Steiler").
Also `drawNumbers`, `randInt`, `shuffle`, and `kittyRight()`: true about a third of the time (`KITTY_RIGHT_P`,
playtest pending), for a round where KI-tty makes a claim; use it only where the story's existing lines already hold
a right claim and KI-tty's reaction to it. `claimRound()` says whether a practice round carries KI-tty's claim at all:
true about a third of the time (`KITTY_CLAIM_P` in `tuning.ts`, one value for every story, playtest pending). Draw it
once when the round starts and keep it in the round's state. `drawNumbers` drops `previous` before it gives up and, when chance finds nothing,
searches every draw (ranges of at most 100000 draws); it throws only when `where` itself has no draw
(or, in a bigger space, when 2000 random draws miss it).

**Art.** `GuetzliSvg size?` (the one Guetzli; `GuetzliGlyph` is the same as SVG content in a 40 x 40 box, for a cut in
halves) and `PawGlyph r?` (KI-tty's paw as SVG content centred on 0, 0) are shared, so a Guetzli or a paw looks the
same in every story (D7). `AppleSvg`, `PearSvg`, `BasketSvg`, `FishSvg ghost?`, `PlateSvg`, `CoinSvg value?`, `NoteSvg value width?` (a banknote; the story names the currency), `BlockSvg color?`
(`BLOCK_COLORS`), `Person who="papa" | "mama" | "dede" | "babaanne"` (`WHO_NAME`), `HeartSvg`, `PawSvg size?` (KI-tty's
paw), and the money pictures `MoneyPic`, `MoneyStack`, `MoneyBundle` (section Money). Your own SVG: a
component in your folder; any ReactNode works as a picture. Names: `KIT.papa` and so on.

**Sound.** `sfx.pickUp | place | group | done | lookAgain | page | tap` for the usual moments, and
`pop | ding(n) | boing | meow | purr | chomp | sneeze | whoosh | snip | clack | tumble | tada`. All follow
the sound switch and are silent in calm mode by themselves.

| Moment | Sound | Who plays it |
|---|---|---|
| pick up a Piece (click to hold, or start a drag) | `pickUp` | kit, automatic |
| put down | `place` | kit, when `onPlace` returns `true` |
| a gentle "look again" | `lookAgain` | kit: a tap on a not-yet target; her wrong pick only if `WRONG_PICK.sound` (`wrongPickSound`) |
| button press | `tap` | kit: `BigButton` (`quiet` turns it off), `SameOrDifferent`, why cards, top bar |
| step change, new round, other screen | `page` | kit: StepNav, browser back, `PracticeBar`, home tiles, home button |
| feeding KI-tty, counting | `whoosh`, `ding(n)` | kit: `ToKitty`, `useCounting` |
| a row or group complete | `group` | **story** calls it |
| a right answer, the whole task done | `celebrate(k, "step" \| "task")` | **story** calls it |
| `s.to()` in the story's own flow | `page` if wanted | **story** calls it |

`onPlace` may return nothing (as before): then the kit plays nothing and the story plays its own.

**Voice.** Every `k.say` line is spoken. `Hint` reads its line once, after KI-tty's current line, and again on
a click (`silent` turns that off). A hint not yet said when its line or the language changes, or when the `Hint`
leaves the screen, is dropped and never said late: the board it talks about is gone. Lines in your own markup are
not spoken: put KI-tty's words in `k.say`.

**She must always know what to do.** Three things, all needed in every step where she acts:
1. KI-tty says what to do, in doing words, before the hands-on part: what to take, where to put it, how
   (drag it, or click it and then click the place). The step's `line` or a `k.say` carries it.
2. A `Hint` under the scene repeats it in one short sentence ("Zieh die Äpfel in den Korb.").
3. A help line: `help: T.helpBuild` on the step (`StepDef.help`), or `useHelp(T.helpX)` inside a part when
   one step has several things to do in a row. KI-tty's "Was soll ich tun?" button says it (two or three short
   sentences, more patient than the hint, naming the things on screen) and shows the hand.
The show-me hand comes by itself once per step, 9 quiet seconds after KI-tty's line and any queued hint have
ended, and at the latest about 20 s after the step starts or after her last tap, even if the end of a line is
lost; after that only on the help button or after a step change (values: `HAND_TIMING` in `kit/tuning.ts`).
It shows the gesture or a free target, never the answer: ring 1 on what to take, ring 2 on where it goes. It
finds the first free `Piece` and the first open `Spot`, a `ToKitty` piece, or the only big button; while a
Decision waits (one of its choices can be pressed now or after KI-tty's show) that big button is skipped and the
Decision is ringed, so a way back or `PractiseButton` beside it is never tapped. A choice turned off by the story
(`disabled` on `NumberChoices` or `JudgeButtons`) counts as answered: then the big button is tapped again. When that
would show the wrong gesture (a custom button; an order), mark it: `<Piece guide>`, `<Spot guide>`, or
`data-guide="from" | "to" | "tap"` on your own element (`tap` = click here, wins over the rest). Keep `accepts`
false on spots where nothing can go and nothing needs saying, so no ring shows there. Where a wrong drop should
get its own line, give the spot `accepts` and `unmarked`: the drop reaches `onPlace`, but no ring shows, it is
not the one-click place and the hand never ends there.
**A decision is never marked.** Every choice she makes sits in a `<Decision>`: `JudgeButtons`, `SameOrDifferent`,
`NumberChoices` and `WhyChooser` do it themselves; wrap your own piles, sort targets, rule cards and digit pads
that are decisions. No ring and no hand ends inside a Decision: there the hand rings the whole group once, or the
`Hint`. `guide` and `data-guide` inside a Decision are ignored, with a warning in development. A knob with
`data-guide-dir` is shown as an arc along the rim, never a straight line.
She is never left without a `Hint` or a help line.

**Focus never falls to the page** (B14). Where a button or a part she pressed leaves the screen, `useFocusRecovery(ref,
selector, key)` moves focus to the first `selector` inside `ref` when `key` changes and focus was lost (before paint;
focus she placed elsewhere stays). One hook in every story; no story keeps its own focus hook.

**A language switch never resets her round** (B2, docs/tasks/0028-playable-m1.md:22). Text needs nothing: `Txt`, `k.t`
and the bubble re-render and KI-tty says her line again. Where a round holds numbers that differ per language (money),
`useLangChange((to, from) => ...)` converts them in place and keeps her picks, tray and phase. Never `key={lang}` on a
round, never a reset or a restart of the step on `lang`.

**Steps.** Every story keeps its steps with `useSteps`. The stage then shows the step bar in the top bar next
to the home button: a back arrow, one dot per step, a next arrow (48 px or more, labelled "Zurück", "Weiter").
Back is off only on the first step, next only on the last; every dot jumps, also ahead. The browser's back
button goes one step back, and from the first step home. The bar hides for a story with fewer than two steps.
Each dot carries `data-kind` (the step's `kind`, absent when it has none) for the walk; she never sees it.
The D6 choice is one constant, `STEP_BAR` in `tuning.ts` (playtest pending): `"keep"` (all dots alike), `"dim"`
(dots past the furthest reached step are dimmed and still jump; built now) or `"hideOnDecide"` (the next arrow is
hidden on a `decide` step).

```tsx
type Step = "intro" | "build" | "decide" | "why" | "practice";
const STEPS: readonly StepDef<Step>[] = [            // module constant, in story order
  { id: "intro", kind: "intro", line: T.intro, mood: "curious" }, // said when the story opens: drop your mount say
  { id: "build", kind: "show", line: T.scene1 },
  { id: "decide", kind: "decide" },                  // no line: speak in onEnter instead
  { id: "why", kind: "why", line: KIT.whyPrompt },
  { id: "practice", kind: "practice", line: T.practice },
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

**Resume (U01, `resume.ts`).** The app keeps one value about where she was: `ki-tty.resume` =
`"<story id>:<step index>"` (for example `apples:2`), written by `useSteps` on every step change while a story is
open, and nothing else (no answers, numbers, times or counts). Home then shows one wide tile above the doors
(icon, title, "▶", named "Weiter: <title>") and KI-tty asks `KIT.resumeAsk` instead of `KIT.doorsAsk`; its tap
opens the stored step. A reload on the stored story's address (`#apples`) opens the stored step too; a door
always opens step 1. A crash forgets the value, so Home never offers the story that just failed. A stored index
the story lacks opens step 1. A resumed start runs the dot jump's path without the page sound: mood, `onEnter(id)`,
the step's line. So every step must build its own screen in `onEnter`, as the dots already require; the walk's
`walk:U01-every-step` checks it per story.

**Seen and the paw (U02, `seen.ts`, `paw.tsx`).** Opening a story stores `ki-tty.seen.<story id>` = `"1"`, one flag
per story and nothing else: no counts, dates or order, and nothing about answers. `setOpenStory(id)` calls
`markSeen(id)`, so a tile, the resume tile, a deep link and the back button all count. `wasSeen(id)` reads a module
`Set` first, then storage; any stored value but `"1"` reads as unseen, and a refused write keeps the story seen for
this visit. `<PawMark size? />` (default 28 px) is the mark on a seen story's tile: `aria-hidden`, no text, no
motion, no target, absolutely placed 14 px from the tile's top right (8 px on the narrow tiles of a door with more
than six stories) at 50 % ink, about 3 to 1 against the card, so the tile keeps its size. No
child control clears the flags; a grown-up clears them with the browser's site data.

`kind` (`StepKind` in `limits.ts`: intro, show, decide, why, examples, practice) says what a step is for. The kit
uses it only for structure warnings and the D6 step bar; `currentStepKind()` gives the shown step's kind (null when
it has none). In development the console warns, with a `[kit]` prefix, when a story has more than `MAX_STEPS` steps,
when `PracticeBar` sits in a step whose kind is not `practice`, and when `PractiseButton` sits in a `practice` step
(`barMisplaced`). A step without a kind is never warned about.

**Rules.** Shape: scene, hands on, decide, WHY, the idea and what it is good for, practice; KI-tty wrong on purpose
once where it fits. No timers, scores, stars or counts of right and wrong. In calm mode (`k.calm`) nothing moves:
give loops and transforms a calm variant (`initial={{ opacity: 0 }}`). Mount effects only `say`, `setMood`,
`setHat`; start `later` chains from clicks (React StrictMode runs mount effects twice). Story CSS goes in a
`<style href="ki-tty-<id>" precedence="default">` with class names prefixed by your id.

## Reading a list by index (`at.ts`)

The compiler runs with `noUncheckedIndexedAccess`: `xs[i]` is `T | undefined`. Where a miss is a bug (a draw index,
a fixed table, an example number), read with `at(xs, i, "what")`, `last(xs)`, `pickFrom(xs, rand)` or
`must(record[key], "what")`: they throw a RangeError naming the read. Where a miss is normal (a drop on no pile, the
end of a list), check for `undefined` in place. Fixed-length tables get tuple types so a literal index needs neither.
Number words: `numberLine(n)` gives the `NUMBERS` line, the digits outside its range. Month names: `monthAt(m)`.

## Render cost

- `useKitty()` changes only with the language or calm mode: her lines, mood and cheers re-render only her panel.
  `k.mood` is read when asked; never render from it.
- Grid cells, HundredBoard cells and her drawing are memoised (`same.ts` compares props by what they draw). A story
  still pays for its own renders: keep per-frame work (a sweep, a drag) in a MotionValue or a small child, as
  ClockFace and Dial do with `live`.

## Motion (`tuning.ts`, `motion.ts`)

Every story moves with the same values, all in `tuning.ts`; no story writes its own spring, flight or glow.

- `POP`: anything that pops in (`transition={calmMotion(k.calm, POP)}`, with `{ ...POP, delay }` for a stagger).
- `FLY`: anything flying to its place, above all a `layoutId` element; `FLY_MS` for a timer that waits for it.
- `EMPH`: one bump, `scale: [1, EMPH.peak, 1]` over `EMPH.durationS` (`EMPH.soft` in a compact row or on a big
  picture).
- `GLOW`: "look here". Put the class `pl-glow` on the element (HTML or SVG); it pulses gold every `GLOW.periodS`
  and is a still glow in calm mode by itself. No story keyframes for a glow.
- `SHOW_BEAT`: the pauses of a show, `k.later(SHOW_BEAT.beat, ...)` (`short`, `beat`, `long`).
- `HAND_MOVE`: the show-me hand's timing, derived from `HAND_TIMING.showMs`.

**The calm rule.** In calm mode a transform jumps and opacity fades with the one short fade (`FADE`). Write it with
`calmMotion(k.calm, transition)`, or `useCalmMotion()` where `k` is not at hand: never `calm ? undefined : ...`,
`{ duration: 0 }` or a story's own fade. A loop (bob, wiggle, pulse) does not run in calm mode at all.

## Whose turn it is (`turn.tsx`)

Every story shows it the same way. Three states:

- **Yours.** A `Piece` can be taken. KI-tty talking never locks anything: do not unlock on the end of a line.
- **Schau zu.** KI-tty moves things herself. Call `useWatch(showing)` with true for as long as her show runs.
  The kit locks every `Piece`, `Spot` and `ToKitty`, dims the board and shows the badge; at the end it chimes, pops the
  pieces and says "Du bist dran". Do not pass `disabled` to pieces for this, and do not write a "watch" hint.
- **Not yet.** A `Piece` with `disabled` belongs to a later part of the step. A tap on it reads the step's
  help and shows the hand.

Pieces carry `aria-disabled`, never the native `disabled`: style a locked piece with
`.pl-piece[aria-disabled="true"]`. `ToKitty` too: locked, it keeps her focus, a tap during a show nudges the
badge, and a tap on a `disabled` one does nothing.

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
are locked during a show, like pieces. A language switch drops every line still waiting (they are in the old
language) and says the bubble's line again in the new one; the dropped lines' `then` run after it, so the chain
goes on in the new language.

## Every spoken line has a recording (`pieces.ts`, `speech.ts`)

KI-tty speaks with one voice. A recording is found by the exact text of a line, so a line built while
she plays (a number in it) has none and would fall to the device voice. Write every spoken line so it
can be recorded:

- **General wording.** If the number is on screen, say the line without it: a fixed line in `text.ts`.
- **Variants.** One changing number with a small range: `half: variants([8, 4, 2, 1], (k) => ({ de: ..., tr: ... }))`
  in `T`, said with `k.say(pick(T.half, k))`. Every value is recorded; a missing one falls back.
- **Pieces.** She must hear a number with a wide range: `k.say(joined(T.totalIs, n, T.franken))`. The pieces
  are fixed lines, the number comes last in its plain form. Turkish endings after a number ("beşe",
  "3. kulübe") and German "ein, eine" cannot be pieces: use general wording or variants.
- **A number alone** (counting, a total) is recorded already: `NUMBERS` holds 0 to 1000.

`soundsOf(line, lang)` says how many sounds a line makes: one per recorded piece, or one per sentence group when
it falls to the device voice (a placeholder clip is not a recording). The walk counts heard sounds with it.

The index of recordings (`voice-index-de.ts`, `voice-index-tr.ts`, written by `npm run voice:cues`) loads when
first needed, not with the app; a story opens only once both are in (`lazyStory`), and a line said before waits
for its language's index up to 4 s. A clip asks for `<cueId>.mp3?v=<signature>`, so a new recording is a new
address. A clip that fails to load gives that line to the device voice and rests (10 s, doubling, at most 5 min)
before it is tried again. In a production build a service worker (`public/sw.js`, `offline.ts`) keeps the open
story's clips, the kit's and the numbers 0 to 100 in the current language; a spoken count fetches its next
numbers ahead (`warmLines`).

Only one line sounds at a time: `speech.ts` queues every line, recorded or not. In development,
`window.__voiceLog` is a timeline, and the console warns when a line has no recording. Kit code only:
`speak(..., { owner })` marks whose line it is, and `dropOwned(owner)` drops that owner's lines, waiting or
sounding, and ends them at once (`Hint` uses it); `dropQueued()` drops every waiting line and a sounding hint,
and their ends run after the next aside (the language switch uses it). `holdLines()` returns a release (safe to
call twice) and, while any hold is open, keeps every new line that is not an aside, a hint or a count number
(`speak(..., { count: true })`) in a held list; the last release adds them in order. `useCounting` holds while
it speaks. `stopSpeech` ends held lines and clears every hold, `dropQueued` drops held lines like waiting ones,
and `dropOwned` drops an owner's held lines.

Browsers stay silent until her first tap or key press. Every line asked for before it waits in order with its
options, and none ends early, so no `then` runs before its line was heard. The first trusted `pointerup`,
`touchend`, `click` or `keydown` that allows sound sends them to the queue in order and tells the
`onActivation(fn)` listeners once; `isActivated()` says whether it has happened. `stopSpeech` ends the waiting
lines, `dropQueued` drops them like queued ones, `dropOwned` drops an owner's. Until then `Stage` shows the start
screen (`StartGate`, `start.tsx`): KI-tty and the `StartButton` over the whole stage, gone after the tap and never
shown again on that page. It goes with `onActivationSettled(fn)`: on the click that follows the waking event (a touch
wakes the page on `touchend` and sends its click after it), or 600 ms later if none comes. Gone earlier, that click
would land on the story under the start screen.

The note that the device lacks a voice (`Stage`, `KIT.voiceMissing`) shows only once a line in that language
needed the device voice and found none, so she really did not hear it: `voiceGapped(lang)`, with `onVoiceGap`
to listen. With the sound off no line opens the gap, and the note goes when a voice for that language arrives.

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
4. **A line fits her bubble.** A `de:` or `tr:` value written as one string on one line has at most `MAX_LINE` (230)
   characters (FT7): split a longer line in two.

The check also counts each story's `STEPS` list (`{ id: "` entries, in any `.ts` or `.tsx` of the folder): at most
`MAX_STEPS` (9, design 5.3 F). Both limits live in `limits.ts`. Rules 1 and 2 keep a finding with a comment on its
line; the long-line and step rules keep one only through the allowlists in `scripts/text-allow.ts` (`file|lang|first
40 characters`, and the story folder). The check prints `allowed: <n> long-line, <n> steps, <n> why-card` and each
entry nothing matches any more as `stale allowlist entry (remove it): <key>`; remove it in the commit that fixed the
story.

**WHY cards.** For every `<WhyChooser>` in a story's `.tsx` files with a literal `right="<id>"` and cards written as
`{ id: "<id>", text: T.<key> }` (inline, or in a module `const` of the same file) whose keys have one-line `de` and
`tr` in the folder's `text.ts`, the check runs `whyGiveaway` from `why-check.ts`, the same rule the chooser warns
with in development. A right card that stands out fails as `why-card`, kept on purpose by the story folder in the
allowlist; such an entry turns stale only once the folder has a checked chooser. Every other chooser is counted as
`why-card: <n> WhyChooser not checked`.

**Buttons named by colour.** `colour: <n> lines name a button by colour (report, FT8)` counts the `text.ts` lines with
a colour word followed, within one word, by a button word ("den grünen Knopf", "yeşil düğmeye"). It is a report and
never fails; `npm run text:check -- --colour` lists each `file:line`. That list is the one list of lines that pin a
button's colour.

## Cells in rows and columns (`grid.tsx`)

For anything laid out on a pitch: stones, cake pieces, trays, beds. The `Grid` only draws; what she takes or taps
goes in its children, the overlay, through `GridPiece`, `GridSpot` and `GridTap`.

**The pitch.** `fitPitch(shapes, { w, h }, { max?, min?, extra? })` gives the largest whole pitch (default 48 down to 1)
at which every shape `{ rows, cols, padW?, padH? }` fits the box; `extra(p)` adds px that grow with the pitch. Below
`BAR_PX` (14) draw bars. `gridGeometry({ rows, cols, pitch, gap?, reserve? })` and `cellBox(at, pitch, gap?, min?)` give
the same px for things outside a Grid (a handle column, two parts side by side). A pitch is a number (square) or
`{ x, y }`; a rect `at` is `{ r, c, rows?, cols? }` in cell units, fractions and places outside the frame allowed.

```tsx
const p = fitPitch({ rows: 3, cols: 4 }, { w: 660, h: 292 }, { max: 40 });
<Grid rows={3} cols={4} pitch={p} scope="stones" label={T.field} pic={<StoneSvg size={p - 4} />}
  cells={stones.map((s, i) => ({ id: s.id, r: Math.floor(i / L), c: i % L, glow: s.left }))}
  outlines={[{ id: "frame", at: { r: 0, c: 0, rows: 3, cols: 4 } }]}
  fly={{ key: round, order: moved, stagger: 60, onDone: () => k.say(T.look) }}>
  <GridTap at={{ r: 0, c: 0, cols: 4 }} label={T.rowOne} onTap={() => { k.cut(); pickRow(0); }} />
</Grid>
```

**Cells.** `{ id, r, c, pic?, ghost?, glow?, ring?: "on" | "strong", badge?, run? }`. Keep `id` stable per thing. With
`scope`, a cell whose `r` or `c` changes flies there, and a cell that leaves one Grid (or a GridPiece) and appears in
another Grid with the same scope and id flies across. Leave `scope` out for still pictures (thumbnails, cards). Up to
about 200 cells; above that use `bars`. A board remounted with the same scope and ids (`key={p.round}`, `key={s.visit}`)
flies out of the last board's layout, with no watch: put the round or visit in the scope (``scope={`rect-${p.round}`}``)
when a fresh board must start fresh.

**Flights.** Change the cells and set `fly={{ key, order, stagger, onDone? }}` in the same update, on the Grid where the
cells land. A new `key` starts it: the cells in `order` go one after the other, the rest at once, and KI-tty's watch
runs until it ends (`watch: false` skips that). `onDone` comes once at the end, also after `k.cut()`; start the next
flight from a handler or from `onDone`, never from a `then`. `onDone` is the one from the update that set the key and
sees that update's state: inside it use functional updates (`setStep((x) => x + 1)`). A new key ends the running
flight and calls its `onDone` at once, so chain flights from `onDone` only where no handler can start one during the
watch. Keep `fly` on its key between flights: going to `null` and back to the same key starts the flight again and
calls `onDone` again. `fly={null}` when nothing flies. A cell that arrives with
nothing to fly from fades in (the same order and stagger). In calm mode moved cells just reappear in their new place.

**Drawn on the grid.** `outlines` (`{ id, at, look?: "solid" | "dashed", color?, width?, pad?, radius?, fill?, glow? }`:
frames, trays, empty dashed slots, highlights), `bands` (a thick round line from the centre of one cell to another,
`lit` turns it gold, also over `color`), `lines` (in boundary units `x1 y1 x2 y2`, looks `dashed`, `faint`, `solid`, `string`; only with
gap 0), `ground` (`"lines"` or a picture under every frame cell), `reserve` (px around the frame for what sits
outside), `ghostMs` (default 600). `bars` (`true` or `{ markEvery?, lengthBadge?, shape?, color? }`) draws each row,
or each `run` of a row, as one bar; give every run key to one row only. The `shape` badge sits above the frame's
top right corner and `lengthBadge` right of each bar, both outside the frame: give `reserve.top` about 26 px with
`shape` and `reserve.right` about 28 px with `lengthBadge`.

**In the overlay.** All four sit at a cell rect, padded to `min` px and centred; `useGrid()` gives the px for your own SVG.
- `<GridPiece at id label ...>` is a kit `Piece` (all its props), at least 48 px. Put the cells that move with it in a
  nested `Grid` of the same pitch as its children, and leave those cells out of the board Grid while it exists.
- `<GridSpot at id label accepts? ...>` is a kit `Spot`, at least 48 px. Its children are scenery; draw a slot's line
  in the board Grid's `outlines`. GridSpot and GridTap tint see-through (ready, or under a mouse), so the cells
  below stay visible.
- `<GridTap at label onTap guide? pop? disabled? pressed? tabIndex? onKeyDown? ref? onFocus?>` is a tap target of at least
  48 px for a cell, a row band or a sack. It is locked while KI-tty shows something, and `disabled` answers like a not-yet
  piece (both through `useTapGate`, below). Start `onTap` with `k.cut()`. The last four props make many GridTaps one tab
  stop with `useRoving`.
- `<GridAt at min?>` places scenery: sum chips, row-end `CountBadge`s, marks, labels. Clicks pass through it.
Below a 48 px pitch neighbouring pads overlap: keep only one target live there (the live strip, the top open row,
the next nail).

**Gap spots.** For a target between two cells (a coupling between wagons, a place between beads) give `between`
in place of `at`: two cells that share an edge, same row and neighbouring columns or same column and neighbouring
rows, in either order. `gapBox(g, between, min = 48, along = 0)` is the box: centred on the shared edge (in the
middle of the gap when `gap > 0`), `min` px along the edge and `max(min, gap)` across it, moved `along` px along the
edge (negative is up or left, for example into a band above the cells). In development a pair that shares no edge
throws. `<GridGapTap between along? ...>`, `<GridGapSpot between along? ...>` and `<GridGapAt between along?>` take
the props of GridTap, GridSpot and GridAt otherwise. A gap target lies half on each cell, so one live layer: while
the gaps are live the cells are no targets, and the other way round.

**Around the board.** `<Actions compact>` is one 72 px row; the Scene above it may be 556 px at most.
`<PractiseButton onClick={() => s.go("practice")} />` is the way into practice ("Jetzt üben ▶"); `guide` only where it
is the one way on. `<BackArrow label={T.toIdea} onClick={...} />` is a round arrow back for idea and example screens.
`<PracticeBar practice={p} back={{ label: KIT.back, onClick: ... }} guide={roundDone} />` puts the arrow first in one row;
`guide` points the hand at "Nochmal" once the round is done, never during it. Pressed, "Steiler" turns white on
dark violet with a sun ring. Give the practice step `kind: "practice"` and the steps before it their kinds, so the
development warnings can check that `PracticeBar` and `PractiseButton` sit where they belong.

## One tab stop and one tap rule for every target (`roving.ts`, `targets.tsx`)

**Roving focus.** A row of ticks or a board of cells is one tab stop: Tab lands on the current target, the arrows walk
from there, Enter or Space taps it (the button's own click). `const r = useRoving({ count, cols?, initial? })` gives
`r.index`, `r.tabIndexOf(i)` (0 on the current one, -1 on the rest), `r.onKeyDown`, `r.refOf(i)` and `r.focus(i)`
(moves the stop and the focus, for example to the next live target after a tap). Without `cols` it is a line: Left and
Right step, Home and End jump to the ends, Up and Down do nothing. With `cols` it is a board in reading order: Left and
Right step across a line end, Up and Down move a line, Home and End go to the start and end of the line. It never wraps
past the first or last; Alt or Cmd with an arrow stays the browser's. Targets that are not yet hers stay in the walk
(`disabled`), so the arrow lands on them and Enter answers with the help. `rovingNext(index, key, { count, cols? })` is
the pure step behind it.

```tsx
const r = useRoving({ count: 100, cols: 10 });
{cells.map((c, i) => (
  <GridTap key={c.id} at={{ r: Math.floor(i / 10), c: i % 10 }} label={c.label} disabled={!c.live}
    tabIndex={r.tabIndexOf(i)} onKeyDown={r.onKeyDown} ref={r.refOf(i)} onFocus={() => r.focus(i)}
    onTap={() => { k.cut(); pick(i); }} />
))}
```

**The tap rule.** `const gate = useTapGate()`, then `onClick={() => gate(fn, { disabled })}`: during KI-tty's show it nudges
the watch badge; a target that is not yet hers plays the look-again sound, says the help (or hint) as an aside and shows
the hand; otherwise the tap sound and `fn`. GridTap uses it; a new kit target uses it too, so every target answers alike.

## Two-pan scale (`balance-scale.tsx`)

`<BalanceScale left right tilt label width? under? className?>` draws two pans on a beam; the story fills the pans.
`tilt` is `1` (left pan down), `-1` (right down) or `0` (level); `tiltOf(left, right)` gives it for two weights in
one unit (apples, grams). The heavier pan sinks 18 px and the beam turns 6 degrees on a spring; in calm mode they
jump. `label` is read in her language (the group's accessible name, for example the equation on the scale).
`width` defaults to 540 px; each pan is `panWidth(width) = (width - 28) / 2` (256 px at 540, 212 px at 452) and a
pan's load wraps to rows of pieces with 2 px between them. `under={{ left?, right? }}` puts chips under each pan
that move with it (a note with the pan's weight); none by default. The chips sit in their own row below the foot
(`.pl-scale-unders`, 26 px above it and 18 px below for the swing), never inside a pan: a chip on one side only
would lift that pan's dish and draw a level scale tipped. Classes: `.pl-scale` (the root, plus `className`),
`.pl-scale-pans`, `.pl-scale-pan`, `.pl-scale-load`, `.pl-scale-dish`, `.pl-scale-unders`, `.pl-scale-under`,
`.pl-scale-stand`, `.pl-scale-beam`, `.pl-scale-post`, `.pl-scale-foot`. What lies in a pan, and any "fewest
weights" maths, stays in the story.
The BalanceScale beam is drawn 300 px wide whatever `width` is: tested at widths 452 to 540 px; above about 630 px the pan
stems hang beside the beam.

## Pattern strip (`pattern-board.tsx`)

`ruleAt(rule, n)` is the item at place n (1-based): `{ kind: "repeat", core }` wraps the core both ways (place 0 is
its last item), `{ kind: "add", start, jump }` gives `start + (n - 1) * jump`. It lives in `pattern-rule.ts`, which
imports nothing with React, so a story's draws (loaded by its unit test in Node) import it from there.

`<PatternBoard window={{ from, count }} fit={{ max, min, rowH? }} renderItem label scope>` measures its box and lays
one row of places on a Grid, with `lead` left and `cover` right (`{ width, top?, className?, art }`; `width` may be a
function of the box width). `patternFit(boxW, count, { max, min, lead, cover })` is the pitch: the box minus 16 px
of slack, lead and cover, over `count`, between `min` and `max`; cells are square unless `rowH` is given.
`renderItem(n, pitch)` draws place n; `null` draws an empty place as a dashed ring (`glow` lights one). Each place
is the cell `p<n>` (for `fly` orders). Optional layers: `rings`, `frames` (`{ from, len }` dashed outlines over runs,
cut to the window), `line` (`y` 0.5 a thread, 1 a rail), the place numbers under the row (`numH`, default 22, 0
hides them), `marks` (a picture over places), `band` (px above the row) with `arcs` (scenery from place i to i + 1:
`label`, `lit`, `dashed`, `badge`) and `gaps` (live GridGapTaps between place i and i + 1, moved up into the band,
one tab stop; after a tapped gap leaves, focus goes to the next one), `taps` (GridTaps on places, one tab stop,
places outside `live` answer disabled, `decision` wraps them in a `Decision`), `cover.far` (the far place's tag, a
span with `cover.farClassName` inside the cover box), `above` (a row over the board; `render(g)` gets `g.x(n)`, the
centre of place n) and `children` (more Grid layers). The pictures, the tag's text and every class that places
them stay in the story.

`<CountStrip kind="blocks" len blocks renderUnit dimAfter? ring? after?>` draws the whole pattern small, one dashed
block per run of `len` with the run's last place under it (`countBlockFit`); `kind="units"` draws `n` small boxes
with an arc per jump, `numbers`, `dots`, `lit`, `rings` and `draw` (`countUnitFit`: 30 px below 800 px of width,
up to 39). Both are `aria-hidden`: nothing on them is a target. `useMeasuredWidth()` is the width hook both use.

## Money (`money-math.ts`, `money.tsx`, pictures in `art.tsx`)

**Amounts.** An amount is a whole number of minor units (`Minor`): Rappen in German, kuruş in Turkish. The language
decides the currency, so there is no currency argument: German is always Franken and Rappen, Turkish always lira and
kuruş. A value that is not a whole number >= 0 throws `RangeError`. A story whose amounts differ per language keeps a
`PerLang<Minor>` (`{ de, tr }`). A `text.ts` or practice generator imports `money-math.ts` directly, not through this
index (Node loads it for `voice:cues`, so it imports nothing with React or CSS).

**On screen.** `money(lang, minor, form?)` is the one shop form: "Fr. 3.50" and "3,50 TL", a point in German and a
comma in Turkish, never a thousands separator. `MoneyForm`: `unit: false` drops "Fr." and "TL" (KI-tty's hand-written
sign, tick labels); `decimals: 1` gives "3.5" and throws unless the amount ends in 0; `trWhole: true` shows a whole lira
amount as "136 TL" (German keeps two digits, "Fr. 37.00"). `price(minor, form?)` is the same as a `Bi`, from one amount
or one per language. These are screen text only: a spoken line never says "Fr.", "TL" or a symbol.
`moneyWords(lang, minor)` ("13 Franken 60", "40 Rappen", "13 lira 60 kuruş") is for labels and screen readers, never a
line KI-tty speaks. `splitAmount(360)` is `{ major: 3, minor: 60 }`, for digit boxes and the two bowls.

**Pieces.** `PIECES.de` and `PIECES.tr` are every coin and note a story may show, smallest first (no 1 or 2 Rappen, no
2 lira coin, no 500 lira note; 5 TL is both a coin and a note). `pieceKey(p)` is the stable id ("c50", "n1000") for
Piece and Spot ids and for `Stacks`; `pieceFromKey` turns it back, or null for a key of no real piece. Labels:
`pieceName` ("Münze, 50 Rappen"), `stackName` ("3 Münzen, 20 Rappen"), `pieceCaption` ("10 Rp.", "1 Fr.", "10 kuruş",
"1 TL") under a picture. `fewestPieces(minor, from)` goes biggest first, a coin before a note at the same value; both
full sets are canonical (a test checks every amount to 1000 Franken and lira), so it is also the fewest pieces. It
throws when `from` cannot make the amount that way (a partial set, an amount not a multiple of 5).

**What lies in a bowl.** `Stacks` maps a piece key to a count. `addPiece`, `takePiece` (takes at most what is there; an
emptied kind leaves the record) and `stacksOf(list)` return a new record; `stacksTotal` adds it up; `stackOrder` gives
the kinds biggest first, the order of stacks on screen in every bowl. A key that names no piece throws in `addPiece`,
`stacksTotal` and `stackOrder`.

```ts
import { PIECES, fewestPieces, money, pieceKey, price } from "../../kit/money-math.ts";
money("de", 1360);                                      // "Fr. 13.60"
price({ de: 1360, tr: 13600 }, { trWhole: true });      // { de: "Fr. 13.60", tr: "136 TL" }
fewestPieces(500, PIECES.tr).map(pieceKey);             // ["c500"]: the coin before the note
```

**Ids.** A `MoneySource` piece is `<sourceId>:<pieceKey>`, a `MoneyTray` piece `<trayId>:<pieceKey>`;
`splitPieceId("purse:c10")` gives `{ owner: "purse", key: "c10" }`, null for an id without an owner or a real key.

### Pictures (`art.tsx`)

`<MoneyPic lang piece size? caption? numberOnly?>` draws a coin or note of the language after the real one: Swiss coins silver, the
5 Rappen brass; Turkish kuruş brass, 1 TL and 5 TL bimetal. 5 to 20 Rappen show the number only, 50 Rappen "½ Fr.",
Franken "1 Fr."; Turkish coins the number and "kuruş" or "TL"; `numberOnly` leaves that unit word off (a question
whose answer is the unit); notes are `NoteSvg`. `size` (default 44) is the diameter of
the language's largest coin; smaller coins scale by their real diameter, never under 0.7 of it; a note is as high as
`size`. `caption` adds `pieceCaption` under it in 16 px dark ink, only from size 36. A colour names a piece, never an
answer. `<MoneyStack lang piece n size? caption?>` is one kind as a fanned stack, at most 5 drawn (the label carries the
count). `<MoneyBundle lang pieces height?>` draws several pieces as one picture, at least 52 px high. All are
`aria-hidden`: the target around them carries the name (`pieceName`, `stackName`).

### Purse, Kasse and bowls (`money.tsx`)

Both live inside your `PickPlace`; you decide in `onPlace` (use `splitPieceId`). Every stack is one kit `Piece` of at
least 52 x 52 (drag, tap then tap, Enter then Enter); the rest of a stack lies still under it, so taking one leaves the
others. Each part's Spot is a sibling behind its stacks (no button inside a button). Tab order is the DOM order: put
the source before the trays. Captions show from size 36.
- `<MoneySource id lang items label accepts? disabled? guide? size?>`: one stack per `items` entry. With `n` it is a
  purse that runs out (n 0 draws nothing); without `n` a Kasse, where taking one leaves a copy. `accepts` lets a tray
  piece come back: a drop on the source reaches `onPlace(trayPieceId, sourceId)`, and while one is held its ring shows
  and a tap on it or a stack puts it back. A piece dropped on its own source or its own tray reaches `onPlace` too: return nothing there (`false` plays the refusal sound).
  `disabled` answers every tap with the help and the hand. `guide` is the pieceKey the show-me hand starts from.
- `<MoneyTray id lang stacks label accepts? unmarked? onReturn? still? fly? focus? size?>{bowl picture}</MoneyTray>`:
  one stack per kind in `stackOrder`, so at most four targets for four kinds. A tap or Enter on a stack returns its top
  piece through `onReturn(pieceKey)` (the kit plays `tap`); a drag still drags it. With a piece held, a tap on a stack
  puts the held piece into this tray, as a tap on the bowl does. `still`: read only, no targets, no PickPlace needed.
  `fly={{ key, onDone }}`: each new key compares the stacks with the last key's; changed stacks pop in or fade out
  under the watch (a kind that leaves stays FLY_MS as a shrinking picture with no target, `data-leaving`; outside a
  flight it goes at once), then `onDone` once (a new key fires the old one first; `fly={null}` or leaving the screen ends it without its `onDone`). `focus={{ key,
  pieceKey }}`: a new key moves focus to that stack, else to the tray's Spot. When the focused stack empties, focus
  goes to the next stack, else the one before, else the Spot; it never falls to the page.
- Calm mode and reduced motion: counts change at once, nothing pops or fades, no watch, and `onDone` comes on the next
  frame.

```tsx
<PickPlace onPlace={(pieceId, spotId) => { const p = splitPieceId(pieceId); /* move p.key from p.owner to spotId */ }}>
  <MoneySource id="purse" lang={k.lang} label={T.purse} items={[{ piece: c10, n: 4 }]} accepts />
  <MoneyTray id="rappen" lang={k.lang} label={T.rappenBowl(total)} stacks={rappen} onReturn={giveBack} fly={swap}>
    <BowlSvg />
  </MoneyTray>
</PickPlace>
```

## Number line (`number-line-math.ts`, `number-line.tsx`)

**Views.** A view is `{ from, to, step }` in whole numbers of the story's unit: 13.60 to 14.00 Franken is
`{ from: 1360, to: 1400, step: 10 }`, 130 to 200 lira is `{ from: 130, to: 200, step: 10 }`. `nlTicks(view)` lists every
tick, ends included, and throws `RangeError` for a view that is no whole-number line. `nlLong(view, v)` is the default
long tick, every 10 steps counted from 0. `nlLayout(view, width)` puts the first and last tick 24 px in, gives the
`pitch`, `stagger` (under 48 px the targets alternate, even ticks above the line, odd below) and `x(v)`; it throws when
the pitch is under 24 px (more than 26 ticks at 660 px). On screen the line keeps drawing at 24 px per tick, wider than
its box, and warns in development: pick a view that fits the narrowest box (the upright tablet). `nlZoomSpan(old, next,
width)` is where `next` lies on the old line. `nlHeight({ stagger, arcsAbove, arcsBelow, marks, trail })` is the line's
height for a step's budget: 110 staggered or 80, plus 56 per arc band, 64 for marks, 40 for the trail. A pure module:
a `text.ts` or a test imports it directly.

**`<NumberLine view label name ...>`** fills its box's width (a ResizeObserver; `width` fixes it), so turning the tablet
changes the pitch and the staggering but keeps the view, the landed ticks and the roving stop.
- `name(v, state)` is each tick's accessible name with its state (`"plain"` or `"landed"`): "40 Franken, gelandet".
  `format` writes tick text (default the number), only where `labelAt` says (default long ticks and marks); `long`
  replaces `nlLong`.
- `onTick(v)` makes the ticks targets (start it with `k.cut()`); without it the line is scenery. All ticks are one tab
  stop: Left and Right step tick by tick, Home and End go to the ends, Enter or Space taps, the violet focus ring shows
  where the keyboard is. Each target is 48 px; staggered, a row has one every two pitches.
- `landed` draws a dot on those ticks. `live(v)` says which ticks are hers now; the rest and every tick while `locked`
  stay in the walk, `aria-disabled`, and answer with the help and the hand (the tap rule). `guide` is the tick the
  show-me hand points at (never in a decision). `decision` wraps the row in `<Decision>`, so the hand rings the row.
- `marks`: a pin (the bought thing with its tag) or a flag (the note) in a row under the line, on a stem from its
  tick. The tick's target covers its mark, so the present and its tick are one target. A mark with `spot` is a kit
  Spot of 60 px instead (the line must sit in your `PickPlace`). A mark is 60 px wide and centred on its tick, but
  kept inside the box: on an end tick it shifts in by up to 6 px, so it never makes the story scroll. Give it a
  picture that fits 60 px. An end tick's target (up to 64 px wide) is kept inside the box the same way.
- `arcs`: jumps with their text, forward above the line (default), `side: "below"` for backward. A band appears when an
  arc of its side is listed, so budget it with `nlHeight` from the step's start. Tick labels paint over the arcs with a
  pale outline, and a mark's stem starts under its tick's label when that label is in the lower row (`nlStemFrom`), so
  no arc or stem strikes through a number. `trail`: finished jumps of earlier
  views as small arcs in a row above the line.
- `draw={{ key, ids, onDone }}`: a new key draws the listed arcs one after the other under the watch, then `onDone`
  once. `zoom={{ key, from, onDone }}`, set with the new `view` in the same update: the old line's span grows to full
  width and fades while the new ticks fade in, under the watch, then `onDone` once. Keys come from a counter; a new
  key fires the old `onDone` first; a key set to `null` (in `onEnter`, for a new round) or leaving the screen ends it
  without its `onDone`; a line that mounts with one set plays it.
  `focus={{ key, v }}`: a new key moves the stop and the focus to tick `v` (after a zoom back, the landing tick).
- Calm mode and reduced motion: arcs appear whole, the zoom is an instant swap, no tick pulses, no watch, and `onDone`
  comes on the next frame.

```tsx
const [zoom, setZoom] = useState<NumberLineProps["zoom"]>(null);
<NumberLine view={view} label={T.line} name={(v, s) => T.tick(v, s)} onTick={(v) => { k.cut(); land(v); }}
  landed={landed} live={(v) => v === 40} marks={[{ id: "price", at: 37, kind: "pin", pic: <Present />, label: T.price }]}
  arcs={jumps} draw={draw} zoom={zoom} focus={focus} />
// Into the Rappen: setView(fine); setZoom({ key: ++n, from: coarse, onDone: () => setZoom(null) });
```

## Hundred board (`hundred-math.ts`, `hundred-board.tsx`)

**Where a number sits.** `cellOf(n, start?)` gives `{ r, c }`: with `start` 1 (default) 1 is top left and 100 bottom
right; with 0, 0 to 99. `numberAt(r, c, start?)` is the way back. `multiplesOf(k, max?, start?)` is k, 2k, 3k up to `max`
(default the last number), `columnOf(c)` and `lineOf(r)` list a column top to bottom and a line left to right, and
`openThroughLineOf(last)` is the open test "up to the line that holds `last`". A number off the board throws
`RangeError`. A pure module: a `text.ts` or a test imports it directly.

**`<HundredBoard pitch label ...>`** is a kit `Grid` of 10 by 10 at `pitch` (from `fitPitch`; 48 on the landscape
tablet, up to 64 upright), cell lines, gap 0, the digits in dark ink on top of every colour (`numbers={false}` for
thumbnails).
- `layers` (bottom first) colour cells: `{ id, cells, look, color, state }`, `look` is `"fill"`, `"rim"` (a ring 4 px
  inside the cell, so neighbours stay apart) or `"dots"` (the colour with a dot pattern). `state` is the layer's word in
  the cell's name. `rings` (`{ n, strong? }`, violet) and `glow` (orange) mark cells.
- `onTap(n)` makes the cells targets (start it with `k.cut()`); without it the board is a picture, with no button and
  no tab stop. All 100 cells are one tab stop: the arrows walk cell by cell and line by line, Home and End go to the ends
  of the line, Enter or Space taps. `open(n)` says which cells are hers now: the rest are pale, stay in the walk,
  `aria-disabled`, and answer with the help and the hand. With `onTap` the board sits in a `<Decision>` (`decision`,
  default true), so the hand rings the board. Under a 48 px pitch each target keeps to its cell and development warns.
- A cell's name is its number, each layer's `state`, "im Kreis" (`KIT.cellRinged`) and "noch zu" (`KIT.cellClosed`):
  "14, bunt, im Kreis". `cellName(n)` replaces it.
- Shows, each with a key from a counter and `onDone` once, under the watch (a tap meanwhile nudges the badge):
  `paint={{ key, layer, cells, stagger? }}`, set in the same update as the cells joining the layer, shows them one by
  one (60 ms default, "Fertig malen"); `hop={{ key, layer, path }}` does the same with KI-tty's paw arcing from cell to
  cell inside the board, half a second a hop, the cell colouring as the paw lands ("Schau zu"); `ringSeq={{ key, cells }}`
  rings cells one after the other (4, 14, 24) and they stay ringed. A new key fires the old `onDone` first; `null` (in `onEnter`, for
  a new round) or leaving the screen ends it without its `onDone`; a board that mounts with one set plays it. These rules live in one hook, `useShow` in `show.ts`,
  which the number line's draw and zoom use as well.
- `focus={{ key, n? }}`: on mount and on a new key the focus goes to the board's stop, on cell `n` if given (every step
  entry). `children` is scenery through `GridAt`.
- Calm mode and reduced motion: no paw, no arc, no stagger; painted and hopped cells colour at once, rings come
  together and stay steady, and `onDone` comes on the next frame.

```tsx
const two = multiplesOf(2);
<HundredBoard pitch={48} label={T.board} open={openThroughLineOf(40)} focus={{ key: s.visit }}
  layers={[{ id: "two", cells: painted, look: "fill", color: "#ffd9a0", state: T.painted }]}
  onTap={(n) => { k.cut(); if (two.includes(n)) setPainted((p) => [...p, n]); else k.react("wrongPick"); }}
  paint={paint} hop={hop} />
// "Fertig malen": setPainted(two); setPaint({ key: ++n, layer: "two", cells: rest, onDone: () => k.say(T.see) });
```

## Clock and calendar (`clock.tsx`, `turning.tsx`, `digital-clock.tsx`, `dial.tsx`, `calendar.tsx`, `clock-math.ts`, `calendar-math.ts`)

**The time model.** A clock value is a whole number of minutes since the story's midnight, unwrapped: it may pass
720 and 1440 (12:00 and 24:00 draw the same but stay apart). A story that keeps 1 to 12 o'clock as `h * 60 + m`
passes it unchanged. With `ring={100}` a value counts marks and only the long hand exists. `clockDigits` is the
kit's only formatting (digits read the same in both languages); every time in words ("halb vier", "Viertel vor vier",
"üç buçuk", "dörde çeyrek var", "15.30 Uhr") is built in the story's `text.ts`. A `text.ts` or practice generator
imports `clock-math.ts` and `calendar-math.ts` directly, not through this index (like `numbers.ts`).
One look for the wave: `HAND_INK` (short, long, second), `TURN_COLORS` (one colour per round, `PASSED_COLOR` first),
`GOLD`. No story passes a hand colour, and no line names a hand by its colour.

```ts
import { clockDigits, forwardTo, wedgePath } from "../../kit/clock-math.ts";
clockDigits(930);                 // "15:30"; { h24: false } "3:30"; { pad: true } "07:00" for 420
forwardTo(185, 6, "long");        // 210: the long hand walks on to the 6
wedgePath(100, 100, 0, 90, 0, 90); // a quarter slice for your own SVG
```

**ClockFace: the story owns the value.** Three ways it changes:
1. Her hand (knob drag, a number walk, a knob tap, arrow keys): the face calls `onChange(v, how)` with the new value
   (set it), `onStep` and `onHour` on the way, `onSettle(v, how)` once at the end.
2. KI-tty's show: set `value` to the end **and** `sweep={{ key, from }}` with a new key **in the same update**. The face
   draws from `from` to `value` under the watch and calls `sweep.onDone` once. Events of a sweep arrive later: use
   functional updates in them. A new key or an outside value change ends a running sweep at once: its remaining events
   come with `flushed = true` (play no sounds then) and `onDone` is called. `k.cut()` does not stop a sweep.
   **The key comes from a counter and never repeats within a mount**: a key seen before draws the end at once, with no
   show, no events and no `onDone`. Never use the value as the key (she can drag back to it).
   **A face that mounts with a sweep set plays it again** (a `key={s.visit}` remount, a phase switch): events and
   `onDone` come a second time. Clear the sweep in `onEnter` and in its own `onDone`, as below; the same holds for a
   Dial's `turn`.
3. Anything else: a new `value` without a new key is drawn at once.

`onStep` and `onHour` count a multiple when the hand reaches it going forward and when it leaves it going back, so
adding up `dir` gives the multiples at or below the hand, also after the glide back to the snap (0 to 62 to 60 is
one +1 at 60 and nothing more).

```tsx
const [v, setV] = useState(180);
const [sw, setSw] = useState<ClockSweep | null>(null);
const sweeps = useRef(0);
const turn = (to: number) => {             // KI-tty turns: value and sweep in one update
  k.cut();
  const key = ++sweeps.current;
  setSw({ key, from: v, onDone: () => setSw((s) => (s?.key === key ? null : s)) });
  setV(to);
};
<ClockFace size={344} margin={48} value={v} drive="long" snap={5} numberTap="forward" min={180}
  labels={{ face: T.clock, knob: T.knob, valueText: (x) => T.timeIs(x), number: (n) => T.num(n) }}
  onChange={(x) => setV(x)} onHour={(_, dir, flushed) => { if (dir > 0 && !flushed) sfx.ding(1); }}
  sweep={sw} slices={[{ id: "past", from: 180, to: "hand", color: PASSED_COLOR }]} guide={{ number: { n: 6, kind: "tap" } }} />
<TurnButton label={T.oneRound} caption={T.oneRoundCap} onPress={() => turn(v + 60)} />
```

Sizes: `size` is the face, `margin` the room for chips and the arrow; the box is `size + 2 * margin` (count that
against the 556 px Scene). `frame="watch"` adds a strap and a crown: its box is at least `1.1 * size` wide and
`1.75 * size` high (a larger margin wins; `useClock().boxH` is the height). `useClock().shown` is the value at rest;
a child that must follow the hand frame by frame during a sweep or drag reads `useClockShown()`. Numbers are tappable from `size` 280 (48 px
circles, 52 from 304); below that `numberTap` is off and the console says so. **The overlap rule:** a number under the
knob's 56 px circle is covered and inert while it lies there (its button stays, `aria-disabled`, so focus stays). A
knob tap without moving goes one `snap` forward, or calls `onKnobTap`. Without `onKnobTap`, a tap without moving
that lands in a covered number's circle outside the knob's core (0.45 of its hit radius, about the drawn knob)
leaves the hands where they are, with no sound and no `lookAgain`: she tapped where the hand already points
(`numberUnderKnob`, `clock-math.ts`). A story's `onKnobTap` keeps the knob's whole circle; a drag starts anywhere on
it, and Enter or Space still tap the knob. **Bands and numbers:** a number's circle lies over a hand's band and
wins the tap; where the number is covered, a tap on the long hand's band under it is the hand's (`bandAt`, `clock-math.ts`).
At 280, 304 and 344 the short band reaches 3, 3 and 0 px into the number it points at; the long band with the knob
18, 22 and 26 px into its covered number; without the knob the long band (0.74 R) and the outer part of split close
hands (to 0.8 R) reach 30 to 43 px into an uncovered number, which keeps that tap (no story pairs them today).
**Hand taps.** `onHandTap(hand)` makes each drawn hand a button; give `labels.short` and `labels.long` (and
`labels.second` with `seconds`), the console warns otherwise. Where the hands lie within 20 degrees of each other
(12:00, about 1:05, 3:16, 6:33) the two buttons split along the hand, the short one inside, the long one outside, while
each part can be 48 px (from about size 330 with a knob and 280 without). On a smaller face one button lies over both
hands, named by `labels.face` with `aria-expanded`; her tap opens the **hand chooser**: two `.pl-clock-choose` buttons
(48 px or more, one under the other, at 0.3 R below the centre, or 0.3 R above it while the long hand points into the
lower half, so 6:30 leaves both hands clear; `chooserAbove`) that show `labels.short` and `labels.long`, and her pick
calls `onHandTap`. The chooser closes on a pick, a new `value`, the watch or `disabled`, and a tap anywhere else.
Without both labels the split stays. `handsApart(v)` (`clock-math.ts`) is true while the hands stand 20 degrees or
more apart at value `v`; `handGap(aDeg, bDeg)` is the angle between two hands, 0 to 180.
`stops` halt a drag or walk; the next gesture goes on past it. `litMarks={{ from, to }}` lights the marks `from < m <= to`.
Calm: sweeps and walks jump (events flush, the end after 300 ms), the release glide jumps, pulses are a steady ring;
her own drag follows the finger in calm too.

**Guide.** `guide={{ knob: "from" | "tap", number: { n, kind: "to" | "tap" }, hand, face, around }}`. Never on the one
right answer. `knob: "from"` sets `data-guide-dir="cw"`: the hand draws an arc along the rim from the knob, to the
number when `number` is set, else a quarter turn.

**TurnButton, DigitalClock, ClockHand.**

```tsx
<TurnButton label={T.plusHour} caption="+1" icon="plus" size={56} pop onPress={() => turn(v + 60)} /> // turn() as above
<DigitalClock value={v} label={T.timeIs(v)} height={56} />          // "15:30"; lit={false} for an oven that is off
<svg width={120} height={120}><ClockHand kind="short" R={60} cx={60} cy={60} deg={90} /></svg> // name cards
```

A TurnButton counts as its `size` high (default 88), plus 20 px with a caption (108); it is locked by the sweep's own watch.

**Dial: a ring of n positions** (week n 7, year n 12, day circle n 24), position 0 at the top, clockwise. Slots are
`spot` (a kit Spot, inside your PickPlace) or `tap` (like GridTap; `wedge` makes the slice a target too; `mark` is
the neutral outline). The hand drags like the knob (`drag.min` for forward only); KI-tty turns it with `hand.at` and
`turn={{ key, from }}` in one update, as with the clock's sweep (a counter key, cleared in `onDone` and `onEnter`).
`forwardPos(at, pos, n)` gives the next unwrapped place. The overlap rule holds for slots too: while the knob lies over a
slot, a tap slot and its wedge do nothing and a spot accepts nothing (and drops its `guide`).

```tsx
<Dial n={7} size={300} label={T.week} labels={(p) => WEEKDAYS[p].short} ticks
  hand={{ look: "short", at, tip: <Paw /> }} turn={turn} rings={rounds}
  slots={WEEKDAYS.map((w, p) => ({ id: `d${p}`, pos: p, kind: "tap", label: w.long, wedge: true, mark: picked === p ? "picked" : null,
    onTap: () => { k.cut(); setTurn({ key: ++turns.current, from: at }); setAt(forwardPos(at, p, 7)); } }))} />
```

**MonthSheet: one real month on the Grid**, Monday first, title band and weekday row. Day looks come from `look(d)`;
targets go in the children at `dayAt(...)`, with the Grid's 48 px rule. Names: `monthAt(m).long`, `at(WEEKDAYS, i).short`
(capitalised, the dated form; lower them in a Turkish sentence with `toLocaleLowerCase("tr-TR")`, and build every case
ending in your `text.ts`). These tables live in `calendar-math.ts`, where `text:check` and the voice cues do not read
them yet: use them for what is shown, and write every line KI-tty says (`k.say`, `Hint`) in your `text.ts` with the
name spelled out. `reveal={{ key, onDone }}` brings the weeks in row by row under the watch (calm: at once);
a new key, or `reveal={null}`, ends a running reveal and calls its `onDone` at once. Another `year` or `month` shows all
its rows.

```tsx
const pitch = 56;
<MonthSheet year={2026} month={12} pitch={pitch} label={T.december} weekend
  look={(d) => (d === 24 ? { sticker: <Person who="mama" size={30} /> } : d < today ? { tint: PASSED_COLOR } : undefined)}>
  <GridTap at={dayAt(2026, 12, 24)} label={T.day24} onTap={() => { k.cut(); pick(24); }} />
</MonthSheet>
```
