import { motion } from "motion/react";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../ui/lang.ts";
import { DoorIcon, KIT, PawMark, preloadStory, useKitty, wasSeen } from "./kit/index.ts";
import type { Category, StoryDef } from "./kit/index.ts";

/** `seen` (U02): a quiet paw in the corner of a story she has opened; the tile keeps its size and name. */
function Tile({ index, className, onClick, icon, label, seen = false }: { index: number; className?: string; onClick: () => void; icon: ReactNode; label: string; seen?: boolean }) {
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
      {seen && <PawMark />}
    </motion.button>
  );
}

/** U01: the story she left, as one wide tile above the doors; its tap opens the stored step. */
function ResumeTile({ story, onResume }: { story: StoryDef; onResume: () => void }) {
  const k = useKitty();
  const title = story.title[k.lang];
  return (
    <motion.button
      type="button"
      className="pl-tile pl-resume"
      lang={HTML_LANG[k.lang]}
      aria-label={`${KIT.next[k.lang]}: ${title}`}
      onClick={onResume}
      initial={k.calm ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.9 }}
      animate={k.calm ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      whileTap={k.calm ? undefined : { scale: 0.95 }}
      transition={k.calm ? undefined : { type: "spring", stiffness: 300, damping: 16 }}
    >
      <span className="pl-tile-icon" aria-hidden="true">
        {story.icon}
      </span>
      <span>{title}</span>
      <span className="pl-resume-go" aria-hidden="true">
        ▶
      </span>
    </motion.button>
  );
}

/**
 * KI-tty greets her and shows one door per kind of story. With `ask` (a story went wrong) she only asks `KIT.homeAsk`.
 * With `resume` (U01) the story she left sits above the doors and she asks `KIT.resumeAsk` instead of `KIT.doorsAsk`.
 */
export function Home({
  categories,
  ask = false,
  resume,
  onOpen,
}: {
  categories: readonly Category[];
  ask?: boolean;
  resume?: { story: StoryDef; onResume(): void };
  onOpen: (id: Category["id"]) => void;
}) {
  const k = useKitty();
  useEffect(() => {
    // Home's own mount line, so no other effect has to run after it (StrictMode runs this one twice).
    if (ask) {
      k.say(KIT.homeAsk, { mood: "happy" });
      return;
    }
    // Two lines, not one joined sentence: a recording is found by the exact text of a line.
    const next = resume ? KIT.resumeAsk : KIT.doorsAsk;
    k.say(KIT.greeting, { mood: "happy", then: () => k.say(next, { mood: "happy" }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: Home's greeting is said once
  return (
    <div className="pl-scene">
      {resume && !ask && <ResumeTile story={resume.story} onResume={resume.onResume} />}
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the door's title is said once
  // Her tap on a tile then opens the story without waiting for its code.
  useEffect(() => stories.forEach(preloadStory), [stories]);
  return (
    <div className="pl-scene">
      <h2 className="pl-door-head" lang={HTML_LANG[k.lang]}>
        <DoorIcon category={category} size={64} />
        <span>{category.title[k.lang]}</span>
      </h2>
      {/* More than two rows of three: the smaller tiles, so a full door (zeit-geld holds 10) fits without scrolling. */}
      <div className="pl-tiles" data-many={stories.length > 6 ? "" : undefined}>
        {stories.map((s, i) => (
          <Tile key={s.id} index={i} onClick={() => onOpen(s.id)} icon={s.icon} label={s.title[k.lang]} seen={wasSeen(s.id)} />
        ))}
      </div>
    </div>
  );
}
