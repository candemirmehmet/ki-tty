import { defineStory, lazyStory } from "../../kit/index.ts";
import { PurseIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "coins",
  category: "zeit-geld",
  order: 140,
  title: T.title,
  icon: <PurseIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.CoinsStory)),
});
