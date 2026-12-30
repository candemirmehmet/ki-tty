import { defineStory, lazyStory } from "../../kit/index.ts";
import { PieceArt } from "./parts.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "times-ten",
  category: "mal",
  order: 105,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
      <PieceArt h={3} small />
      <PieceArt h={2} small />
      <PieceArt h={1} small />
      <PieceArt h={0} small />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.TimesTenStory)),
});
