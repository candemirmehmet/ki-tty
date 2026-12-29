import { defineStory, lazyStory } from "../../kit/index.ts";
import { CalendarJumpIcon } from "./art.tsx";
import { T } from "./text.ts";

export default defineStory({
  id: "calendar-jumps",
  category: "zeit-geld",
  order: 210,
  title: T.title,
  icon: <CalendarJumpIcon size={90} />,
  Component: lazyStory(() => import("./Story.tsx").then((m) => m.CalendarJumpsStory)),
});
