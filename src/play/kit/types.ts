import type { ComponentType, ReactNode } from "react";
import type { Lang, Mood } from "../../schemas/story.ts";

export type { Lang, Mood };

/** A line in both languages. Only the chosen one is shown and spoken. */
export interface Bi {
  readonly de: string;
  readonly tr: string;
  /** A line made of recorded pieces (`joined` in pieces.ts), said back to back as one line. */
  readonly parts?: { readonly de: readonly string[]; readonly tr: readonly string[] };
}

export interface StoryProps {
  /** Back to the story tiles. The bar has a home button too, so a story never has to offer one. */
  readonly goHome: () => void;
}

/** The doors of the home screen (categories.tsx). */
export type CategoryId = "plus" | "minus" | "mal" | "teilen" | "zahlen" | "geheimzahlen" | "muster" | "formen" | "zeit-geld" | "knobeln" | "gross-klein" | "messen";

/** What `src/play/stories/<id>/index.tsx` default-exports. */
export interface StoryDef {
  /** The folder name. */
  readonly id: string;
  /** The door it lives behind on the home screen. */
  readonly category: CategoryId;
  /** Place among the tiles behind its door, smallest first. */
  readonly order: number;
  readonly title: Bi;
  /** The tile's picture, about 120 px wide. */
  readonly icon: ReactNode;
  readonly Component: ComponentType<StoryProps>;
}

export function defineStory(def: StoryDef): StoryDef {
  return def;
}
