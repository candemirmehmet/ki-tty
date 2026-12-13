import { defineStory } from "../../kit/index.ts";
import { SandwichSvg } from "./routines.tsx";
import { RecipeStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "recipe", category: "knobeln", order: 70, title: T.title, icon: <SandwichSvg size={120} />, Component: RecipeStory });
