import { defineStory, lazyStory } from "../../kit/index.ts";
import { SquareCakeIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "square-neighbours",
  category: "mal",
  order: 155,
  title: T.title,
  icon: <SquareCakeIcon size={90} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.SquareNeighboursStory)),
});
