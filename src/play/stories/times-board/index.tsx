import { defineStory, lazyStory } from "../../kit/index.ts";
import { TimesBoardIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "times-board",
  category: "mal",
  order: 32,
  title: T.title,
  icon: <TimesBoardIcon />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.TimesBoardStory)),
});
