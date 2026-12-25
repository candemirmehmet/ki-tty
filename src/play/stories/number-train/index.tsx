import { defineStory } from "../../kit/index.ts";
import { TrainIcon } from "./art.tsx";
import { NumberTrainStory } from "./Story.tsx";
import { T } from "./text.ts";

export default defineStory({ id: "number-train", category: "muster", order: 64, title: T.title, icon: <TrainIcon size={90} />, Component: NumberTrainStory });
