import { defineStory } from "../../kit/index.ts";
import { KitchenScaleIcon } from "./art.tsx";
import { KitchenScaleStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "kitchen-scale", category: "messen", order: 10, title: T.title, icon: <KitchenScaleIcon size={110} />, Component: KitchenScaleStory });
