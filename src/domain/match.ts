import { Effect, Schema } from "effect";
import * as Board from "./board";
import * as Block from "./block";
import * as Tetrominoes from "./tetrominoes";
import type { Direction } from "./direction";

export const Match = Schema.Struct({
  board: Board.Board,
  block: Block.Block,
  next: Schema.Array(Tetrominoes.Shape),
});

export type Match = typeof Match.Type;

export const move = (match: Match, direction: Direction): Match => {
  const block = Block.move(match.block, direction);

  return Board.isColliding(match.board, Block.cells(block))
    ? match
    : { ...match, block };
};

export const rotate = (match: Match): Match => {
  const block = Block.rotate(match.block);

  return Board.isColliding(match.board, Block.cells(block))
    ? match
    : { ...match, block };
};

const drop = (match: Match): Match => {
  const next = move(match, "Down");
  return next === match ? match : drop(next);
};

const lock = (match: Match): Match => {
  const [shape, ...next] = match.next;

  if (!shape) {
    return match;
  }

  return {
    board: Board.place(match.board, Block.cells(match.block)),
    block: Block.spawn(shape),
    next,
  };
};

const cleanup = (match: Match): Match => ({
  ...match,
  board: Board.clear(match.board),
});

export const tick = (match: Match): Match => {
  const next = move(match, "Down");
  return next === match ? cleanup(lock(match)) : next;
};

export const hardDrop = (match: Match): Match => cleanup(lock(drop(match)));

export const ghost = (match: Match): Block.Block => drop(match).block;

export const isOver = (match: Match): boolean =>
  Board.isColliding(match.board, Block.cells(match.block));

export const needsShapes = (match: Match): boolean =>
  match.next.length < Tetrominoes.Shape.literals.length;

export const refill = (
  match: Match,
  shapes: ReadonlyArray<Tetrominoes.Shape>,
): Match => ({
  ...match,
  next: [...match.next, ...shapes],
});

export const start: Effect.Effect<Match> = Effect.gen(function* () {
  const [block, ...next] = yield* Tetrominoes.reload;

  return {
    board: Board.generate(),
    block: Block.spawn(block),
    next,
  };
});
