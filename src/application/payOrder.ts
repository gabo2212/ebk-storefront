import { DomainError } from "../domain/errors";
import { assertPayable, markPaid, type Order } from "../domain/order";
import type { OrderRepository, PaymentGateway } from "./ports";
import { fail, ok, type Result } from "./result";

export type PayOrderInput = {
  orderId: string;
  amountCents: number;
  idempotencyKey: string;
};

const PERSISTENCE = "L'adaptateur de persistance a échoué.";

export async function payOrder(
  deps: { orders: OrderRepository; payments: PaymentGateway },
  input: PayOrderInput,
): Promise<Result<Order>> {
  const key = input.idempotencyKey?.trim() ?? "";
  if (!key) return fail("IDEMPOTENCY_KEY", "Une clé d'idempotence est requise.");

  let existing: Order | null;
  try {
    existing = await deps.orders.get(input.orderId);
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    return fail("PERSISTENCE_FAILED", PERSISTENCE);
  }
  if (!existing) return fail("NOT_FOUND", "La commande est introuvable.");

  if (
    existing.payment?.idempotencyKey === key &&
    existing.status !== "CREATED" &&
    existing.status !== "CANCELLED"
  ) {
    return ok(existing);
  }

  try {
    assertPayable(existing, input.amountCents, key);
  } catch (error) {
    if (error instanceof DomainError) return fail(error.code, error.message);
    throw error;
  }

  let receipt;
  try {
    receipt = await deps.payments.charge(existing.id, input.amountCents, key);
  } catch {
    return fail(
      "PAYMENT_UNAVAILABLE",
      "Le service de paiement est indisponible. La commande n'a pas changé d'état.",
    );
  }

  let paid: Order;
  try {
    paid = markPaid(existing, {
      idempotencyKey: key,
      amountCents: input.amountCents,
      providerRef: receipt.providerRef,
    });
  } catch (error) {
    await releaseCharge(deps.payments, existing.id, key);
    if (error instanceof DomainError) return fail(error.code, error.message);
    throw error;
  }

  try {
    await deps.orders.save(paid);
  } catch {
    const refunded = await releaseCharge(deps.payments, existing.id, key);
    if (!refunded) {
      return fail(
        "PERSISTENCE_FAILED",
        "L'enregistrement a échoué après le débit. Le remboursement n'a pas abouti : vérifier avant de réessayer, pour ne pas débiter deux fois.",
      );
    }
    return fail(
      "PERSISTENCE_FAILED",
      "L'enregistrement a échoué. Le débit a été annulé. La commande reste CREATED.",
    );
  }

  return ok(paid);
}

async function releaseCharge(payments: PaymentGateway, orderId: string, key: string): Promise<boolean> {
  try {
    await payments.refund(orderId, key);
    return true;
  } catch {
    return false;
  }
}
