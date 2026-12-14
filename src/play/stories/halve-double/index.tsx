import { defineStory } from "../../kit/index.ts";
import { HalveDoubleIcon } from "./art.tsx";
import { HalveDoubleStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "halve-double",
  category: "mal",
  order: 160,
  title: T.title,
  icon: <HalveDoubleIcon size={110} />,
  Component: HalveDoubleStory,
});
