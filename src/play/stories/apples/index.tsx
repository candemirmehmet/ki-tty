import { AppleSvg, Person, defineStory, lazyStory } from "../../kit/index.ts";
import { T } from "./text.ts";

export default defineStory({
  id: "apples",
  category: "plus",
  order: 10,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
      <Person who="papa" size={48} />
      <AppleSvg size={40} />
      <AppleSvg size={40} />
      <Person who="mama" size={48} />
    </span>
  ),
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.ApplesStory)),
});
