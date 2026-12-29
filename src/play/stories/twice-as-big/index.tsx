import { defineStory, lazyStory } from "../../kit/index.ts";
import { TrayIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "twice-as-big",
  category: "formen",
  order: 170,
  title: T.title,
  icon: <TrayIcon size={110} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.TwiceStory)),
});
