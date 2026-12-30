import { defineStory, lazyStory } from "../../kit/index.ts";
import { GuetzliSvg } from "../../kit/index.ts";
import { MagnifierSvg } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "pattern",
  category: "muster",
  order: 60,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <span style={{ display: "grid", gridTemplateColumns: "repeat(2, 26px)", gap: 2 }}>
        <GuetzliSvg size={26} />
        <GuetzliSvg size={26} />
        <GuetzliSvg size={26} />
        <GuetzliSvg size={26} />
      </span>
      <MagnifierSvg size={64} />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.PatternStory)),
});
