import { Effect, Layer } from "effect";
import { BrowserHost } from "effect/ui/html";
import { Game } from "./components/Game.ts";
import * as Match from "#domain/match";

const Main = Effect.gen(function* () {
  const match = yield* Match.start;

  return BrowserHost.mount(Game, { match }, document.getElementById("root")!);
}).pipe(Layer.unwrap);

Layer.launch(Main).pipe(Effect.runFork);
