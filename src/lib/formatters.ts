const PRICE_DIGITS = 2;
const POINTS_DIGITS = 2;
const MONEY_DIGITS = 2;
const RR_DIGITS = 2;

export function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatPrice(value: number): string {
  return roundTo(value, PRICE_DIGITS).toFixed(PRICE_DIGITS);
}

export function formatPoints(value: number): string {
  return roundTo(value, POINTS_DIGITS).toFixed(POINTS_DIGITS);
}

export function formatMoney(value: number): string {
  return `$${roundTo(value, MONEY_DIGITS).toFixed(MONEY_DIGITS)}`;
}

export function formatRr(value: number): string {
  return `1 : ${roundTo(value, RR_DIGITS).toFixed(RR_DIGITS)}`;
}

export function formatTicks(value: number): string {
  const rounded = roundTo(value, 2);
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return rounded.toFixed(2);
}
