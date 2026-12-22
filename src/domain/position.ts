import { Match, Schema } from "effect";
import type * as Direction from "./direction.ts";

export const Position = Schema.Struct({
  x: Schema.Finite,
  y: Schema.Finite,
});

export const equivalence = Schema.toEquivalence(Position);

export type Position = typeof Position.Type;

export const move = (pos: Position, direction: Direction.Direction): Position =>
  Match.value(direction).pipe(
    Match.when("Up", () => ({ x: pos.x, y: pos.y - 1 })),
    Match.when("Down", () => ({ x: pos.x, y: pos.y + 1 })),
    Match.when("Left", () => ({ x: pos.x - 1, y: pos.y })),
    Match.when("Right", () => ({ x: pos.x + 1, y: pos.y })),
    Match.exhaustive,
  );
