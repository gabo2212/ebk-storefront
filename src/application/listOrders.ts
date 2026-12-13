import { DomainError } from "../domain/errors";
import { parseStatus, type Order } from "../domain/order";
import type { OrderRepository } from "./ports";
import { fail, ok, type Result } from "./result";

export async function listOrders(
  deps: { orders: OrderRepository },
  status?: string,
): Promise<Result<Order[]>> {
  try {
    const parsed = status === undefined || status === "" ? undefined : parseStatus(status);
    return ok(await deps.orders.list(parsed));
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    return fail("PERSISTENCE_FAILED", "L'adaptateur de persistance a échoué.");
  }
}
