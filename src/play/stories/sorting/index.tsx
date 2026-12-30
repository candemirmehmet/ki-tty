import { defineStory, lazyStory } from "../../kit/index.ts";
import { ThingSvg } from "./parts.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "sorting",
  category: "knobeln",
  order: 100,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
      {[1, 3, 5, 7].map((v) => (
        <ThingSvg key={v} kind="pot" v={v} scale={0.55} />
      ))}
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.SortingStory)),
});
