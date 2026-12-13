import type { CatalogProduct } from "../catalog";

export type CartLine = {
  productId: string;
  quantity: number;
  unitPriceCents: number;
  title: string;
};

const STORAGE_KEY = "amagoon-cart-v1";

export function cartToOrderItems(lines: CartLine[]) {
  return lines.map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
    unitPriceCents: line.unitPriceCents,
  }));
}

export function cartSubtotalCents(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPriceCents, 0);
}

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCartLine);
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]): void {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
}

export function addProduct(lines: CartLine[], product: CatalogProduct, quantity = 1): CartLine[] {
  const existing = lines.find((l) => l.productId === product.id);
  if (existing) {
    return lines.map((l) =>
      l.productId === product.id ? { ...l, quantity: l.quantity + quantity } : l,
    );
  }
  return [
    ...lines,
    {
      productId: product.id,
      quantity,
      unitPriceCents: product.priceCents,
      title: product.title,
    },
  ];
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.productId === "string" &&
    typeof v.quantity === "number" &&
    typeof v.unitPriceCents === "number" &&
    typeof v.title === "string" &&
    v.quantity > 0
  );
}