import { defineStory } from "../../kit/index.ts";
import { CuckooClockIcon } from "./art.tsx";
import { ClockHandsStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "clock-hands",
  category: "zeit-geld",
  order: 180,
  title: T.title,
  icon: <CuckooClockIcon size={110} />,
  Component: ClockHandsStory,
});
