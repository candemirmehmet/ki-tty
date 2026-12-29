import { defineStory, lazyStory } from "../../kit/index.ts";
import { ThingPic } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "float-sink",
  category: "knobeln",
  order: 110,
  title: T.title,
  icon: (
    <span style={{ display: "flex", gap: 2, alignItems: "flex-end" }}>
      <ThingPic id="log" size={52} />
      <ThingPic id="stone" size={36} />
      <ThingPic id="boat" size={40} />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.FloatSinkStory)),
});
