import { defineStory } from "../../kit/index.ts";
import { YearRingIcon } from "./art.tsx";
import { YearStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "year",
  category: "zeit-geld",
  order: 205,
  title: T.title,
  icon: <YearRingIcon size={110} />,
  Component: YearStory,
});
