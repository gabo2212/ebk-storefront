import { copyOrder, rehydrate, type Order, type OrderStatus } from "../domain/order";
import type { OrderRepository } from "../application/ports";

export class MemoryOrderRepository implements OrderRepository {
  private readonly store = new Map<string, Order>();

  async get(orderId: string): Promise<Order | null> {
    const found = this.store.get(orderId);
    return found ? copyOrder(found) : null;
  }

  async save(order: Order): Promise<void> {
    const checked = rehydrate(order);
    this.store.set(checked.id, copyOrder(checked));
  }

  async list(status?: OrderStatus): Promise<Order[]> {
    const orders = [...this.store.values()].map(copyOrder);
    if (!status) return orders;
    return orders.filter((order) => order.status === status);
  }
}
