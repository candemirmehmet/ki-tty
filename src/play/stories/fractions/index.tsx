import { defineStory, lazyStory } from "../../kit/index.ts";
import { PizzaSvg } from "./parts.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "fractions",
  category: "teilen",
  order: 85,
  title: T.title,
  icon: <PizzaSvg size={110} cuts={["v", "h"]} labels={false} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.FractionsStory)),
});
