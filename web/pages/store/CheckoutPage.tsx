import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Failure } from "../../../src/application/result";
import { DomainAlert } from "../../components/DomainAlert";
import { useStore } from "../../store/StoreProvider";
import { formatMoney } from "../../store/format";
import { terms } from "../../terminology";

export function CheckoutPage() {
  const { lines, subtotalCents, createOrderFromCart, payOrder, clear } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState("Demo shopper");
  const [error, setError] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Checkout — EBKZONE";
  }, []);

  if (lines.length === 0) {
    return (
      <div className="store-page store-narrow">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link to="/">Return to shop</Link>
      </div>
    );
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const created = await createOrderFromCart();
    if (!created.ok) {
      setError(created.error);
      setBusy(false);
      return;
    }
    const idempotencyKey = crypto.randomUUID();
    const paid = await payOrder(created.value.id, subtotalCents, idempotencyKey);
    if (!paid.ok) {
      setError(paid.error);
      setBusy(false);
      navigate(`/orders/${created.value.id}`, { replace: true });
      return;
    }
    clear();
    setBusy(false);
    navigate(`/orders/${paid.value.id}`, { replace: true, state: { justPaid: true } });
  }

  return (
    <div className="store-page store-narrow">
      <h1>Checkout</h1>
      <p className="checkout-lede">Fake payment gateway via bootstrap · memory repository.</p>
      {error ? <DomainAlert error={error} onDismiss={() => setError(null)} /> : null}
      <form className="checkout-form" onSubmit={onSubmit}>
        <label htmlFor="ship-name">Name on order</label>
        <input id="ship-name" value={name} onChange={(e) => setName(e.target.value)} required />
        <p className="checkout-total">
          Total due <strong>{formatMoney(subtotalCents)}</strong>
        </p>
        <button type="submit" className="btn-store-primary btn-wide" disabled={busy}>
          {busy ? "Processing…" : terms.placeOrderPay}
        </button>
      </form>
      <Link to="/cart">← Back to cart</Link>
    </div>
  );
}