import { defineStory, lazyStory } from "../../kit/index.ts";
import { SixtyIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "sixty",
  category: "zeit-geld",
  order: 200,
  title: T.title,
  icon: <SixtyIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.SixtyStory)),
});
