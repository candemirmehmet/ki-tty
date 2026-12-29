import { defineStory, lazyStory } from "../../kit/index.ts";
import { TulipBedIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "magic-square",
  category: "plus",
  order: 175,
  title: T.title,
  icon: <TulipBedIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.MagicSquareStory)),
});
