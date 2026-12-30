import { defineStory, lazyStory } from "../../kit/index.ts";
import { StairsIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "stairs",
  category: "muster",
  order: 145,
  title: T.title,
  icon: <StairsIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.StairsStory)),
});
