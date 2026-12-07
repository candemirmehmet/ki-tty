import { motion } from "motion/react";
import { useEffect } from "react";
import { HTML_LANG } from "../ui/lang.ts";
import { KIT, useKitty } from "./kit/index.ts";
import type { StoryDef } from "./kit/index.ts";

const GREETING = { de: `${KIT.greeting.de} ${KIT.homeAsk.de}`, tr: `${KIT.greeting.tr} ${KIT.homeAsk.tr}` };

/** KI-tty greets her and shows every story as a big tile, in any order. */
export function Home({ stories, onOpen }: { stories: readonly StoryDef[]; onOpen: (id: string) => void }) {
  const k = useKitty();
  useEffect(() => {
    k.say(GREETING, { mood: "happy" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pl-scene">
      <div className="pl-tiles">
        {stories.map((s, i) => (
          <motion.button
            key={s.id}
            type="button"
            className="pl-tile"
            lang={HTML_LANG[k.lang]}
            onClick={() => onOpen(s.id)}
            initial={k.calm ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.9 }}
            animate={k.calm ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            whileHover={k.calm ? undefined : { y: -6, rotate: i % 2 ? 1.5 : -1.5 }}
            whileTap={k.calm ? undefined : { scale: 0.95 }}
            transition={k.calm ? undefined : { type: "spring", stiffness: 300, damping: 16, delay: i * 0.06 }}
          >
            <span className="pl-tile-icon" aria-hidden="true">
              {s.icon}
            </span>
            <span>{s.title[k.lang]}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
