import { defineStory, lazyStory } from "../../kit/index.ts";
import { ShareIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "sharing",
  category: "teilen",
  order: 80,
  title: T.title,
  icon: <ShareIcon />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.SharingStory)),
});
