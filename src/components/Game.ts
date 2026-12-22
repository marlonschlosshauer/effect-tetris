import * as Match from "#domain/match";
import { Effect, Schema, Stream } from "effect";
import { Html, HtmlSubscription } from "effect/ui/html";
import { Command, Subscription, UiSchema } from "effect/ui";
import { Direction } from "#domain/direction";
import * as Tetrominoes from "#domain/tetrominoes";
import { Map } from "./Map";
import { TouchControls } from "./TouchControls";

export const GameMessage = UiSchema.TaggedEnum({
  Moved: { direction: Direction },
  Rotated: {},
  Dropped: {},
  Refilled: { shapes: Schema.Array(Tetrominoes.Shape) },
  Reset: { match: Match.Match },
  Ticked: {},
});

const Refill = Command.make("Refill", {}, () =>
  Tetrominoes.reload.pipe(
    Effect.map((shapes) => GameMessage.Refilled({ shapes })),
  ),
);

const Restart = Command.make("Restart", {}, () =>
  Match.start.pipe(Effect.map((match) => GameMessage.Reset({ match }))),
);

const followUp = (match: Match.Match) => {
  if (Match.isOver(match)) {
    return [Restart.make()];
  }

  return Match.needsShapes(match) ? [Refill.make()] : [];
};

export const Game = Html.component({
  name: "Game",
  props: Schema.Struct({ match: Match.Match }),
  model: Match.Match,
  message: GameMessage,
}).make({
  init: ($) => $.props.match,
  update: {
    Moved: ($, { direction }) => Match.move($.model, direction),
    Rotated: ($) => Match.rotate($.model),
    Dropped: ($) => {
      const match = Match.hardDrop($.model);

      return $.set(match).run(...followUp(match));
    },
    Refilled: ($, { shapes }) => Match.refill($.model, shapes),
    Reset: (_, { match }) => match,
    Ticked: ($) => {
      const match = Match.tick($.model);

      return $.set(match).run(...followUp(match));
    },
  },
  subscriptions: ({ model }) => {
    if (Match.isOver(model)) {
      return [];
    }

    return [
      HtmlSubscription.shortcuts([
        {
          key: "ArrowLeft",
          message: GameMessage.Moved({ direction: "Left" }),
          repeat: true,
        },
        {
          key: "a",
          message: GameMessage.Moved({ direction: "Left" }),
          repeat: true,
        },
        {
          key: "ArrowRight",
          message: GameMessage.Moved({ direction: "Right" }),
          repeat: true,
        },
        {
          key: "d",
          message: GameMessage.Moved({ direction: "Right" }),
          repeat: true,
        },
        {
          key: "ArrowDown",
          message: GameMessage.Moved({ direction: "Down" }),
          repeat: true,
        },
        {
          key: "s",
          message: GameMessage.Moved({ direction: "Down" }),
          repeat: true,
        },
        { key: "ArrowUp", message: GameMessage.Rotated(), repeat: true },
        { key: "w", message: GameMessage.Rotated(), repeat: true },
        { key: " ", message: GameMessage.Dropped(), repeat: true },
      ]),
      Subscription.make(
        "gravity",
        Stream.tick("1 second").pipe(Stream.as(GameMessage.Ticked())),
      ),
    ];
  },
  view: (h, match) =>
    h.main
      .class("min-h-screen bg-black text-white p-8")
      .children(
        h.h1.children(
          `Current: ${match.block.shape} - (${match.block.position.x},${match.block.position.y}) / ${match.block.rotation}`,
        ),
        Map(h, { props: { ...match, ghost: Match.ghost(match) } }),
        !Match.isOver(match) &&
          TouchControls(h, {
            onEmit: {
              Stepped: ({ direction }) => GameMessage.Moved({ direction }),
              Tapped: () => GameMessage.Rotated(),
              SwipedDown: () => GameMessage.Dropped(),
            },
          }),
      ),
});
