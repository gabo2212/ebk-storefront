import { useState, type CSSProperties } from "react";
import type { CatalogProduct } from "../catalog";

export function ProductImage({ product, large }: { product: CatalogProduct; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const usePlaceholder = failed || !product.imageSrc;

  if (usePlaceholder) {
    return (
      <div
        className={`product-image product-image-placeholder${large ? " product-image-lg" : ""}`}
        style={{ "--ph-hue": product.imageHue } as CSSProperties}
        role="img"
        aria-label={`${product.title} — image pending`}
      />
    );
  }

  return (
    <img
      className={`product-image${large ? " product-image-lg" : ""}`}
      src={product.imageSrc}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}