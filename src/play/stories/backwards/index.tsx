import { defineStory } from "../../kit/index.ts";
import { TileIcon } from "./art.tsx";
import { BackwardsStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "backwards",
  category: "geheimzahlen",
  order: 120,
  title: T.title,
  icon: <TileIcon size={110} />,
  Component: BackwardsStory,
});
