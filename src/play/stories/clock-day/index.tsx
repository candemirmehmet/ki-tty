import { defineStory } from "../../kit/index.ts";
import { DayClockIcon } from "./art.tsx";
import { ClockDayStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "clock-day",
  category: "zeit-geld",
  order: 190,
  title: T.title,
  icon: <DayClockIcon size={110} />,
  Component: ClockDayStory,
});
