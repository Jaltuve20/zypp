export const MAX_SEARCH_RADIUS_KM = 7;
export const RECOMMENDED_RATE_PER_KM = 0.9;
export const MIN_RATE_PER_KM = 0.8;
export const URGENT_SURCHARGE = 2.0;
export const DRIVER_COMMISSION_RATE = 0.1;

export function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function calculateRecommendedPrice(distanceKm: number): number {
  return roundCurrency(distanceKm * RECOMMENDED_RATE_PER_KM);
}

export function calculateMinimumPrice(distanceKm: number): number {
  return roundCurrency(distanceKm * MIN_RATE_PER_KM);
}

export function calculateRealRatePerKm(price: number, totalKm: number): number {
  if (totalKm <= 0) {
    return 0;
  }
  return roundCurrency(price / totalKm);
}
