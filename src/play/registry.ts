import type { StoryDef } from "./kit/index.ts";

// Every story folder is found here, so adding one touches no shared file.
const found = import.meta.glob<StoryDef>("./stories/*/index.tsx", { eager: true, import: "default" });

export const STORIES: readonly StoryDef[] = Object.entries(found)
  .map(([path, def]) => {
    const folder = path.split("/")[2];
    if (def.id !== folder) console.warn(`KI-tty: story in ${path} has id "${def.id}", expected "${folder}"`);
    return def;
  })
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
