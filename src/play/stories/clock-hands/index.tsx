import { defineStory, lazyStory } from "../../kit/index.ts";
import { CuckooClockIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "clock-hands",
  category: "zeit-geld",
  order: 180,
  title: T.title,
  icon: <CuckooClockIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.ClockHandsStory)),
});
