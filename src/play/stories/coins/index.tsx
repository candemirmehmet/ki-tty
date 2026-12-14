import { defineStory } from "../../kit/index.ts";
import { PurseIcon } from "./art.tsx";
import { CoinsStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "coins",
  category: "zeit-geld",
  order: 140,
  title: T.title,
  icon: <PurseIcon size={110} />,
  Component: CoinsStory,
});
