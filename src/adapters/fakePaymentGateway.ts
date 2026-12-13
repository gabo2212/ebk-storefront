import type { ChargeReceipt, PaymentGateway } from "../application/ports";

export class FakePaymentGateway implements PaymentGateway {
  readonly charges: ChargeReceipt[] = [];
  readonly refunds: string[] = [];
  failCharge = false;
  failRefund = false;

  async charge(orderId: string, amountCents: number, idempotencyKey: string): Promise<ChargeReceipt> {
    if (this.failCharge) throw new Error("payment down");
    const existing = this.charges.find(
      (charge) => charge.orderId === orderId && charge.idempotencyKey === idempotencyKey,
    );
    if (existing) return existing;
    const receipt: ChargeReceipt = {
      orderId,
      amountCents,
      idempotencyKey,
      providerRef: `fake_${this.charges.length + 1}`,
    };
    this.charges.push(receipt);
    return receipt;
  }

  async refund(orderId: string, idempotencyKey: string): Promise<void> {
    if (this.failRefund) throw new Error("refund down");
    this.refunds.push(`${orderId}:${idempotencyKey}`);
    const index = this.charges.findIndex(
      (charge) => charge.orderId === orderId && charge.idempotencyKey === idempotencyKey,
    );
    if (index >= 0) this.charges.splice(index, 1);
  }
}
