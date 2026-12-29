import { defineStory, lazyStory } from "../../kit/index.ts";
import { RectanglesIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "rectangles",
  category: "teilen",
  order: 150,
  title: T.title,
  icon: <RectanglesIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.RectanglesStory)),
});
