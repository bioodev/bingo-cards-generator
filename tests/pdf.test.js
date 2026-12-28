import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, StandardFonts } from "../public/vendor/pdf-lib.esm.min.js";
import { generateBingoCard, generateBingoPdf, placeText } from "../public/src/pdf.js";
import { normalizeCardCount } from "../public/src/constants.js";

const CELL = 115;
const boldFont = async () =>
  (await PDFDocument.create()).embedFont(StandardFonts.HelveticaBold);

test("el texto queda centrado en la casilla", async () => {
  const font = await boldFont();
  for (const text of ["1", "7", "48", "B", "I"]) {
    const { x, y, size } = placeText(font, text, 56, CELL);
    assert.ok(Math.abs(x + font.widthOfTextAtSize(text, size) / 2 - CELL / 2) < 0.01);
    assert.ok(Math.abs(y + font.heightAtSize(size, { descender: false }) / 2 - CELL / 2) < 0.01);
  }
});

test("FREE no se sale de la casilla", async () => {
  const font = await boldFont();
  const { x, size } = placeText(font, "FREE", 56, CELL);
  assert.ok(x >= 8 - 0.01);
  assert.ok(font.widthOfTextAtSize("FREE", size) <= CELL - 16 + 0.01);
});

test("cada columna tiene 5 números únicos dentro de su rango", () => {
  for (let n = 0; n < 200; n++) {
    Object.values(generateBingoCard()).forEach((numbers, i) => {
      assert.equal(new Set(numbers).size, 5);
      assert.ok(numbers.every((v) => v >= i * 15 + 1 && v <= i * 15 + 15));
    });
  }
});

test("genera una página por cartón, aunque falle el logo", async () => {
  const bytes = await generateBingoPdf({ numberOfCards: 3, config: { imageUrl: "data:,x" } });
  assert.equal((await PDFDocument.load(bytes)).getPageCount(), 3);
});

test("la cantidad se ajusta a 1–100", () => {
  assert.deepEqual([0, 2.9, 500, "x"].map(normalizeCardCount), [1, 2, 100, 1]);
});
