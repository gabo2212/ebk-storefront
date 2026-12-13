import { DomainError } from "../domain/errors";
import { buildNewOrder, type Order } from "../domain/order";
import type { OrderIds, OrderRepository } from "./ports";
import { fail, ok, type Result } from "./result";

export type CreateOrderInput = {
  id?: string;
  items: unknown;
};

const PERSISTENCE = "L'adaptateur de persistance a échoué.";

export async function createOrder(
  deps: { orders: OrderRepository; ids: OrderIds },
  input: CreateOrderInput,
): Promise<Result<Order>> {
  try {
    const order = buildNewOrder({
      id: input.id ?? deps.ids.next(),
      items: input.items,
    });
    const existing = await deps.orders.get(order.id);
    if (existing) {
      return fail("ALREADY_EXISTS", "Une commande porte déjà cet identifiant.");
    }
    await deps.orders.save(order);
    return ok(order);
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    return fail("PERSISTENCE_FAILED", PERSISTENCE);
  }
}
