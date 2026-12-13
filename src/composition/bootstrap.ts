import { cancelOrder } from "../application/cancelOrder";
import { createOrder, type CreateOrderInput } from "../application/createOrder";
import { getOrder } from "../application/getOrder";
import { listOrders } from "../application/listOrders";
import { payOrder, type PayOrderInput } from "../application/payOrder";
import type { OrderIds, OrderRepository, PaymentGateway } from "../application/ports";
import { createHttp } from "../adapters/orderHttp";
import { FakePaymentGateway } from "../adapters/fakePaymentGateway";
import { MemoryOrderRepository } from "../adapters/memoryOrderRepository";
import { PostgresOrderRepository } from "../adapters/postgresOrderRepository";
import { StripePaymentGateway } from "../adapters/stripePaymentGateway";
import { SystemOrderIds } from "../adapters/systemOrderIds";

export type BootstrapOptions = {
  repository?: OrderRepository;
  payments?: PaymentGateway;
  ids?: OrderIds;
};

export function bootstrap(options: BootstrapOptions = {}) {
  const orders = options.repository ?? new MemoryOrderRepository();
  const payments = options.payments ?? new FakePaymentGateway();
  const ids = options.ids ?? new SystemOrderIds();

  const create = (input: CreateOrderInput) => createOrder({ orders, ids }, input);
  const get = (orderId: string) => getOrder({ orders }, orderId);
  const list = (status?: string) => listOrders({ orders }, status);
  const pay = (input: PayOrderInput) => payOrder({ orders, payments }, input);
  const cancel = (orderId: string) => cancelOrder({ orders }, orderId);

  return {
    orders,
    payments,
    create,
    get,
    list,
    pay,
    cancel,
    http: createHttp({ create, get, list, pay, cancel }),
  };
}

export function bootstrapFromEnv(env: Record<string, string | undefined> = process.env) {
  const repository =
    env.ORDER_REPOSITORY === "postgres"
      ? new PostgresOrderRepository(env.DATABASE_URL ?? "")
      : new MemoryOrderRepository();
  const payments =
    env.PAYMENT_GATEWAY === "stripe"
      ? new StripePaymentGateway(env.STRIPE_SECRET_KEY ?? "")
      : new FakePaymentGateway();
  return bootstrap({ repository, payments });
}
