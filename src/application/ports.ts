import type { Order, OrderStatus } from "../domain/order";

export type ChargeReceipt = {
  orderId: string;
  amountCents: number;
  idempotencyKey: string;
  providerRef: string;
};

export interface OrderRepository {
  get(orderId: string): Promise<Order | null>;
  save(order: Order): Promise<void>;
  list(status?: OrderStatus): Promise<Order[]>;
}

export interface PaymentGateway {
  charge(orderId: string, amountCents: number, idempotencyKey: string): Promise<ChargeReceipt>;
  refund(orderId: string, idempotencyKey: string): Promise<void>;
}

export interface OrderIds {
  next(): string;
}
