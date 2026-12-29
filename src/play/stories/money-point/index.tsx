import { defineStory, lazyStory } from "../../kit/index.ts";
import { MoneyPointIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "money-point",
  category: "zeit-geld",
  order: 141,
  title: T.title,
  icon: <MoneyPointIcon />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.MoneyPointStory)),
});
