import type { OrderStatus } from "../../src/domain/order";

const labels: Record<OrderStatus, string> = {
  CREATED: "Created",
  PAID: "Paid",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`status-badge status-${status.toLowerCase()}`} data-status={status}>
      {labels[status]}
    </span>
  );
}