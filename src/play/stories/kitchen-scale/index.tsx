import { defineStory, lazyStory } from "../../kit/index.ts";
import { KitchenScaleIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "kitchen-scale", category: "messen", order: 10, title: T.title, icon: <KitchenScaleIcon size={110} />, Component: lazyStory(() => import("./Story.tsx").then((m) => m.KitchenScaleStory)) });
