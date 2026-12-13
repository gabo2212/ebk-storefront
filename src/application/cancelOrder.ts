import { DomainError } from "../domain/errors";
import { cancelOrder as cancelInDomain, type Order } from "../domain/order";
import type { OrderRepository } from "./ports";
import { fail, ok, type Result } from "./result";

const PERSISTENCE = "L'adaptateur de persistance a échoué.";

export async function cancelOrder(
  deps: { orders: OrderRepository },
  orderId: string,
): Promise<Result<Order>> {
  let existing: Order | null;
  try {
    existing = await deps.orders.get(orderId);
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    return fail("PERSISTENCE_FAILED", PERSISTENCE);
  }
  if (!existing) return fail("NOT_FOUND", "La commande est introuvable.");

  try {
    const cancelled = cancelInDomain(existing);
    await deps.orders.save(cancelled);
    return ok(cancelled);
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    return fail("PERSISTENCE_FAILED", PERSISTENCE);
  }
}
