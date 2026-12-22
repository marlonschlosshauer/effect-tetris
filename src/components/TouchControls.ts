import { Array, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

const STEP_DISTANCE = 25;
const SWIPE_DISTANCE = 50;
const TAP_DISTANCE = 12;

const Point = { x: Schema.Finite, y: Schema.Finite };

const TouchMessage = UiSchema.TaggedEnum({
  Pressed: Point,
  Dragged: Point,
  Released: Point,
  Cancelled: {},
});

export const TouchEvents = UiSchema.TaggedEnum({
  Stepped: { direction: Schema.Literals(["Left", "Right"]) },
  Tapped: {},
  SwipedDown: {},
});

export const TouchControls = Html.component({
  name: "TouchControls",
  model: Schema.NullOr(Schema.Struct({ ...Point, moved: Schema.Boolean })),
  message: TouchMessage,
  events: TouchEvents,
}).make({
  init: () => null,
  update: {
    Pressed: (_, { x, y }) => ({ x, y, moved: false }),
    Dragged: ($, { x }) => {
      const drag = $.model;
      const steps = drag ? Math.trunc((x - drag.x) / STEP_DISTANCE) : 0;

      if (!drag || steps === 0) {
        return drag;
      }

      const direction = steps > 0 ? "Right" : "Left";

      return $.set({
        ...drag,
        x: drag.x + steps * STEP_DISTANCE,
        moved: true,
      }).emit(
        ...Array.makeBy(Math.abs(steps), () =>
          TouchEvents.Stepped({ direction }),
        ),
      );
    },
    Released: ($, { y }) => {
      const drag = $.model;

      if (!drag || drag.moved) {
        return null;
      }

      const distance = y - drag.y;

      if (distance >= SWIPE_DISTANCE) {
        return $.set(null).emit(TouchEvents.SwipedDown());
      }

      return Math.abs(distance) <= TAP_DISTANCE
        ? $.set(null).emit(TouchEvents.Tapped())
        : null;
    },
    Cancelled: () => null,
  },
  view: (h, drag) =>
    h.div
      .class("fixed inset-0 touch-none select-none")
      .on("pointerdown", ({ x, y }) => TouchMessage.Pressed({ x, y }))
      .on("pointermove", ({ x, y }) =>
        drag ? TouchMessage.Dragged({ x, y }) : undefined,
      )
      .on("pointerup", ({ x, y }) => TouchMessage.Released({ x, y }))
      .on("pointercancel", TouchMessage.Cancelled()),
});
