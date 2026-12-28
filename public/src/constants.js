export const MIN_CARDS = 1;
export const MAX_CARDS = 100;

export const normalizeCardCount = (value) => {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return MIN_CARDS;
  return Math.min(MAX_CARDS, Math.max(MIN_CARDS, n));
};

export const MIN_GRID = 3;
export const MAX_GRID = 8; // con 9 columnas no alcanzan las 75 bolas
export const DEFAULT_GRID = 5;

export const normalizeGridSize = (value) => {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return DEFAULT_GRID;
  return Math.min(MAX_GRID, Math.max(MIN_GRID, n));
};

// Dibujo de la casilla central. "openmoji" obliga a dar crédito (CC BY-SA 4.0).
export const CENTERS = [
  { id: "estrella", label: "Estrella", image: "logo.png" },
  { id: "trebol", label: "Trébol", image: "openmoji/1F340.png", openmoji: true },
  { id: "corazon", label: "Corazón", image: "openmoji/2764.png", openmoji: true },
  { id: "arbol", label: "Árbol de Navidad", image: "openmoji/1F384.png", openmoji: true },
  { id: "regalo", label: "Regalo", image: "openmoji/1F381.png", openmoji: true },
  { id: "globo", label: "Globo", image: "openmoji/1F388.png", openmoji: true },
  { id: "torta", label: "Torta", image: "openmoji/1F382.png", openmoji: true },
  { id: "fiesta", label: "Fiesta", image: "openmoji/1F389.png", openmoji: true },
  { id: "calabaza", label: "Calabaza", image: "openmoji/1F383.png", openmoji: true },
  { id: "nieve", label: "Muñeco de nieve", image: "openmoji/26C4.png", openmoji: true },
  { id: "conejo", label: "Conejo", image: "openmoji/1F430.png", openmoji: true },
  { id: "flor", label: "Flor", image: "openmoji/1F338.png", openmoji: true },
  { id: "sol", label: "Sol", image: "openmoji/1F31E.png", openmoji: true },
  { id: "balon", label: "Balón", image: "openmoji/26BD.png", openmoji: true },
  { id: "corona", label: "Corona", image: "openmoji/1F451.png", openmoji: true },
  { id: "perro", label: "Perro", image: "openmoji/1F436.png", openmoji: true },
  { id: "chile", label: "Bandera de Chile", image: "openmoji/1F1E8-1F1F1.png", openmoji: true },
];

export const findCenter = (id) => CENTERS.find((c) => c.id === id) ?? CENTERS[0];

/** Nombre con fecha y hora locales, para que una tanda no pise a otra. */
export const pdfFileName = (date = new Date()) => {
  const two = (n) => String(n).padStart(2, "0");
  const day = [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(two).join("");
  return `cartones-bingo-${day}-${time}.pdf`;
};
