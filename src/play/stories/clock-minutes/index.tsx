import { defineStory } from "../../kit/index.ts";
import { ClockMinutesIcon } from "./art.tsx";
import { ClockMinutesStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "clock-minutes",
  category: "zeit-geld",
  order: 185,
  title: T.title,
  icon: <ClockMinutesIcon size={110} />,
  Component: ClockMinutesStory,
});
