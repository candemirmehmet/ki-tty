import { defineStory, lazyStory } from "../../kit/index.ts";
import { TenFrameIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "make-ten",
  category: "plus",
  order: 15,
  title: T.title,
  icon: <TenFrameIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.MakeTenStory)),
});
