import { Link } from "react-router-dom";
import type { CatalogProduct } from "../catalog";
import { formatMoney } from "../store/format";
import { formatWChewsRating } from "../ratings";
import { terms } from "../terminology";
import { ProductBadges } from "./ProductBadges";
import { ProductImage } from "./ProductImage";
import { StarRating } from "./StarRating";

export function ProductCard({ product }: { product: CatalogProduct }) {
  const stockLabel = product.outOfStock
    ? terms.outOfStock
    : product.limitedStock != null
      ? terms.limitedStock(product.limitedStock)
      : null;

  return (
    <article className={`product-card${product.sponsored ? " product-card-sponsored" : ""}`}>
      <Link to={`/product/${product.id}`} className="product-card-link">
        <div className="product-card-media">
          <ProductImage product={product} />
          <ProductBadges product={product} />
        </div>
        <div className="product-card-body">
          <p className="product-card-cat">{product.category}</p>
          <h2 className="product-card-title">{product.title}</h2>
          <p className="product-card-tagline">{product.tagline}</p>
          <p className="product-card-rating" aria-label={formatWChewsRating(product.wChewsRating)}>
            <StarRating rating={product.wChewsRating} /> {formatWChewsRating(product.wChewsRating)}
          </p>
          {stockLabel ? <p className="product-card-stock">{stockLabel}</p> : null}
          <p className="product-card-price">{formatMoney(product.priceCents)}</p>
        </div>
      </Link>
    </article>
  );
}