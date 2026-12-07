// The widget registry: a step's `widget` name from the content picks its component here. To add a
// widget, write a component that takes WidgetProps and add one row.
import { SelectCards } from "./SelectCards.tsx";
import { SwapCards } from "./SwapCards.tsx";
import type { Widget } from "./types.ts";

export type { Widget, WidgetOption, WidgetProps } from "./types.ts";

export const DEFAULT_WIDGET = "select-cards";

export const widgets: Readonly<Record<string, Widget>> = {
  [DEFAULT_WIDGET]: SelectCards,
  "swap-cards": SwapCards,
};

/** The widget called `name`; a name with no row yet falls back to the plain tiles, so the step stays playable. */
export function widgetFor(name: string | undefined): Widget {
  return (name !== undefined && Object.hasOwn(widgets, name) ? widgets[name] : undefined) ?? SelectCards;
}
