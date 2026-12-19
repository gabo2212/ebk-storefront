import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { catalog, getProduct, knownPipeline } from "../../catalog";
import { ProductBadges } from "../../components/ProductBadges";
import { ProductCard } from "../../components/ProductCard";
import { ProductImage } from "../../components/ProductImage";
import { recommendProducts } from "../../recommendCatalog";
import { useStore } from "../../store/StoreProvider";
import { formatMoney } from "../../store/format";
import { formatWChewsRating } from "../../ratings";
import {
  conditionLabels,
  deliveryLabels,
  temperatureLabels,
  terms,
  type DeliveryWindow,
} from "../../terminology";
import { StarRating } from "../../components/StarRating";

const RECENT_KEY = "amagoon-recent";

function pushRecent(id: string) {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const prev: string[] = raw ? JSON.parse(raw) : [];
    const next = [id, ...prev.filter((x) => x !== id)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function ProductPage() {
  const { productId } = useParams();
  const product = productId ? getProduct(productId) : undefined;
  const navigate = useNavigate();
  const { add } = useStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryWindow>("Afternoon");

  const pipeline = useMemo(() => (product ? knownPipeline(product) : []), [product]);
  const recos = useMemo(() => {
    if (!product) return [];
    return recommendProducts(product.id, catalog, 6)
      .filter((item) => item.id !== product.id)
      .slice(0, 6);
  }, [product]);

  useEffect(() => {
    document.title = product ? `${product.title} — AMAGOON` : "Product — AMAGOON";
    setAdded(false);
    if (product) {
      pushRecent(product.id);
      setDelivery(product.deliveryWindow ?? "Afternoon");
    }
  }, [product]);

  if (!product) {
    return (
      <div className="store-page store-narrow">
        <p>Product not found.</p>
        <Link to="/">{terms.continueShopping}</Link>
      </div>
    );
  }

  const stockLabel = product.outOfStock
    ? terms.outOfStock
    : product.limitedStock != null
      ? terms.limitedStock(product.limitedStock)
      : null;

  const item = product;

  function onAdd(event: FormEvent) {
    event.preventDefault();
    if (item.outOfStock) return;
    add(item, qty);
    setAdded(true);
  }

  function onBuyNow(event: FormEvent) {
    event.preventDefault();
    if (item.outOfStock) return;
    add(item, qty);
    navigate("/checkout");
  }

  return (
    <div className="store-page product-detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Shop</Link>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
      </nav>
      <div className="product-detail-grid">
        <div className="product-detail-media">
          <ProductImage product={product} large />
          <ProductBadges product={product} stacked />
        </div>
        <div className="product-detail-info">
          {product.sponsored ? <p className="product-sponsored-lede">{terms.sponsoredListing}</p> : null}
          <p className="product-card-cat">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="product-detail-tagline">{product.tagline}</p>
          <p className="product-detail-rating">
            <StarRating rating={product.wChewsRating} /> {formatWChewsRating(product.wChewsRating)}
            <span className="product-rating-meta">
              · {terms.negativeReviews} available · {terms.verifiedPurchase}
            </span>
          </p>
          <p className="product-detail-price">{formatMoney(product.priceCents)}</p>
          {stockLabel ? <p className="product-detail-stock">{stockLabel}</p> : null}
          <dl className="product-specs">
            <div>
              <dt>{terms.productCondition}</dt>
              <dd>{conditionLabels[product.condition]}</dd>
            </div>
            {product.temperature ? (
              <div>
                <dt>{terms.temperature}</dt>
                <dd>{temperatureLabels[product.temperature]}</dd>
              </div>
            ) : null}
            <div>
              <dt>{terms.deliveryWindow}</dt>
              <dd>
                <div className="delivery-pills" role="group" aria-label={terms.deliveryWindow}>
                  {(["Morning", "Afternoon", "Trian"] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      className={delivery === w ? "is-active" : undefined}
                      onClick={() => setDelivery(w)}
                    >
                      {deliveryLabels[w]}
                    </button>
                  ))}
                </div>
              </dd>
            </div>
          </dl>
          <p className="product-detail-desc">{product.description}</p>
          <p className="product-ship-note">
            Lost in transit is logged as an <strong>{terms.orderLostInTransit}</strong>. Use{" "}
            <strong>{terms.accept}</strong> / <strong>{terms.decline}</strong> /{" "}
            <strong>{terms.sicnorp}</strong> on delivery confirmation.
          </p>
          <form className="product-buy">
            <label htmlFor="qty">{terms.quantity}</label>
            <div className="qty-row">
              <input
                id="qty"
                type="number"
                min={1}
                max={99}
                value={qty}
                disabled={product.outOfStock}
                onChange={(e) => setQty(Math.max(1, Number.parseInt(e.target.value, 10) || 1))}
              />
              <button
                type="submit"
                className="btn-store-primary"
                disabled={product.outOfStock}
                onClick={onAdd}
              >
                {product.outOfStock ? terms.outOfStock : terms.addToCart}
              </button>
              <button
                type="button"
                className="btn-store-secondary"
                disabled={product.outOfStock}
                onClick={onBuyNow}
              >
                {terms.buyNow}
              </button>
            </div>
          </form>
          <p className="product-subscribe">
            <button type="button" className="link-button">
              {terms.subscribeAndSave}
            </button>{" "}
            on repeat rotation drops.
          </p>
          {added ? (
            <p className="store-toast" role="status">
              Yam secured. <Link to="/cart">View yam bag</Link>
            </p>
          ) : null}
        </div>
      </div>
      {pipeline.length > 0 ? (
        <section className="known-pipeline" aria-labelledby="pipeline-title">
          <h2 id="pipeline-title">{terms.frequentlyBoughtTogether}</h2>
          <div className="product-grid product-grid-compact">
            {pipeline.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
      {recos.length > 0 ? (
        <section className="you-may-also-like" aria-labelledby="you-may-also-like-title">
          <h2 id="you-may-also-like-title">{terms.youMayAlsoLike}</h2>
          <div className="product-grid product-grid-compact product-grid-recos">
            {recos.map((reco) => (
              <ProductCard key={reco.id} product={reco} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
