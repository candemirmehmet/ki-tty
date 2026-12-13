import { defineStory } from "../../kit/index.ts";
import { ChairSvg, rowColor } from "./parts.tsx";
import { RowsStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "rows",
  category: "mal",
  order: 30,
  title: T.title,
  icon: (
    <span style={{ display: "grid", gridTemplateColumns: "repeat(3, 30px)", gap: 2 }}>
      {[0, 1].flatMap((r) => [0, 1, 2].map((c) => <ChairSvg key={`${r}${c}`} size={30} seat={rowColor(2 - c)} />))}
    </span>
  ),
  Component: RowsStory,
});
