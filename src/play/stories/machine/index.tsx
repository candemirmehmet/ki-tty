import { defineStory } from "../../kit/index.ts";
import { MachineTileSvg } from "./art.tsx";
import { MachineStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "machine",
  category: "geheimzahlen",
  order: 125,
  title: T.title,
  icon: <MachineTileSvg size={90} />,
  Component: MachineStory,
});
