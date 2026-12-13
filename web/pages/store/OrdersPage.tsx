import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { Order } from "../../../src/domain/order";
import type { Failure } from "../../../src/application/result";
import { DomainAlert } from "../../components/DomainAlert";
import { StatusBadge } from "../../components/StatusBadge";
import { useStore } from "../../store/StoreProvider";
import { formatMoney } from "../../store/format";
import { totalCents } from "../../../src/domain/order";

export function OrdersPage() {
  const location = useLocation();
  const { listOrders } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<Failure | null>(null);
  const [filter, setFilter] = useState<string>("");

  useEffect(() => {
    document.title = "Your orders — AMAGOON";
    let cancelled = false;
    (async () => {
      const result = await listOrders(filter || undefined);
      if (cancelled) return;
      if (result.ok) setOrders(result.value);
      else setError(result.error);
    })();
    return () => {
      cancelled = true;
    };
  }, [listOrders, filter, location.key]);

  return (
    <div className="store-page store-narrow">
      <h1>Orders</h1>
      <div className="orders-filter">
        <label htmlFor="status-filter">Filter by status</label>
        <select id="status-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="CREATED">CREATED</option>
          <option value="PAID">PAID</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      {error ? <DomainAlert error={error} onDismiss={() => setError(null)} /> : null}
      {orders.length === 0 ? (
        <p className="store-empty">No orders yet. Complete checkout from the cart.</p>
      ) : (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`} className="order-list-row">
                <span className="order-list-id">{order.id}</span>
                <StatusBadge status={order.status} />
                <span className="order-list-total">{formatMoney(totalCents(order.items))}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}