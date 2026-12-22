import { Array, Schema } from "effect";
import { Html } from "effect/ui/html";
import * as Block from "#domain/block";

export const MapGhost = Html.component({
  name: "MapGhost",
  props: Schema.Struct({ ghost: Block.Block }),
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.class("contents").children(
      Array.map(Block.cells(h.props.ghost), ({ x, y }) =>
        h.div.class("bg-blue-500/30").style({
          gridColumn: `${x + 1}`,
          gridRow: `${y + 1}`,
        }),
      ),
    ),
});
