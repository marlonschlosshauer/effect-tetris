import { Array, Schema } from "effect";
import { Html } from "effect/ui/html";
import * as Board from "#domain/board";

export const MapGarbage = Html.component({
  name: "MapGarbage",
  props: Schema.Struct({ board: Board.Board }),
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.class("contents").children(
      Array.flatMap(h.props.board.garbage, (row, y) =>
        Array.map(
          row,
          (filled, x) =>
            filled &&
            h.div.class("bg-green-500").style({
              gridColumn: `${x + 1}`,
              gridRow: `${y + 1}`,
            }),
        ),
      ),
    ),
});
