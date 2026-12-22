import { Array, Schema } from "effect";
import { BOARD_HEIGHT, BOARD_WIDTH } from "../constants";
import type { Position } from "./position";

const Garbage = Schema.Array(Schema.Array(Schema.Boolean));

type Garbage = typeof Garbage.Type;

export const Board = Schema.Struct({
  garbage: Garbage,
});

export type Board = typeof Board.Type;

export const generate = (seed?: Garbage): Board => {
  return {
    garbage: Array.makeBy(BOARD_HEIGHT, (y) =>
      Array.makeBy(BOARD_WIDTH, (x) => seed?.[y]?.[x] ?? false),
    ),
  };
};

export const clear = (board: Board): Board => {
  const linesToBeCleared = board.garbage.reduce(
    (arr, row, y) => (row.every((cell) => !!cell) ? [...arr, y] : arr),
    [] as number[],
  );

  return clearLines(board, linesToBeCleared);
};

export const clearLines = (board: Board, lines: number[]): Board => {
  const remaining = board.garbage.filter((_, y) => !lines.includes(y));
  const empty = generate().garbage.slice(remaining.length);

  return {
    ...board,
    garbage: [...empty, ...remaining],
  };
};

export const transfer = (
  board: Board,
  garbage: Garbage,
  offset: number,
): Board => ({
  ...board,
  garbage: board.garbage.map((row, y) =>
    row.map((filled, x) => filled || (garbage[y - offset]?.[x] ?? false)),
  ),
});

export const isColliding = (
  board: Board,
  cells: ReadonlyArray<Position>,
): boolean => cells.some(({ x, y }) => board.garbage[y]?.[x] ?? true);

export const place = (board: Board, cells: ReadonlyArray<Position>): Board => ({
  ...board,
  garbage: board.garbage.map((row, y) =>
    row.map((filled, x) => filled || cells.some((c) => c.x === x && c.y === y)),
  ),
});
