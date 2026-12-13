import type { ChargeReceipt, PaymentGateway } from "../application/ports";
import { AdapterNotReady } from "./adapterError";

/**
 * Same PaymentGateway contract as the fake gateway.
 * The secret is never returned. A real client would live only in this file.
 */
export class StripePaymentGateway implements PaymentGateway {
  constructor(private readonly secretKey: string) {}

  async charge(
    _orderId: string,
    _amountCents: number,
    _idempotencyKey: string,
  ): Promise<ChargeReceipt> {
    throw this.notReady();
  }

  async refund(_orderId: string, _idempotencyKey: string): Promise<void> {
    throw this.notReady();
  }

  private notReady(): AdapterNotReady {
    return new AdapterNotReady(
      "STRIPE_NOT_CONFIGURED",
      this.secretKey
        ? "L'adaptateur Stripe n'est pas branché. Passez la clé d'idempotence au fournisseur pour refuser un second débit."
        : "STRIPE_SECRET_KEY manquante.",
    );
  }
}
