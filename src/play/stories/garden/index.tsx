import { defineStory } from "../../kit/index.ts";
import { BedIcon } from "./parts.tsx";
import { GardenStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "garden",
  category: "gross-klein",
  order: 40,
  title: T.title,
  icon: <BedIcon size={90} />,
  Component: GardenStory,
});
