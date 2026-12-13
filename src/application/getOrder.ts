import { DomainError } from "../domain/errors";
import type { Order } from "../domain/order";
import type { OrderRepository } from "./ports";
import { fail, ok, type Result } from "./result";

export async function getOrder(
  deps: { orders: OrderRepository },
  orderId: string,
): Promise<Result<Order>> {
  try {
    const order = await deps.orders.get(orderId);
    if (!order) return fail("NOT_FOUND", "La commande est introuvable.");
    return ok(order);
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    return fail("PERSISTENCE_FAILED", "L'adaptateur de persistance a échoué.");
  }
}
