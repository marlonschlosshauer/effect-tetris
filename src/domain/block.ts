import { Schema, Array } from "effect";
import { Shape, project, turn } from "./tetrominoes";
import * as Position from "./position";
import type { Direction } from "./direction";

export const Rotation = Schema.Literals([0, 1, 2, 3]);

export type Rotation = typeof Rotation.Type;

export const Block = Schema.Struct({
  shape: Shape,
  rotation: Rotation,
  position: Position.Position,
});

export type Block = typeof Block.Type;

const turnTimes = (
  shape: Shape,
  cell: Position.Position,
  times: number,
): Position.Position =>
  times === 0 ? cell : turnTimes(shape, turn(shape, cell), times - 1);

export const cells = ({
  shape,
  rotation,
  position,
}: Block): ReadonlyArray<Position.Position> =>
  Array.flatMap(project(shape), (row, y) =>
    Array.flatMap(row, (filled, x) => {
      if (!filled) {
        return [];
      }
      const cell = turnTimes(shape, { x, y }, rotation);
      return [{ x: position.x + cell.x, y: position.y + cell.y }];
    }),
  );

export const move = (block: Block, direction: Direction): Block => ({
  ...block,
  position: Position.move(block.position, direction),
});

export const rotate = (block: Block): Block => ({
  ...block,
  rotation: ((block.rotation + 1) % 4) as Rotation,
});

export const spawn = (shape: Shape): Block => ({
  shape,
  rotation: 0,
  position: { x: 3, y: 0 },
});
