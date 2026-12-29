import { defineStory, lazyStory } from "../../kit/index.ts";
import { BraceletIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "bead-chain",
  category: "muster",
  order: 62,
  title: T.title,
  icon: <BraceletIcon />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.BeadChainStory)),
});
