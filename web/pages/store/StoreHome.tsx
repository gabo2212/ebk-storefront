import { useEffect, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { catalog, categories, getProduct } from "../../catalog";
import { productMatchesQuery, scoreProduct } from "../../searchCatalog";
import { ProductCard } from "../../components/ProductCard";
import { terms } from "../../terminology";

const RECENT_KEY = "amagoon-recent";

function readRecentIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function StoreHome() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") ?? "").trim().toLowerCase();
  const category = params.get("cat") ?? "All";

  useEffect(() => {
    document.title = "AMAGOON — Shop";
  }, []);

  const products = useMemo(() => {
    return catalog
      .filter((p) => {
        const matchesCat = category === "All" || p.category === category;
        if (!matchesCat) return false;
        if (!q) return true;
        return productMatchesQuery(p, q);
      })
      .sort((a, b) => {
        if (!q) return 0;
        return scoreProduct(b, q) - scoreProduct(a, q) || a.title.localeCompare(b.title);
      });
  }, [q, category]);

  const recentProducts = useMemo(() => {
    return readRecentIds()
      .map((id) => getProduct(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [location.key]);

  function setCategory(cat: string) {
    const next = new URLSearchParams(params);
    if (cat === "All") next.delete("cat");
    else next.set("cat", cat);
    setParams(next);
  }

  return (
    <div className="store-page">
      <section className="store-hero" aria-labelledby="store-hero-title">
        <div className="store-hero-copy">
          <p className="store-hero-eyebrow">Full rotation · EBK pipeline live</p>
          <h1 id="store-hero-title">Secure the yams before it is fucking over</h1>
        </div>
      </section>
      {recentProducts.length > 0 ? (
        <section className="store-recent" aria-labelledby="recent-title">
          <h2 id="recent-title">{terms.recentlyViewed}</h2>
          <div className="product-grid product-grid-compact">
            {recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
      <section className="store-toolbar" aria-label="Catalog filters">
        <div className="store-cats" role="tablist">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={category === cat ? "is-active" : undefined}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        {q ? (
          <p className="store-results">
            {products.length} result{products.length === 1 ? "" : "s"} for “{params.get("q")}”
          </p>
        ) : null}
      </section>
      {products.length === 0 ? (
        <p className="store-empty">No products match. Clear search or pick another category.</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}