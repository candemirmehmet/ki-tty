import { defineStory, lazyStory } from "../../kit/index.ts";
import { YearRingIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "year",
  category: "zeit-geld",
  order: 205,
  title: T.title,
  icon: <YearRingIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.YearStory)),
});
