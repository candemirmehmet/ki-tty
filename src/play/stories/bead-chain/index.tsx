import { defineStory } from "../../kit/index.ts";
import { BraceletIcon } from "./art.tsx";
import { BeadChainStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "bead-chain",
  category: "muster",
  order: 62,
  title: T.title,
  icon: <BraceletIcon />,
  Component: BeadChainStory,
});
