import { defineStory, lazyStory } from "../../kit/index.ts";
import { HalveDoubleIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "halve-double",
  category: "mal",
  order: 160,
  title: T.title,
  icon: <HalveDoubleIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.HalveDoubleStory)),
});
