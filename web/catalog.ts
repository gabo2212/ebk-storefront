/** Product catalog — ids match order line productId values. Images: see product-image-map.json (kit manifest). */
import { catalogProductDefs } from "./catalogProducts";
import productImageMap from "./product-image-map.json";
import { computeWChewsRating } from "./ratings";
import type { DeliveryWindow, ProductCondition, ProductTemperature } from "./terminology";

export type CatalogCategory =
  | "Food"
  | "Drinks"
  | "Combos / Chaos"
  | "Limited / Collector's Edition"
  | "Electronics & Accessories"
  | "Clothing"
  | "Mystery Boxes";

export type CatalogProductDef = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  priceCents: number;
  category: CatalogCategory;
  /** Fallback gradient when image is missing or broken. */
  imageHue: number;
  condition: ProductCondition;
  temperature?: ProductTemperature;
  deliveryWindow?: DeliveryWindow;
  ebkCertified?: boolean;
  inRotation?: boolean;
  sponsored?: boolean;
  limited?: boolean;
  limitedStock?: number;
  outOfStock?: boolean;
};

export type CatalogProduct = CatalogProductDef & {
  imageSrc: string;
  /** Customer W Chews score out of 5 (distinct per SKU). */
  wChewsRating: number;
};

const CATEGORY_ORDER: readonly CatalogCategory[] = [
  "Food",
  "Drinks",
  "Combos / Chaos",
  "Limited / Collector's Edition",
  "Electronics & Accessories",
  "Clothing",
  "Mystery Boxes",
] as const;

/** Spotlight flags for hero SKUs (merged over generated defs). */
const FLAG_OVERRIDES: Partial<
  Record<
    string,
    Pick<
      CatalogProductDef,
      | "ebkCertified"
      | "inRotation"
      | "sponsored"
      | "limited"
      | "limitedStock"
      | "outOfStock"
      | "temperature"
      | "deliveryWindow"
    >
  >
> = {
  "chester-hot-fries-possessed-edition": { inRotation: true, limitedStock: 4 },
  "slut-truck-meal": { inRotation: true, ebkCertified: true },
  "carti-red-cup": { inRotation: true, sponsored: true },
  "carti-red-cup-wings": { inRotation: true },
  "ebk-everybody-plate": { ebkCertified: true, inRotation: true },
  "jason-duvals-two-apples": { inRotation: true, ebkCertified: true },
  "pord-thermometer-hot-cold-pord": { inRotation: true, ebkCertified: true, temperature: "Pord" },
  "general-grant-smart-thermostat": { ebkCertified: true, inRotation: true, temperature: "Pord" },
  "slut-truck-diecast-1-64": { limited: true, limitedStock: 3, inRotation: true },
  "possessed-amazon-return-pallet": { limited: true, limitedStock: 2, inRotation: true },
  "mini-producer-w-chews": { ebkCertified: true },
  "l-nibbles": { sponsored: true },
  "full-possession-pack-chester-hot-fries-slut-truck-fountain-drink": { limitedStock: 6 },
};

const imageSrcById = productImageMap as Record<string, string>;

const CATALOG_SIZE = catalogProductDefs.length;

function withImage(merged: CatalogProductDef, catalogIndex: number): CatalogProduct {
  const imageSrc = imageSrcById[merged.id] ?? `/products/${merged.id}.webp`;
  return {
    ...merged,
    imageSrc,
    wChewsRating: computeWChewsRating(merged, catalogIndex, CATALOG_SIZE),
  };
}

export const catalog: readonly CatalogProduct[] = catalogProductDefs.map((def, index) =>
  withImage({ ...def, ...FLAG_OVERRIDES[def.id] }, index),
);

export const categories = ["All", ...CATEGORY_ORDER] as const;

export function getProduct(id: string): CatalogProduct | undefined {
  return catalog.find((p) => p.id === id);
}

export function productsByCategory(category: CatalogCategory): readonly CatalogProduct[] {
  return catalog.filter((p) => p.category === category);
}

/** Suggested companions for Known Pipeline (same category, excluding self). */
export function knownPipeline(product: CatalogProduct, limit = 3): CatalogProduct[] {
  return catalog.filter((p) => p.category === product.category && p.id !== product.id).slice(0, limit);
}