import { defineStory } from "../../kit/index.ts";
import { ShareIcon } from "./art.tsx";
import { SharingStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "sharing",
  category: "teilen",
  order: 80,
  title: T.title,
  icon: <ShareIcon />,
  Component: SharingStory,
});
