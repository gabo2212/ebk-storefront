import type { Order, OrderStatus } from "../domain/order";
import type { OrderRepository } from "../application/ports";

export class FailingOrderRepository implements OrderRepository {
  constructor(
    private readonly inner: OrderRepository,
    private readonly mode: "get" | "save" | "list" = "save",
  ) {}

  async get(orderId: string): Promise<Order | null> {
    if (this.mode === "get") throw new Error("persistance indisponible");
    return this.inner.get(orderId);
  }

  async save(order: Order): Promise<void> {
    if (this.mode === "save") throw new Error("persistance indisponible");
    return this.inner.save(order);
  }

  async list(status?: OrderStatus): Promise<Order[]> {
    if (this.mode === "list") throw new Error("persistance indisponible");
    return this.inner.list(status);
  }
}
