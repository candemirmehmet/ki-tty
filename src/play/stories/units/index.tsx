import { defineStory, lazyStory } from "../../kit/index.ts";
import { UnitsIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "units", category: "messen", order: 40, title: T.title, icon: <UnitsIcon size={110} />, Component: lazyStory(() => import("./Story.tsx").then((m) => m.UnitsStory)) });
