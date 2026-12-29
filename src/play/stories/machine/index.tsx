import { defineStory, lazyStory } from "../../kit/index.ts";
import { MachineTileSvg } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "machine",
  category: "geheimzahlen",
  order: 125,
  title: T.title,
  icon: <MachineTileSvg size={90} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.MachineStory)),
});
