import { defineStory, lazyStory } from "../../kit/index.ts";
import { ScaleIcon } from "./parts.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "balance", category: "geheimzahlen", order: 90, title: T.title, icon: <ScaleIcon size={110} />, Component: lazyStory(() => import("./Story.tsx").then((m) => m.BalanceStory)) });
