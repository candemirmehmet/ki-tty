import { defineStory } from "../../kit/index.ts";
import { SixtyIcon } from "./art.tsx";
import { SixtyStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "sixty",
  category: "zeit-geld",
  order: 200,
  title: T.title,
  icon: <SixtyIcon size={110} />,
  Component: SixtyStory,
});
