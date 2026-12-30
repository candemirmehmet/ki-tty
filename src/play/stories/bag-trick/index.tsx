import { defineStory, lazyStory } from "../../kit/index.ts";
import { BagIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "bag-trick",
  category: "geheimzahlen",
  order: 130,
  title: T.title,
  icon: <BagIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.BagTrickStory)),
});
