import { test } from "node:test";
import assert from "node:assert/strict";
import { handleExternalLink, isDesktop } from "../public/src/desktop.js";

test("detecta la ventana de escritorio y no la web", () => {
  assert.equal(isDesktop({ protocol: "wails:", hostname: "localhost" }), true);
  assert.equal(isDesktop({ protocol: "http:", hostname: "wails.localhost" }), true);
  assert.equal(isDesktop({ protocol: "https:", hostname: "bingo-bioodev.netlify.app" }), false);
  assert.equal(isDesktop({ protocol: "http:", hostname: "localhost" }), false);
});

test("en escritorio los enlaces externos se abren fuera de la ventana", () => {
  const click = (href) => {
    const event = { prevented: false, preventDefault() { this.prevented = true; } };
    event.target = { closest: () => (href ? { href } : null) };
    const opened = [];
    handleExternalLink(event, (url) => opened.push(url));
    return { prevented: event.prevented, opened };
  };
  assert.deepEqual(click("https://github.com/bioodev"), { prevented: true, opened: ["https://github.com/bioodev"] });
  assert.deepEqual(click("blob:wails://localhost/1"), { prevented: false, opened: [] });
  assert.deepEqual(click(null), { prevented: false, opened: [] });
});
