import { defineStory, lazyStory } from "../../kit/index.ts";
import { Pic } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "word-patterns",
  category: "muster",
  order: 115,
  title: T.title,
  icon: (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Pic name="book" size={50} />
      <Pic name="hand" size={40} />
      <Pic name="shoe" size={50} />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.WordPatternsStory)),
});
