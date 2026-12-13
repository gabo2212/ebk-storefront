import type { Order, OrderStatus } from "../domain/order";
import type { OrderRepository } from "../application/ports";
import { AdapterNotReady } from "./adapterError";

/**
 * Same OrderRepository contract as the memory adapter.
 * Composition chooses this class; the domain file does not change.
 * A real driver would be imported only in this file.
 */
export class PostgresOrderRepository implements OrderRepository {
  constructor(private readonly connectionString: string) {}

  async get(_orderId: string): Promise<Order | null> {
    throw this.notReady();
  }

  async save(_order: Order): Promise<void> {
    throw this.notReady();
  }

  async list(_status?: OrderStatus): Promise<Order[]> {
    throw this.notReady();
  }

  private notReady(): AdapterNotReady {
    const hasUrl = this.connectionString.startsWith("postgres");
    return new AdapterNotReady(
      "POSTGRES_NOT_CONFIGURED",
      hasUrl
        ? "L'adaptateur PostgreSQL n'a pas encore de pilote. Le contrat OrderRepository reste le même."
        : "DATABASE_URL manquante pour l'adaptateur PostgreSQL.",
    );
  }
}
