# Play kit: how to write a story

A story is a folder `src/play/stories/<id>/` with `index.tsx` (default export below), `text.ts` (every
line `{ de, tr }`, new lines marked `// NEW`; Swiss German with "ss", never the sharp s; full Turkish alphabet;
no dashes) and the component. Nothing else changes: the home tile appears by itself. Open it at `/#<id>`.
Import only from `../../kit/index.ts`. Examples: `stories/apples/`, `stories/fish/`.

```tsx
// index.tsx
export default defineStory({ id: "coins", order: 30, title: T.title, icon: <CoinSvg size={90} />, Component: CoinsStory });
```

**Screen.** KI-tty and her bubble sit left; your component fills the right. Return
`<><Scene>pictures</Scene><Actions>buttons</Actions></>`. A home button is always in the bar.

**KI-tty:** `const k = useKitty()` gives `k.lang`, `k.calm`, `k.t(bi)`, and
- `k.say(bi, { mood?, queue?, then? })`: shows and speaks a line; `then` runs when it is over (chain lines with it).
- `k.setMood("curious" | "thinking" | "confused" | "happy" | "proud" | "sleepy")`
- `k.react("hop" | "dance" | "sneeze" | "tumble" | "squash" | "search" | "cheer", { item? })`: `cheer` = hearts, purr, tada; `tumble` drops `item` (default apples).
- `k.setHat(node | null)`: something on her head. `k.later(ms, fn)`: a delayed step, cancelled on leaving.

**Hands on.** `<PickPlace onPlace={(pieceId, spotId) => ...}>` around `<Piece id label={bi} disabled? wiggle? layoutId?>pic</Piece>`
and `<Spot id label={bi} accepts? onClick?>contents</Spot>`. Drag, click-then-click and Enter all work; with one
accepting Spot a click places at once. You decide in `onPlace` (refuse with `sfx.boing()` and a line).
`<ToKitty label={bi} disabled? onArrive={fn}>pic</ToKitty>` feeds KI-tty (click, drag onto her, Enter).
Give the placed copy the same `layoutId` and it flies. All targets are at least 48 px.

**UI.** `BigButton` (`tone`: go, same, diff, sun, plain), `SameOrDifferent onPick`, `Hint line`, `Txt line`,
`Card active?`, `MathCard` ("2 + 3 = 5", use "−" for minus), `TitleCard title>pics</TitleCard>`.

**WHY.** `<WhyChooser reasons={[{ id, text }]} onPick={id => ...} prompt? />` shuffles 2 or 3 cards and asks
"Warum?" (`prompt={null}` for a guess). Give every wrong reason its own gentle line plus a counting help; never "falsch".

**Counting help.** `const c = useCounting()`; `c.run(key, n, { speak?, then? })` ticks 1..n with dings;
`<Pile n item={pic} shown={c.shown(key)} faded? />` draws n pictures with the badges.

**Practice.** A module constant `const SPEC: PracticeSpec<"a" | "b"> = { normal: { a: [2, 6], b: [2, 6] }, steep: { a: [7, 15], b: [7, 15] }, where: (n) => n.a > n.b }`,
then `const p = usePractice(SPEC)`. `p.next(band?)` draws numbers that never repeat the last draw.
`{p.nums && <Round key={p.round} {...p.nums} />}` and `<PracticeBar practice={p} />` ("Nochmal mit neuen Zahlen", "Steiler").
Also `drawNumbers`, `randInt`, `shuffle`.

**Art.** `AppleSvg`, `PearSvg`, `BasketSvg`, `FishSvg ghost?`, `PlateSvg`, `CoinSvg value?`, `BlockSvg color?`
(`BLOCK_COLORS`), `Person who="papa" | "mama" | "dede" | "babaanne"` (`WHO_NAME`), `HeartSvg`. Your own SVG: a
component in your folder; any ReactNode works as a picture. Names: `KIT.papa` and so on.

**Sound.** `sfx.pop | ding(n) | boing | meow | purr | chomp | sneeze | whoosh | snip | clack | tumble | tada`.
Silent in calm mode by itself.

**Rules.** Shape: scene, hands on, decide, WHY, the idea and what it is good for, practice; KI-tty wrong on purpose
once where it fits. No timers, scores, stars or counts of right and wrong. In calm mode (`k.calm`) nothing moves:
give loops and transforms a calm variant (`initial={{ opacity: 0 }}`). Mount effects only `say`, `setMood`,
`setHat`; start `later` chains from clicks (React StrictMode runs mount effects twice). Story CSS goes in a
`<style href="ki-tty-<id>" precedence="default">` with class names prefixed by your id.
