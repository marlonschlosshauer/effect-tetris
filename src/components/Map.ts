import { Schema } from "effect";
import { Html } from "effect/ui/html";
import * as Block from "#domain/block";
import * as Board from "#domain/board";
import { BOARD_HEIGHT, BOARD_WIDTH } from "../constants";
import { MapCurrent } from "./MapCurrent";
import { MapGarbage } from "./MapGarbage";
import { MapGhost } from "./MapGhost";
import { MapGrid } from "./MapGrid";

export const Map = Html.component({
  name: "Map",
  props: Schema.Struct({
    board: Board.Board,
    block: Block.Block,
    ghost: Block.Block,
  }),
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div
      .style({
        display: "grid",
        gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1.5rem)`,
        gridTemplateRows: `repeat(${BOARD_HEIGHT}, 1.5rem)`,
      })
      .class("w-fit gap-px border")
      .children(
        MapGrid(h, {}),
        MapGarbage(h, { props: { board: h.props.board } }),
        MapGhost(h, { props: { ghost: h.props.ghost } }),
        MapCurrent(h, { props: { block: h.props.block } }),
      ),
});
