import { FishSvg, PlateSvg, defineStory, lazyStory } from "../../kit/index.ts";
import { T } from "./text.ts";

export default defineStory({
  id: "fish",
  category: "minus",
  order: 20,
  title: T.title,
  icon: (
    <span style={{ display: "grid", width: 150, justifyItems: "center" }}>
      <span style={{ display: "flex", marginBottom: -18, position: "relative" }}>
        <FishSvg size={50} />
        <FishSvg size={50} />
        <FishSvg size={50} />
      </span>
      <PlateSvg />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.FishStory)),
});
