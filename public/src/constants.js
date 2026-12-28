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
