import { NoteSvg, Person, defineStory, lazyStory } from "../../kit/index.ts";
import { T } from "./text.ts";

export default defineStory({
  id: "change",
  category: "zeit-geld",
  order: 142,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
      <Person who="dede" size={52} />
      <NoteSvg value={50} width={60} />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.ChangeStory)),
});
