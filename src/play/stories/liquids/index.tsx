import { defineStory, lazyStory } from "../../kit/index.ts";
import { LiquidsIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "liquids", category: "messen", order: 30, title: T.title, icon: <LiquidsIcon size={110} />, Component: lazyStory(() => import("./Story.tsx").then((m) => m.LiquidsStory)) });
