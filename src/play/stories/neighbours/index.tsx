import { defineStory } from "../../kit/index.ts";
import { StreetIcon } from "./art.tsx";
import { NeighboursStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "neighbours", category: "zahlen", order: 50, title: T.title, icon: <StreetIcon />, Component: NeighboursStory });
