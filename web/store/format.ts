export function formatMoney(cents: number, locale = "en-CA"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "CAD" }).format(cents / 100);
}

export function lineTotalCents(quantity: number, unitPriceCents: number): number {
  return quantity * unitPriceCents;
}