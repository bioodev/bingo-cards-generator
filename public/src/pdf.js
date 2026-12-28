import { PDFDocument, StandardFonts, rgb } from "../vendor/pdf-lib.esm.min.js";
import { findCenter, normalizeCardCount, normalizeGridSize } from "./constants.js";

const DEFAULT_CONFIG = {
  borderColor: [1, 53, 173],
  bingoBgColor: [1, 53, 173],
  bingoColor: [255, 255, 255],
  pageSize: "A4",
  letterFontSize: 56,
  numberFontSize: 56,
  marginTop: 10,
  marginBottom: 10,
  marginLeft: 10,
  marginRight: 10,
};

const TOTAL_BALLS = 75;
const TITLE = "BINGO";
// Tamaño de casilla para el que están pensadas las letras (grilla de 5x5 en A4)
const REFERENCE_CELL = 115;

/** Reparte las 75 bolas en columnas contiguas y lo más parejas posible. */
export const columnRanges = (size) => {
  const base = Math.floor(TOTAL_BALLS / size);
  const extra = TOTAL_BALLS % size;
  let start = 1;
  return Array.from({ length: size }, (_, i) => {
    const end = start + base + (i < extra ? 1 : 0) - 1;
    const range = [start, end];
    start = end + 1;
    return range;
  });
};

/** @returns {number[][]} un arreglo de números por columna */
export const generateBingoCard = (size = 5) =>
  columnRanges(size).map(([start, end]) => {
    const numbers = new Set();
    while (numbers.size < size) {
      numbers.add(Math.floor(Math.random() * (end - start + 1)) + start);
    }
    return Array.from(numbers);
  });

const CELL_PADDING = 8;

/**
 * Posición y tamaño para centrar un texto en una casilla o banda.
 * Reduce la letra si el texto no cabe a lo ancho.
 */
export const placeText = (font, text, fontSize, width, height = width) => {
  const maxWidth = width - CELL_PADDING * 2;
  const size = Math.min(fontSize, (fontSize * maxWidth) / font.widthOfTextAtSize(text, fontSize));
  return {
    x: (width - font.widthOfTextAtSize(text, size)) / 2,
    y: (height - font.heightAtSize(size, { descender: false })) / 2,
    size,
  };
};

/** Crédito exigido por la licencia cuando el cartón lleva un dibujo de OpenMoji. */
export const creditFor = (center, size) =>
  center.openmoji && size % 2 === 1 ? "Dibujo: OpenMoji (openmoji.org), CC BY-SA 4.0" : null;

const embedLogo = async (pdfDoc, imageUrl) => {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    return await pdfDoc.embedPng(bytes);
  } catch {
    return null;
  }
};

/**
 * Genera el PDF de cartones de bingo enteramente en el navegador.
 * @param {{ numberOfCards?: number, gridSize?: number, center?: string, config?: object }} options
 * @returns {Promise<Uint8Array>} bytes del PDF
 */
export const generateBingoPdf = async ({ numberOfCards = 10, gridSize, center: centerId, config } = {}) => {
  const options = { ...DEFAULT_CONFIG, ...config };
  const total = normalizeCardCount(numberOfCards);
  const size = normalizeGridSize(gridSize);
  // Solo las grillas impares tienen casilla central
  const center = size % 2 === 1 ? (size - 1) / 2 : -1;
  const drawing = findCenter(centerId);
  const credit = creditFor(drawing, size);

  const pdfDoc = await PDFDocument.create();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const imageUrl = options.imageUrl ?? drawing.image;
  const logo = await embedLogo(pdfDoc, imageUrl);

  const isA4 = options.pageSize === "A4";
  const pageWidth = isA4 ? 595.28 : 612;
  const pageHeight = isA4 ? 841.89 : 792;
  const availableWidth = pageWidth - options.marginLeft - options.marginRight;
  const availableHeight = pageHeight - options.marginTop - options.marginBottom;
  const cellSize = Math.min(availableWidth / size, availableHeight / (size + 1));
  const scale = cellSize / REFERENCE_CELL;

  const borderRGB = rgb(...options.borderColor.map((c) => c / 255));
  const bingoBgRGB = rgb(...options.bingoBgColor.map((c) => c / 255));
  const bingoRGB = rgb(...options.bingoColor.map((c) => c / 255));

  const drawCentered = (page, text, fontSize, cellX, cellY, color, width = cellSize) => {
    const { x, y, size } = placeText(boldFont, text, fontSize, width, cellSize);
    page.drawText(text, { x: cellX + x, y: cellY + y, size, font: boldFont, color });
  };

  const startX = (pageWidth - cellSize * size) / 2;
  const startY = pageHeight - options.marginTop - cellSize;

  for (let cardIndex = 0; cardIndex < total; cardIndex++) {
    const card = generateBingoCard(size);
    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    // Cabecera: una letra por columna en 5x5; en otros tamaños, una sola banda
    const headers = size === TITLE.length ? [...TITLE] : [TITLE];
    const headerWidth = (cellSize * size) / headers.length;
    headers.forEach((text, i) => {
      const x = startX + i * headerWidth;
      page.drawRectangle({
        x,
        y: startY,
        width: headerWidth,
        height: cellSize,
        color: bingoBgRGB,
        borderColor: borderRGB,
        borderWidth: 2,
      });
      drawCentered(page, text, options.letterFontSize * scale, x, startY, bingoRGB, headerWidth);
    });

    // Grilla de números
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const x = startX + i * cellSize;
        const y = startY - (j + 1) * cellSize;
        const isCenter = i === center && j === center;

        page.drawRectangle({
          x,
          y,
          width: cellSize,
          height: cellSize,
          borderColor: borderRGB,
          borderWidth: 2,
        });

        if (isCenter && logo) {
          page.drawImage(logo, {
            x: x + 5,
            y: y + 5,
            width: cellSize - 10,
            height: cellSize - 10,
          });
        } else {
          const text = isCenter ? "FREE" : String(card[i][j]);
          drawCentered(page, text, options.numberFontSize * scale, x, y, borderRGB);
        }
      }
    }

    // Sin imagen cargada se dibuja FREE y no hay nada que acreditar
    if (credit && logo) {
      const width = boldFont.widthOfTextAtSize(credit, 8);
      page.drawText(credit, { x: (pageWidth - width) / 2, y: 20, size: 8, font: boldFont, color: rgb(0.4, 0.45, 0.55) });
    }
  }

  return pdfDoc.save();
};
