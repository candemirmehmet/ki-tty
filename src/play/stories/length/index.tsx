import { defineStory, lazyStory } from "../../kit/index.ts";
import { LengthIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "length", category: "messen", order: 20, title: T.title, icon: <LengthIcon size={110} />, Component: lazyStory(() => import("./Story.tsx").then((m) => m.LengthStory)) });
