import { defineStory } from "../../kit/index.ts";
import { AverageIcon } from "./art.tsx";
import { AverageStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "average",
  category: "teilen",
  order: 135,
  title: T.title,
  icon: <AverageIcon size={110} />,
  Component: AverageStory,
});
