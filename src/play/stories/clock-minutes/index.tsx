import { defineStory, lazyStory } from "../../kit/index.ts";
import { ClockMinutesIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "clock-minutes",
  category: "zeit-geld",
  order: 185,
  title: T.title,
  icon: <ClockMinutesIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.ClockMinutesStory)),
});
