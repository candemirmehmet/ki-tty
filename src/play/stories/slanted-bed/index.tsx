import { defineStory } from "../../kit/index.ts";
import { SlantedBedIcon } from "./art.tsx";
import { SlantedBedStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "slanted-bed",
  category: "formen",
  order: 165,
  title: T.title,
  icon: <SlantedBedIcon size={110} />,
  Component: SlantedBedStory,
});
