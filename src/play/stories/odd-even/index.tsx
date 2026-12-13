import { defineStory } from "../../kit/index.ts";
import { SockSvg } from "./art.tsx";
import { OddEvenStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "odd-even",
  category: "zahlen",
  order: 95,
  title: T.title,
  icon: (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 2 }}>
      <SockSvg size={30} />
      <SockSvg size={30} flip />
      <span style={{ width: 8 }} />
      <SockSvg size={30} />
    </span>
  ),
  Component: OddEvenStory,
});
