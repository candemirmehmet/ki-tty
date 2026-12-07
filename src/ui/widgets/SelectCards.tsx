import { SelectableCards } from "../SelectableCards.tsx";
import type { WidgetProps } from "./types.ts";

/** `select-cards`: the tiles of task 0017, for CHOICE, MULTI and the why step. */
export function SelectCards({ options, selected, multiple, why, live, label, lang, dispatch }: WidgetProps) {
  return (
    <div aria-disabled={live ? undefined : true}>
      <SelectableCards
        multiple={multiple}
        label={label}
        options={options}
        selected={selected}
        lang={lang}
        layout={why ? "column" : "row"}
        // The why step: Tab reaches each option, so she needs no arrow key (task 0028, criterion 5).
        everyCardTabStop={why}
        onSelect={(id) => dispatch({ type: "select", id })}
        onDeselect={(id) => dispatch({ type: "deselect", id })}
      />
    </div>
  );
}
