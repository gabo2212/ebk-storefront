import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "../store/StoreProvider";
import { livrableSlideIndex } from "../presentation/slideMeta";
import { terms } from "../terminology";
import { StoreSearch } from "./StoreSearch";

export function StoreHeader() {
  const { itemCount } = useStore();
  const [params] = useSearchParams();
  const initialQ = params.get("q") ?? "";
  const [query, setQuery] = useState(initialQ);
  const [cartBump, setCartBump] = useState(false);
  const prevItemCount = useRef(itemCount);

  useEffect(() => {
    setQuery(params.get("q") ?? "");
  }, [params]);

  useEffect(() => {
    if (itemCount <= prevItemCount.current) {
      prevItemCount.current = itemCount;
      return;
    }
    prevItemCount.current = itemCount;
    setCartBump(true);
    const timer = window.setTimeout(() => setCartBump(false), 400);
    return () => window.clearTimeout(timer);
  }, [itemCount]);

  return (
    <header className="store-header">
      <div className="store-header-bar">
        <Link to="/" className="store-logo" aria-label="AMAGOON home">
          AMAGOON
        </Link>
        <StoreSearch query={query} onQueryChange={setQuery} />
        <nav className="store-nav" aria-label="Shop">
          <Link to="/orders">Orders</Link>
          <Link to="/cart" className="store-cart-link">
            Cart
            {itemCount > 0 ? (
              <span className={`store-cart-count${cartBump ? " store-cart-count-bump" : ""}`}>
                {itemCount}
              </span>
            ) : null}
          </Link>
        </nav>
      </div>
      <div className="store-header-sub">
        <span className="store-delivery">
          Delivery: Morning · Afternoon · Trian · Transit risk: {terms.orderLostInTransit}
        </span>
      </div>
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="store-footer">
      <p>AMAGOON — wired to hexagonal order module (create · pay · cancel · list · get).</p>
      <p className="store-footer-links">
        <Link to={`/presentation?slide=${livrableSlideIndex.cover}`}>Architecture / Present</Link>
      </p>
    </footer>
  );
}