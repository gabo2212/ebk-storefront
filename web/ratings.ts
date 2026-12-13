import type { ProductCondition } from "./terminology";

type WChewsRatingInput = {
  id: string;
  title: string;
  condition: ProductCondition;
  category: string;
  ebkCertified?: boolean;
  inRotation?: boolean;
  limited?: boolean;
  outOfStock?: boolean;
  sponsored?: boolean;
};

/** Deterministic 0..1 from product id — stable across builds. */
function unitFromId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

/**
 * W Chews score (out of 5) from listing traits. Wide spread ~2.1–5.0; certified /
 * in-rotation SKUs trend high; possessed & chaos inventory trends low.
 */
export function computeWChewsRating(
  product: WChewsRatingInput,
  catalogIndex = 0,
  catalogSize = 1,
): number {
  const span = Math.max(1, catalogSize - 1);
  const jitter = (unitFromId(product.id) - 0.5) * 0.32;
  const spread = 2.05 + (catalogIndex / span) * 2.95 + jitter;

  let traitAnchor = 3.4;
  if (product.condition === "Possessed") traitAnchor = 2.35;
  else if (product.condition === "Used") traitAnchor = 3.0;

  if (product.ebkCertified && product.inRotation) traitAnchor = 4.88;
  else if (product.ebkCertified) traitAnchor = 4.2;
  else if (product.inRotation) traitAnchor = 3.95;

  if (product.limited) traitAnchor += 0.08;
  if (product.outOfStock) traitAnchor -= 0.25;
  if (product.sponsored) traitAnchor -= 0.18;

  const cursed = /possessed|cursed|pallet|mystery|incident|algo|full-possession|return-pallet/i.test(
    `${product.id} ${product.title}`,
  );
  if (cursed) traitAnchor -= 0.55;

  if (product.category === "Mystery Boxes") traitAnchor -= 0.35;

  traitAnchor += (unitFromId(`${product.id}:trait`) - 0.5) * 0.55;

  const score = spread * 0.26 + traitAnchor * 0.74;

  return Math.round(Math.min(5, Math.max(2.1, score)) * 10) / 10;
}

export function formatWChewsRating(score: number): string {
  return `${score.toFixed(1)}/5 W Chews`;
}

/** Fill ratio 0..1 for star index 1..5. */
export function starFillAt(score: number, index1: number): number {
  return Math.min(1, Math.max(0, score - (index1 - 1)));
}