import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import type { Failure } from "../../../src/application/result";
import type { Order } from "../../../src/domain/order";
import { totalCents } from "../../../src/domain/order";
import { getProduct } from "../../catalog";
import { DomainAlert } from "../../components/DomainAlert";
import { StatusBadge } from "../../components/StatusBadge";
import { useStore } from "../../store/StoreProvider";
import { formatMoney } from "../../store/format";

export function OrderDetailPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { getOrder, payOrder, cancelOrder } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const justPaid = Boolean((location.state as { justPaid?: boolean } | null)?.justPaid);

  useEffect(() => {
    document.title = orderId ? `Order ${orderId} — EBKZONE` : "Order — EBKZONE";
    let cancelled = false;
    (async () => {
      if (!orderId) return;
      const result = await getOrder(orderId);
      if (cancelled) return;
      if (result.ok) {
        setOrder(result.value);
        setError(null);
      } else {
        setError(result.error);
        setOrder(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, getOrder]);

  if (!orderId) {
    return (
      <div className="store-page store-narrow">
        <p>Missing order id.</p>
        <Link to="/orders">All orders</Link>
      </div>
    );
  }

  async function onPay() {
    if (!order) return;
    setBusy(true);
    setError(null);
    const result = await payOrder(order.id, totalCents(order.items), crypto.randomUUID());
    setBusy(false);
    if (!result.ok) setError(result.error);
    else setOrder(result.value);
  }

  async function onCancel() {
    if (!order) return;
    setBusy(true);
    setError(null);
    const result = await cancelOrder(order.id);
    setBusy(false);
    if (!result.ok) setError(result.error);
    else setOrder(result.value);
  }

  if (!order && !error) {
    return (
      <div className="store-page store-narrow">
        <p>Loading…</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="store-page store-narrow">
        {error ? <DomainAlert error={error} /> : null}
        <Link to="/orders">← Orders</Link>
      </div>
    );
  }

  const total = totalCents(order.items);

  return (
    <div className="store-page store-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/orders">Orders</Link>
        <span aria-hidden="true">/</span>
        <span>{order.id}</span>
      </nav>
      <div className="order-detail-head">
        <h1>Order {order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      {justPaid && order.status === "PAID" ? (
        <p className="store-toast" role="status">
          Payment confirmed via fake gateway.
        </p>
      ) : null}
      {error ? <DomainAlert error={error} onDismiss={() => setError(null)} /> : null}
      <table className="order-items">
        <caption>Line items</caption>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Qty</th>
            <th scope="col">Unit</th>
            <th scope="col">Line</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => {
            const product = getProduct(item.productId);
            return (
              <tr key={`${item.productId}-${item.unitPriceCents}`}>
                <th scope="row">{product?.title ?? item.productId}</th>
                <td>{item.quantity}</td>
                <td>{formatMoney(item.unitPriceCents)}</td>
                <td>{formatMoney(item.quantity * item.unitPriceCents)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>
              Total
            </th>
            <td>{formatMoney(total)}</td>
          </tr>
        </tfoot>
      </table>
      {order.payment ? (
        <dl className="order-payment">
          <div>
            <dt>Provider ref</dt>
            <dd>{order.payment.providerRef}</dd>
          </div>
          <div>
            <dt>Idempotency key</dt>
            <dd>
              <code>{order.payment.idempotencyKey}</code>
            </dd>
          </div>
        </dl>
      ) : null}
      <div className="order-actions">
        {order.status === "CREATED" ? (
          <>
            <button type="button" className="btn-store-primary" disabled={busy} onClick={onPay}>
              Pay order
            </button>
            <button type="button" className="btn-store-ghost" disabled={busy} onClick={onCancel}>
              Cancel order
            </button>
          </>
        ) : null}
        <Link className="btn-store-ghost" to="/">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}