import { defineStory, lazyStory } from "../../kit/index.ts";
import { FenceSvg, ShedSvg } from "./parts.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "halves",
  category: "gross-klein",
  order: 45,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
      <ShedSvg w={34} />
      <ShedSvg w={34} />
      <FenceSvg h={44} />
      <span style={{ opacity: 0.25, display: "flex", gap: 2 }}>
        <ShedSvg w={34} />
        <ShedSvg w={34} />
      </span>
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.HalvesStory)),
});
