import type { CatalogProduct } from "../catalog";
import { terms } from "../terminology";

export function ProductBadges({ product, stacked }: { product: CatalogProduct; stacked?: boolean }) {
  const badges: { key: string; label: string; className?: string }[] = [];

  if (product.sponsored) {
    badges.push({ key: "sponsored", label: terms.sponsored, className: "is-sponsored" });
  }
  if (product.ebkCertified) {
    badges.push({ key: "ebk", label: terms.amazonsChoice, className: "is-ebk" });
  }
  if (product.inRotation) {
    badges.push({ key: "rotation", label: terms.bestSeller, className: "is-rotation" });
  }
  if (product.limited) {
    badges.push({ key: "limited", label: terms.limitedEdition, className: "is-limited" });
  }

  if (!badges.length) return null;

  return (
    <div className={`product-badges${stacked ? " product-badges-stacked" : ""}`}>
      {badges.map((b) => (
        <span key={b.key} className={`product-badge ${b.className ?? ""}`.trim()}>
          {b.label}
        </span>
      ))}
    </div>
  );
}