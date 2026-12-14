import { AppleSvg, Person, defineStory } from "../../kit/index.ts";
import { GhostApple } from "./art.tsx";
import { ApplesAwayStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "apples-away",
  category: "minus",
  order: 33,
  title: T.title,
  icon: (
    <span style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
      <AppleSvg size={36} />
      <AppleSvg size={36} />
      <GhostApple size={36} />
      <Person who="dede" size={52} />
    </span>
  ),
  Component: ApplesAwayStory,
});
