import { test } from "node:test";
import assert from "node:assert/strict";
import { pdfFileName } from "../public/src/constants.js";

test("el nombre del PDF lleva fecha y hora locales", () => {
  assert.equal(pdfFileName(new Date(2026, 0, 5, 7, 8, 9)), "cartones-bingo-2026-01-05-070809.pdf");
});
