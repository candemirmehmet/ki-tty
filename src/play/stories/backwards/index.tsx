import { defineStory, lazyStory } from "../../kit/index.ts";
import { TileIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "backwards",
  category: "geheimzahlen",
  order: 120,
  title: T.title,
  icon: <TileIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.BackwardsStory)),
});
