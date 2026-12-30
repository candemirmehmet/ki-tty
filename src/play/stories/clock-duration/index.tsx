import { defineStory, lazyStory } from "../../kit/index.ts";
import { ClockDurationIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "clock-duration",
  category: "zeit-geld",
  order: 195,
  title: T.title,
  icon: <ClockDurationIcon size={90} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.ClockDurationStory)),
});
