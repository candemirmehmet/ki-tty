import { defineStory } from "../../kit/index.ts";
import { RectanglesIcon } from "./art.tsx";
import { RectanglesStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "rectangles",
  category: "teilen",
  order: 150,
  title: T.title,
  icon: <RectanglesIcon size={110} />,
  Component: RectanglesStory,
});
