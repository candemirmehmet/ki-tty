// Two shorter worked examples: six number cards sorted pair by pair, and four books merged from two
// sorted pairs. No WHY round; KI-tty names what made it work in one line.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { KIT, Person, Txt, celebrate, useKitty } from "../../kit/index.ts";
import { BubbleBoard } from "./Bubble.tsx";
import { MergeTree } from "./Merge.tsx";
import { toItems } from "./draws.ts";
import { T } from "./text.ts";

export interface Example {
  readonly id: "cards" | "books";
  readonly who: "papa" | "mama";
}
export const EXAMPLES: readonly Example[] = [
  { id: "cards", who: "papa" },
  { id: "books", who: "mama" },
];

// Chosen so the second walk swaps nothing: she sees how a quiet walk says "done".
const CARDS = toItems([31, 12, 25, 40, 77, 58], "c");
const BOOKS = [toItems([2, 5], "b"), toItems([1, 4], "d")];

export function SortExample({ ex, back, children }: { ex: Example; back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const X = T.ex[ex.id];

  useEffect(() => {
    k.setHat(null);
    k.say(X.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's opening line, once per visit

  const finish = () => {
    celebrate(k, "task");
    setDone(true);
    k.say(X.done, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
  };

  const side = (
    <span className="so-who">
      <Person who={ex.who} size={60} />
      <Txt line={KIT[ex.who]} />
    </span>
  );
  const extra = (
    <>
      {back}
      {done && children}
    </>
  );

  return ex.id === "cards" ? (
    <BubbleBoard kind="card" start={CARDS} onSorted={finish} side={side} extra={extra} />
  ) : (
    <MergeTree kind="book" start={BOOKS} scale={0.9} onDone={finish} side={side} extra={extra} />
  );
}
