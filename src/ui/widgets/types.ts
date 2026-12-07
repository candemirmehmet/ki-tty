// What the task screen hands every widget (task 0028). A widget is controlled: it shows the runner's
// state as given and asks for a change through `dispatch`, so undo and "look again" work for all.
import type { ReactNode } from "react";
import type { PlaceholderValues } from "../../engine/line/index.ts";
import type { WorkAction } from "../../engine/runner/index.ts";
import type { Lang } from "../../schemas/story.ts";
import type { UiTexts } from "../data/load.ts";

export interface WidgetOption {
  readonly id: string;
  /** The option's text in `lang`, placeholders filled. */
  readonly text: string;
}

export interface WidgetProps {
  /** The step's options in the runner's order (a why step's are already shuffled). */
  readonly options: readonly WidgetOption[];
  /** The option ids chosen now. */
  readonly selected: readonly string[];
  /** True for MULTI (any number of picks); false for CHOICE and the why step (one pick). */
  readonly multiple: boolean;
  readonly why: boolean;
  /** The step's `props` from the content, as written; the widget reads what it knows. */
  readonly props: Readonly<Record<string, unknown>> | undefined;
  /** Her `{ type: "widget" }` actions of this step so far, oldest first; undo takes the last away. */
  readonly widgetActions: readonly unknown[];
  /** False while KI-tty reacts: show her work, take no input. The runner ignores input then too. */
  readonly live: boolean;
  /** The accessible name of the widget's group, from the content. */
  readonly label: string;
  readonly lang: Lang;
  readonly ui: UiTexts;
  /** A practice item's drawn values. */
  readonly values: PlaceholderValues | undefined;
  /** select, deselect or `{ type: "widget", action }` with any plain data the widget wants kept. */
  readonly dispatch: (action: WorkAction) => void;
}

export type Widget = (props: WidgetProps) => ReactNode;
