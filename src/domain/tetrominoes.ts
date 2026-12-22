import { Effect, Match, Random, Schema, Tuple } from "effect";
import type { Position } from "./position";

export const Shape = Schema.Literals(["L", "J", "O", "I", "T", "S", "Z"]);

export type Shape = typeof Shape.Type;

const ProjectionEntry = Schema.Boolean;

type ProjectionEntry = typeof ProjectionEntry.Type;

const ProjectionRow = Schema.Tuple([
  ProjectionEntry,
  ProjectionEntry,
  ProjectionEntry,
  ProjectionEntry,
]);

type ProjectionRow = typeof ProjectionRow.Type;

export const Projection = Schema.Tuple([
  ProjectionRow,
  ProjectionRow,
  ProjectionRow,
  ProjectionRow,
]);

export type Projection = typeof Projection.Type;

export const project = (shape: Shape): Projection =>
  Match.value(shape).pipe(
    Match.withReturnType<Projection>(),
    Match.when("L", () =>
      Tuple.make(
        Tuple.make(false, false, true, false),
        Tuple.make(true, true, true, false),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.when("J", () =>
      Tuple.make(
        Tuple.make(true, false, false, false),
        Tuple.make(true, true, true, false),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.when("O", () =>
      Tuple.make(
        Tuple.make(false, true, true, false),
        Tuple.make(false, true, true, false),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.when("I", () =>
      Tuple.make(
        Tuple.make(false, false, false, false),
        Tuple.make(true, true, true, true),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.when("T", () =>
      Tuple.make(
        Tuple.make(false, true, false, false),
        Tuple.make(true, true, true, false),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.when("S", () =>
      Tuple.make(
        Tuple.make(false, true, true, false),
        Tuple.make(true, true, false, false),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.when("Z", () =>
      Tuple.make(
        Tuple.make(true, true, false, false),
        Tuple.make(false, true, true, false),
        Tuple.make(false, false, false, false),
        Tuple.make(false, false, false, false),
      ),
    ),
    Match.exhaustive,
  );

export const turn = (shape: Shape, { x, y }: Position): Position =>
  Match.value(shape).pipe(
    Match.withReturnType<Position>(),
    Match.when("O", () => ({ x, y })),
    Match.when("I", () => ({ x: 3 - y, y: x })),
    Match.orElse(() => ({ x: 2 - y, y: x })),
  );

export const reload: Effect.Effect<ReadonlyArray<Shape>> = Random.shuffle(
  Shape.literals,
);
