import { defineStory } from "../../kit/index.ts";
import { MoneyPointIcon } from "./art.tsx";
import { MoneyPointStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "money-point",
  category: "zeit-geld",
  order: 141,
  title: T.title,
  icon: <MoneyPointIcon />,
  Component: MoneyPointStory,
});
