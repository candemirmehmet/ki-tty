import { defineStory } from "../../kit/index.ts";
import { PizzaSvg } from "./parts.tsx";
import { FractionsStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "fractions",
  category: "teilen",
  order: 85,
  title: T.title,
  icon: <PizzaSvg size={110} cuts={["v", "h"]} labels={false} />,
  Component: FractionsStory,
});
