// The idea step's three worked examples: Opa's tulips, Papa's Brötli and Mama's Guetzli. A card is optional:
// a click makes KI-tty tell it.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Person, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BroetliSvg, GuetzliSvg, TulipSvg } from "./art.tsx";
import { T } from "./text.ts";

interface Example {
  readonly id: string;
  readonly who: "dede" | "papa" | "mama";
  readonly title: Bi;
  readonly line: Bi;
  readonly pic: ReactNode;
}

const EXAMPLES: readonly Example[] = [
  { id: "tulip", who: "dede", title: T.exTulipTitle, line: T.exTulip, pic: <TulipSvg size={52} /> },
  { id: "bread", who: "papa", title: T.exBreadTitle, line: T.exBread, pic: <BroetliSvg size={52} /> },
  { id: "guetzli", who: "mama", title: T.exGuetzliTitle, line: T.exGuetzli, pic: <GuetzliSvg size={52} /> },
];

export function ExampleCards() {
  const k = useKitty();
  return (
    <div className="square-neighbours-excards">
      {EXAMPLES.map((ex, i) => (
        <motion.button
          key={ex.id}
          type="button"
          className="square-neighbours-excard"
          initial={k.calm ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
          animate={k.calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
          // Motion's hover ignores touch pointers, so this lift shows on hover devices only; off in calm mode.
          whileHover={k.calm ? undefined : { y: -3 }}
          whileTap={k.calm ? undefined : { scale: 0.95 }}
          transition={k.calm ? { duration: 0.3 } : { type: "spring", stiffness: 320, damping: 14, delay: 1.2 + i * 0.15 }}
          onClick={() => {
            k.cut();
            sfx.tap();
            k.say(ex.line, { mood: "happy" });
          }}
        >
          <span className="square-neighbours-expics">
            <Person who={ex.who} size={44} />
            {ex.pic}
          </span>
          <Txt line={ex.title} />
        </motion.button>
      ))}
    </div>
  );
}
