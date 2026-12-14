import { defineStory } from "../../kit/index.ts";
import { BagIcon } from "./art.tsx";
import { BagTrickStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "bag-trick",
  category: "geheimzahlen",
  order: 130,
  title: T.title,
  icon: <BagIcon size={110} />,
  Component: BagTrickStory,
});
