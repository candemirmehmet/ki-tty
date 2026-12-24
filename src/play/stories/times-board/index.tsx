import { defineStory } from "../../kit/index.ts";
import { TimesBoardIcon } from "./art.tsx";
import { TimesBoardStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "times-board",
  category: "mal",
  order: 32,
  title: T.title,
  icon: <TimesBoardIcon />,
  Component: TimesBoardStory,
});
