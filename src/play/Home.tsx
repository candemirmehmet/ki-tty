import { motion } from "motion/react";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../ui/lang.ts";
import { DoorIcon, KIT, useKitty } from "./kit/index.ts";
import type { Category, StoryDef } from "./kit/index.ts";

function Tile({ index, className, onClick, icon, label }: { index: number; className?: string; onClick: () => void; icon: ReactNode; label: string }) {
  const k = useKitty();
  return (
    <motion.button
      type="button"
      className={className ? `pl-tile ${className}` : "pl-tile"}
      lang={HTML_LANG[k.lang]}
      onClick={onClick}
      initial={k.calm ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.9 }}
      animate={k.calm ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      whileHover={k.calm ? undefined : { y: -6, rotate: index % 2 ? 1.5 : -1.5 }}
      whileTap={k.calm ? undefined : { scale: 0.95 }}
      transition={k.calm ? undefined : { type: "spring", stiffness: 300, damping: 16, delay: index * 0.05 }}
    >
      <span className="pl-tile-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </motion.button>
  );
}

/** KI-tty greets her and shows one door per kind of story. With `ask` (a story went wrong) she only asks `KIT.homeAsk`. */
export function Home({ categories, ask = false, onOpen }: { categories: readonly Category[]; ask?: boolean; onOpen: (id: Category["id"]) => void }) {
  const k = useKitty();
  useEffect(() => {
    // Home's own mount line, so no other effect has to run after it (StrictMode runs this one twice).
    if (ask) {
      k.say(KIT.homeAsk, { mood: "happy" });
      return;
    }
    // Two lines, not one joined sentence: a recording is found by the exact text of a line.
    k.say(KIT.greeting, { mood: "happy", then: () => k.say(KIT.doorsAsk, { mood: "happy" }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pl-scene">
      <div className="pl-tiles pl-doors">
        {categories.map((c, i) => (
          <Tile key={c.id} index={i} className="pl-door" onClick={() => onOpen(c.id)} icon={<DoorIcon category={c} />} label={c.title[k.lang]} />
        ))}
      </div>
    </div>
  );
}

/** Behind one door: the stories of that kind, as big tiles, in any order. */
export function CategoryScreen({ category, stories, onOpen }: { category: Category; stories: readonly StoryDef[]; onOpen: (id: string) => void }) {
  const k = useKitty();
  useEffect(() => {
    // Two lines, as on the home screen, so each finds its recording.
    k.say(category.title, { mood: "curious", then: () => k.say(KIT.pickStory, { mood: "curious" }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pl-scene">
      <h2 className="pl-door-head" lang={HTML_LANG[k.lang]}>
        <DoorIcon category={category} size={64} />
        <span>{category.title[k.lang]}</span>
      </h2>
      <div className="pl-tiles">
        {stories.map((s, i) => (
          <Tile key={s.id} index={i} onClick={() => onOpen(s.id)} icon={s.icon} label={s.title[k.lang]} />
        ))}
      </div>
    </div>
  );
}
