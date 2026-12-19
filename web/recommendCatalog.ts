import type { CatalogProduct } from "./catalog";
import {
  scoreField,
  SECONDARY_WEIGHTS,
  TITLE_WEIGHTS,
  type SearchFieldWeights,
} from "./searchCatalog";

/** Larger than any title/tagline overlap total so same-category items rank first. */
const SAME_CATEGORY_BONUS = 1_000_000;

const STOP_WORDS = new Set(["the", "and", "for", "with", "from", "this", "that"]);

function significantWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));
}

function overlapWords(product: CatalogProduct): string[] {
  return [...new Set([...significantWords(product.title), ...significantWords(product.tagline)])];
}

function scoreSharedWords(
  text: string,
  words: readonly string[],
  weights: SearchFieldWeights,
): number {
  const hayWords = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  let total = 0;

  for (const word of words) {
    const fieldScore = scoreField(text, word, weights);
    if (fieldScore === weights.prefix || fieldScore === weights.wordStart) {
      total += fieldScore;
      continue;
    }
    // Hyphenated titles split into tokens search would only count as `includes`.
    if (hayWords.some((hayWord) => hayWord === word || hayWord.startsWith(word))) {
      total += weights.wordStart;
    }
  }

  return total;
}

/** Title/tagline word overlap using the same field matcher as catalog search. */
export function scoreRecommendation(current: CatalogProduct, candidate: CatalogProduct): number {
  if (candidate.id === current.id) return 0;

  const words = overlapWords(current);
  let score = current.category === candidate.category ? SAME_CATEGORY_BONUS : 0;
  score += scoreSharedWords(candidate.title, words, TITLE_WEIGHTS);
  score += scoreSharedWords(candidate.tagline, words, SECONDARY_WEIGHTS);
  return score;
}

export function recommendProducts(
  productId: string,
  catalog: readonly CatalogProduct[],
  limit = 6,
): CatalogProduct[] {
  const current = catalog.find((product) => product.id === productId);
  if (!current) return [];

  const cap = Math.max(0, limit);
  if (cap === 0) return [];

  const ranked = catalog
    .filter((product) => product.id !== productId)
    .map((product) => ({ product, score: scoreRecommendation(current, product) }));

  ranked.sort(
    (a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title),
  );

  return ranked.slice(0, cap).map((row) => row.product);
}
