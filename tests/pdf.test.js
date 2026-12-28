import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PDFDocument, StandardFonts } from "../public/vendor/pdf-lib.esm.min.js";
import { columnRanges, creditFor, generateBingoCard, generateBingoPdf, placeText } from "../public/src/pdf.js";
import { CENTERS, findCenter, normalizeCardCount, normalizeGridSize } from "../public/src/constants.js";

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

test("el título usa todo el ancho de la banda sin achicarse", async () => {
  const font = await boldFont();
  const { x, size } = placeText(font, "BINGO", 80, CELL * 3, CELL);
  assert.equal(size, 80);
  assert.ok(Math.abs(x + font.widthOfTextAtSize("BINGO", size) / 2 - (CELL * 3) / 2) < 0.01);
});

test("las 75 bolas se reparten entre las columnas sin huecos", () => {
  assert.deepEqual(columnRanges(5), [[1, 15], [16, 30], [31, 45], [46, 60], [61, 75]]);
  for (let size = 3; size <= 8; size++) {
    const ranges = columnRanges(size);
    assert.equal(ranges.length, size);
    assert.equal(ranges[0][0], 1);
    assert.equal(ranges.at(-1)[1], 75);
    ranges.slice(1).forEach(([start], i) => assert.equal(start, ranges[i][1] + 1));
    ranges.forEach(([start, end]) => assert.ok(end - start + 1 >= size));
  }
});

test("cada columna tiene números únicos dentro de su rango", () => {
  for (let size = 3; size <= 8; size++) {
    const ranges = columnRanges(size);
    for (let n = 0; n < 100; n++) {
      const card = generateBingoCard(size);
      assert.equal(card.length, size);
      card.forEach((numbers, i) => {
        assert.equal(new Set(numbers).size, size);
        assert.ok(numbers.every((v) => v >= ranges[i][0] && v <= ranges[i][1]));
      });
    }
  }
});

test("el tamaño de grilla se ajusta a 3–8 y por defecto es 5", () => {
  assert.deepEqual([2, 4.7, 20, "x", undefined].map(normalizeGridSize), [3, 4, 8, 5, 5]);
});

test("genera el PDF en todos los tamaños", async () => {
  for (let gridSize = 3; gridSize <= 8; gridSize++) {
    const bytes = await generateBingoPdf({ numberOfCards: 2, gridSize, config: { imageUrl: "data:,x" } });
    assert.equal((await PDFDocument.load(bytes)).getPageCount(), 2);
  }
});

test("genera una página por cartón, aunque falle el logo", async () => {
  const bytes = await generateBingoPdf({ numberOfCards: 3, config: { imageUrl: "data:,x" } });
  assert.equal((await PDFDocument.load(bytes)).getPageCount(), 3);
});

test("la cantidad se ajusta a 1–100", () => {
  assert.deepEqual([0, 2.9, 500, "x"].map(normalizeCardCount), [1, 2, 100, 1]);
});

test("cada dibujo del centro existe y por defecto es la estrella", () => {
  CENTERS.forEach((c) =>
    assert.ok(existsSync(new URL(`../public/${c.image}`, import.meta.url)), c.image)
  );
  assert.equal(findCenter().id, "estrella");
  assert.equal(findCenter("no-existe").id, "estrella");
});

test("el crédito a OpenMoji va solo si el dibujo aparece", () => {
  assert.match(creditFor(findCenter("trebol"), 5), /OpenMoji.*CC BY-SA 4\.0/);
  assert.equal(creditFor(findCenter("trebol"), 4), null);
  assert.equal(creditFor(findCenter("estrella"), 5), null);
});
