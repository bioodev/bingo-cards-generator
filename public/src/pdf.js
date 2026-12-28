import { PDFDocument, StandardFonts, rgb } from "../vendor/pdf-lib.esm.min.js";
import { normalizeCardCount } from "./constants.js";

const DEFAULT_CONFIG = {
  imageUrl: "logo.png",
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

const RANGES = {
  B: [1, 15],
  I: [16, 30],
  N: [31, 45],
  G: [46, 60],
  O: [61, 75],
};

const LETTERS = ["B", "I", "N", "G", "O"];

export const generateBingoCard = () => {
  const card = {};

  for (const letter of LETTERS) {
    const [start, end] = RANGES[letter];
    const numbers = new Set();
    while (numbers.size < 5) {
      numbers.add(Math.floor(Math.random() * (end - start + 1)) + start);
    }
    card[letter] = Array.from(numbers);
  }

  return card;
};

const CELL_PADDING = 8;

/**
 * Posición y tamaño para centrar un texto en una casilla cuadrada.
 * Reduce la letra si el texto no cabe.
 */
export const placeText = (font, text, fontSize, cellSize) => {
  const maxWidth = cellSize - CELL_PADDING * 2;
  const size = Math.min(fontSize, (fontSize * maxWidth) / font.widthOfTextAtSize(text, fontSize));
  return {
    x: (cellSize - font.widthOfTextAtSize(text, size)) / 2,
    y: (cellSize - font.heightAtSize(size, { descender: false })) / 2,
    size,
  };
};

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
 * @param {{ numberOfCards?: number, config?: object }} options
 * @returns {Promise<Uint8Array>} bytes del PDF
 */
export const generateBingoPdf = async ({ numberOfCards = 10, config } = {}) => {
  const options = { ...DEFAULT_CONFIG, ...config };
  const total = normalizeCardCount(numberOfCards);

  const pdfDoc = await PDFDocument.create();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const logo = await embedLogo(pdfDoc, options.imageUrl);

  const isA4 = options.pageSize === "A4";
  const pageWidth = isA4 ? 595.28 : 612;
  const pageHeight = isA4 ? 841.89 : 792;
  const availableWidth = pageWidth - options.marginLeft - options.marginRight;
  const availableHeight = pageHeight - options.marginTop - options.marginBottom;
  const cellSize = Math.min(availableWidth / 5, availableHeight / 6);

  const borderRGB = rgb(...options.borderColor.map((c) => c / 255));
  const bingoBgRGB = rgb(...options.bingoBgColor.map((c) => c / 255));
  const bingoRGB = rgb(...options.bingoColor.map((c) => c / 255));

  const drawCentered = (page, text, fontSize, cellX, cellY, color) => {
    const { x, y, size } = placeText(boldFont, text, fontSize, cellSize);
    page.drawText(text, { x: cellX + x, y: cellY + y, size, font: boldFont, color });
  };

  const startX = (pageWidth - cellSize * 5) / 2;
  const startY = pageHeight - options.marginTop - cellSize;

  for (let cardIndex = 0; cardIndex < total; cardIndex++) {
    const card = generateBingoCard();
    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    // Cabecera B I N G O
    for (let i = 0; i < 5; i++) {
      const x = startX + i * cellSize;
      page.drawRectangle({
        x,
        y: startY,
        width: cellSize,
        height: cellSize,
        color: bingoBgRGB,
        borderColor: borderRGB,
        borderWidth: 2,
      });
      drawCentered(page, LETTERS[i], options.letterFontSize, x, startY, bingoRGB);
    }

    // Grilla de números
    for (let i = 0; i < LETTERS.length; i++) {
      for (let j = 0; j < 5; j++) {
        const x = startX + i * cellSize;
        const y = startY - (j + 1) * cellSize;

        page.drawRectangle({
          x,
          y,
          width: cellSize,
          height: cellSize,
          borderColor: borderRGB,
          borderWidth: 2,
        });

        if (i === 2 && j === 2 && logo) {
          page.drawImage(logo, {
            x: x + 5,
            y: y + 5,
            width: cellSize - 10,
            height: cellSize - 10,
          });
        } else {
          const isCenter = i === 2 && j === 2;
          const text = isCenter ? "FREE" : String(card[LETTERS[i]][j]);
          drawCentered(page, text, options.numberFontSize, x, y, borderRGB);
        }
      }
    }
  }

  return pdfDoc.save();
};
