import { Array, Schema } from "effect";
import { Html } from "effect/ui/html";
import { BOARD_HEIGHT, BOARD_WIDTH } from "../constants";

export const MapGrid = Html.component({
  name: "MapGrid",
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.class("contents").children(
      Array.flatten(
        Array.makeBy(BOARD_HEIGHT, (y) =>
          Array.makeBy(BOARD_WIDTH, (x) =>
            h.div.class("bg-gray-800").style({
              gridColumn: `${x + 1}`,
              gridRow: `${y + 1}`,
            }),
          ),
        ),
      ),
    ),
});
