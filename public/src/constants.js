export const MIN_CARDS = 1;
export const MAX_CARDS = 100;

export const normalizeCardCount = (value) => {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return MIN_CARDS;
  return Math.min(MAX_CARDS, Math.max(MIN_CARDS, n));
};
