import { test } from "node:test";
import assert from "node:assert/strict";
import { isDesktop } from "../public/src/desktop.js";

test("detecta la ventana de escritorio y no la web", () => {
  assert.equal(isDesktop({ protocol: "wails:", hostname: "localhost" }), true);
  assert.equal(isDesktop({ protocol: "http:", hostname: "wails.localhost" }), true);
  assert.equal(isDesktop({ protocol: "https:", hostname: "bingo-bioodev.netlify.app" }), false);
  assert.equal(isDesktop({ protocol: "http:", hostname: "localhost" }), false);
});
