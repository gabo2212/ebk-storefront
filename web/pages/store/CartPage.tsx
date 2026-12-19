import { useEffect } from "react";
import { Link } from "react-router-dom";
import { getProduct } from "../../catalog";
import { useStore } from "../../store/StoreProvider";
import { formatMoney } from "../../store/format";
import { terms } from "../../terminology";

export function CartPage() {
  const { lines, setQuantity, remove, subtotalCents, itemCount } = useStore();

  useEffect(() => {
    document.title = `Cart (${itemCount}) — EBKZONE`;
  }, [itemCount]);

  if (lines.length === 0) {
    return (
      <div className="store-page store-narrow">
        <h1>{terms.emptyCart}</h1>
        <p>{terms.emptyCartHint}</p>
        <Link className="btn-store-primary" to="/">
          {terms.continueShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="store-page store-narrow">
      <h1>Cart</h1>
      <ul className="cart-lines">
        {lines.map((line) => {
          const product = getProduct(line.productId);
          return (
            <li key={line.productId} className="cart-line">
              <div className="cart-line-main">
                <Link to={`/product/${line.productId}`} className="cart-line-title">
                  {line.title}
                </Link>
                <p className="cart-line-meta">
                  {formatMoney(line.unitPriceCents)} each
                  {product ? ` · ${product.category}` : null}
                </p>
              </div>
              <label className="sr-only" htmlFor={`qty-${line.productId}`}>
                Quantity for {line.title}
              </label>
              <input
                id={`qty-${line.productId}`}
                type="number"
                min={1}
                max={99}
                value={line.quantity}
                onChange={(e) =>
                  setQuantity(line.productId, Math.max(1, Number.parseInt(e.target.value, 10) || 1))
                }
              />
              <p className="cart-line-total">
                {formatMoney(line.quantity * line.unitPriceCents)}
              </p>
              <button type="button" className="cart-remove" onClick={() => remove(line.productId)}>
                Remove
              </button>
            </li>
          );
        })}
      </ul>
      <div className="cart-summary">
        <p>
          Subtotal <strong>{formatMoney(subtotalCents)}</strong>
        </p>
        <Link className="btn-store-primary btn-wide" to="/checkout">
          {terms.proceedCheckout}
        </Link>
      </div>
    </div>
  );
}