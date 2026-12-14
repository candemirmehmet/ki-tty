import { defineStory } from "../../kit/index.ts";
import { SquareCakeIcon } from "./art.tsx";
import { SquareNeighboursStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "square-neighbours",
  category: "mal",
  order: 155,
  title: T.title,
  icon: <SquareCakeIcon size={90} />,
  Component: SquareNeighboursStory,
});
