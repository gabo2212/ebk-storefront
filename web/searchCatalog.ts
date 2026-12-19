import { catalog, type CatalogProduct } from "./catalog";

export type SearchFieldWeights = {
  prefix: number;
  wordStart: number;
  includes: number;
};

export const TITLE_WEIGHTS: SearchFieldWeights = { prefix: 1_000, wordStart: 500, includes: 200 };
export const SECONDARY_WEIGHTS: SearchFieldWeights = { prefix: 300, wordStart: 150, includes: 60 };
const DESCRIPTION_WEIGHTS: SearchFieldWeights = { prefix: 0, wordStart: 0, includes: 40 };

export function scoreField(text: string, query: string, weights: SearchFieldWeights): number {
  const hay = text.toLowerCase();
  const needle = query.toLowerCase();
  if (!needle || !hay) return 0;
  if (hay.startsWith(needle)) return weights.prefix;
  if (hay.split(/\s+/).some((word) => word.startsWith(needle))) return weights.wordStart;
  if (hay.includes(needle)) return weights.includes;
  return 0;
}

/** Relevance score for a single product; 0 means no match. */
export function scoreProduct(product: CatalogProduct, rawQuery: string): number {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return 0;

  const titleScore = scoreField(product.title, query, TITLE_WEIGHTS);
  const categoryScore = scoreField(product.category, query, SECONDARY_WEIGHTS);
  const taglineScore = scoreField(product.tagline, query, SECONDARY_WEIGHTS);
  const descriptionScore = scoreField(product.description, query, DESCRIPTION_WEIGHTS);

  const total = titleScore + categoryScore + taglineScore + descriptionScore;
  if (total === 0) return 0;

  // Tie-break: shorter titles that match tend to be more specific.
  const titleLenBonus = product.title.length > 0 ? 50 / product.title.length : 0;
  return total + titleLenBonus;
}

export function productMatchesQuery(product: CatalogProduct, rawQuery: string): boolean {
  return scoreProduct(product, rawQuery) > 0;
}

export function searchCatalog(rawQuery: string, limit = 8): CatalogProduct[] {
  const query = rawQuery.trim();
  if (!query) return [];

  const ranked = catalog
    .map((product) => ({ product, score: scoreProduct(product, query) }))
    .filter((row) => row.score > 0)
  ranked.sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title));

  return ranked.slice(0, limit).map((row) => row.product);
}