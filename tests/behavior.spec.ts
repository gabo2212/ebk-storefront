import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cancelOrder as cancelUseCase } from "../src/application/cancelOrder";
import { listOrders } from "../src/application/listOrders";
import { payOrder } from "../src/application/payOrder";
import { FailingOrderRepository } from "../src/adapters/failingOrderRepository";
import { FakePaymentGateway } from "../src/adapters/fakePaymentGateway";
import { MemoryOrderRepository } from "../src/adapters/memoryOrderRepository";
import { dollarsToCents } from "../src/adapters/orderHttp";
import { bootstrap, bootstrapFromEnv } from "../src/composition/bootstrap";
import { DomainError } from "../src/domain/errors";
import {
  buildNewOrder,
  cancelOrder,
  parseStatus,
  rehydrate,
  replaceItems,
} from "../src/domain/order";

const item = { productId: "sku-1", quantity: 1, unitPriceCents: 8990 };

describe("règles de domaine", () => {
  it("crée une commande avec au moins un produit", () => {
    const order = buildNewOrder({ id: "ORD-1", items: [item] });
    expect(order.status).toBe("CREATED");
    expect(order.items).toHaveLength(1);
  });

  it("refuse une commande sans produit", () => {
    expect(() => buildNewOrder({ id: "ORD-1", items: [] })).toThrow(DomainError);
  });

  it("refuse une quantité nulle", () => {
    expect(() =>
      buildNewOrder({ id: "ORD-1", items: [{ ...item, quantity: 0 }] }),
    ).toThrow(/strictement positif/);
  });

  it("refuse une quantité négative", () => {
    expect(() =>
      buildNewOrder({ id: "ORD-1", items: [{ ...item, quantity: -2 }] }),
    ).toThrow(DomainError);
  });

  it("refuse un état inconnu", () => {
    expect(() => parseStatus("RETURNED")).toThrow(/n'existe pas/);
  });

  it("refuse d'annuler une commande PAID", () => {
    const paid = rehydrate({
      id: "ORD-2",
      status: "PAID",
      items: [item],
      payment: { idempotencyKey: "k", amountCents: 8990, providerRef: "p" },
    });
    expect(() => cancelOrder(paid)).toThrow(/ne peut plus être annulée/);
  });

  it("refuse d'annuler une commande SHIPPED ou DELIVERED", () => {
    for (const status of ["SHIPPED", "DELIVERED"] as const) {
      const order = rehydrate({
        id: "ORD-3",
        status,
        items: [item],
        payment: { idempotencyKey: "k", amountCents: 8990, providerRef: "p" },
      });
      expect(() => cancelOrder(order)).toThrow(DomainError);
    }
  });

  it("interdit de modifier une commande CANCELLED", () => {
    const cancelled = cancelOrder(buildNewOrder({ id: "ORD-4", items: [item] }));
    expect(() => replaceItems(cancelled, [item])).toThrow(/ne peut plus être payée ni modifiée/);
    expect(() => cancelOrder(cancelled)).toThrow(DomainError);
  });
});

describe("cas d'utilisation", () => {
  it("réussit avec l'adaptateur mémoire", async () => {
    const app = bootstrap();
    const created = await app.create({ id: "ORD-7", items: [{ ...item, unitPriceCents: 2500 }, { ...item, productId: "sku-2", quantity: 2, unitPriceCents: 1000 }] });
    expect(created.ok).toBe(true);
    const found = await app.get("ORD-7");
    expect(found.ok && found.value.status).toBe("CREATED");
    const paid = await app.pay({ orderId: "ORD-7", amountCents: 4500, idempotencyKey: "pay-7" });
    expect(paid.ok && paid.value.status).toBe("PAID");
    const listed = await app.list("PAID");
    expect(listed.ok && listed.value.map((order) => order.id)).toEqual(["ORD-7"]);
    const other = await app.create({ id: "ORD-8", items: [item] });
    expect(other.ok).toBe(true);
    const cancelled = await app.cancel("ORD-8");
    expect(cancelled.ok && cancelled.value.status).toBe("CANCELLED");
  });

  it("refuse de payer une commande qui n'est pas CREATED", async () => {
    const payments = new FakePaymentGateway();
    const app = bootstrap({ payments });
    await app.create({ id: "ORD-5", items: [item] });
    await app.pay({ orderId: "ORD-5", amountCents: 8990, idempotencyKey: "once" });
    const again = await app.pay({ orderId: "ORD-5", amountCents: 8990, idempotencyKey: "twice" });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.error.code).toBe("NOT_PAYABLE");
    expect(payments.charges).toHaveLength(1);
  });

  it("traite un paiement idempotent avec la même clé", async () => {
    const payments = new FakePaymentGateway();
    const app = bootstrap({ payments });
    await app.create({ id: "ORD-6", items: [item] });
    const first = await app.pay({ orderId: "ORD-6", amountCents: 8990, idempotencyKey: "same" });
    const second = await app.pay({ orderId: "ORD-6", amountCents: 8990, idempotencyKey: "same" });
    expect(first.ok && second.ok).toBe(true);
    expect(payments.charges).toHaveLength(1);
    if (second.ok) expect(second.value.status).toBe("PAID");
  });

  it("refuse de payer une commande CANCELLED", async () => {
    const app = bootstrap();
    await app.create({ id: "ORD-10", items: [item] });
    await app.cancel("ORD-10");
    const paid = await app.pay({ orderId: "ORD-10", amountCents: 8990, idempotencyKey: "nope" });
    expect(paid.ok).toBe(false);
    if (!paid.ok) expect(paid.error.code).toBe("CANCELLED_IMMUTABLE");
  });

  it("répond de façon contrôlée si la persistance échoue", async () => {
    const inner = new MemoryOrderRepository();
    const payments = new FakePaymentGateway();
    const app = bootstrap({
      repository: new FailingOrderRepository(inner, "save"),
      payments,
    });
    await inner.save(buildNewOrder({ id: "ORD-11", items: [item] }));
    const paid = await payOrder(
      { orders: app.orders, payments },
      { orderId: "ORD-11", amountCents: 8990, idempotencyKey: "fail-save" },
    );
    expect(paid.ok).toBe(false);
    if (!paid.ok) expect(paid.error.code).toBe("PERSISTENCE_FAILED");
    expect(payments.refunds).toEqual(["ORD-11:fail-save"]);
    const stored = await inner.get("ORD-11");
    expect(stored?.status).toBe("CREATED");
  });

  it("ne change pas la commande si le paiement est indisponible", async () => {
    const payments = new FakePaymentGateway();
    payments.failCharge = true;
    const app = bootstrap({ payments });
    await app.create({ id: "ORD-12", items: [item] });
    const paid = await app.pay({ orderId: "ORD-12", amountCents: 8990, idempotencyKey: "down" });
    expect(paid.ok).toBe(false);
    if (!paid.ok) expect(paid.error.code).toBe("PAYMENT_UNAVAILABLE");
    const stored = await app.get("ORD-12");
    expect(stored.ok && stored.value.status).toBe("CREATED");
  });

  it("refuse un état inconnu à la liste", async () => {
    const result = await listOrders({ orders: new MemoryOrderRepository() }, "ARCHIVED");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("UNKNOWN_STATUS");
  });

  it("paie ORD-1042 pour 89,90 $ via l'adaptateur d'entrée", async () => {
    const app = bootstrap();
    const created = await app.http.create({
      id: "ORD-1042",
      items: [{ productId: "sku-1", quantity: "1", unitPriceCents: "8990" }],
    });
    expect(created.status).toBe(201);
    expect(dollarsToCents("89,90 $")).toBe(8990);
    const paid = await app.http.pay("ORD-1042", {
      amount: "89,90 $",
      idempotencyKey: "pay-1042",
    });
    expect(paid.status).toBe(200);
    expect(paid.body).toMatchObject({ id: "ORD-1042", status: "PAID" });
    const replay = await app.http.pay("ORD-1042", {
      amount: "89,90 $",
      idempotencyKey: "pay-1042",
    });
    expect(replay.status).toBe(200);
    const cancelled = await app.http.cancel("ORD-1042");
    expect(cancelled.status).toBe(422);
  });

  it("refuse d'annuler via le cas d'utilisation lorsque la commande est PAID", async () => {
    const orders = new MemoryOrderRepository();
    await orders.save(buildNewOrder({ id: "ORD-13", items: [item] }));
    await payOrder(
      { orders, payments: new FakePaymentGateway() },
      { orderId: "ORD-13", amountCents: 8990, idempotencyKey: "k" },
    );
    const cancelled = await cancelUseCase({ orders }, "ORD-13");
    expect(cancelled.ok).toBe(false);
    if (!cancelled.ok) expect(cancelled.error.code).toBe("NOT_CANCELLABLE");
  });
});

describe("remplacement d'adaptateur", () => {
  it("retourne une erreur contrôlée avec PostgreSQL sans modifier le domaine", async () => {
    const app = bootstrapFromEnv({
      ORDER_REPOSITORY: "postgres",
      DATABASE_URL: "postgres://local/boutique",
    });
    const result = await app.get("ORD-1");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("PERSISTENCE_FAILED");
  });

  it("retourne une erreur contrôlée avec Stripe et laisse la commande CREATED", async () => {
    const app = bootstrapFromEnv({
      PAYMENT_GATEWAY: "stripe",
      STRIPE_SECRET_KEY: "sk_test_placeholder",
    });
    await app.create({ id: "ORD-14", items: [item] });
    const paid = await app.pay({ orderId: "ORD-14", amountCents: 8990, idempotencyKey: "stripe" });
    expect(paid.ok).toBe(false);
    if (!paid.ok) expect(paid.error.code).toBe("PAYMENT_UNAVAILABLE");
    const stored = await app.get("ORD-14");
    expect(stored.ok && stored.value.status).toBe("CREATED");
  });
});

describe("frontières d'architecture", () => {
  it("isole le domaine et les cas d'utilisation des technologies", () => {
    const files = [...walk("src/domain"), ...walk("src/application")];
    const forbidden = /react|express|fastify|sqlalchemy|fastapi|flask|stripe|postgres|from ["']pg["']|adapters\//i;
    for (const file of files) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(forbidden);
    }
  });

  it("choisit les adaptateurs concrets uniquement dans la composition", () => {
    const inner = [...walk("src/domain"), ...walk("src/application")].map((file) => readFileSync(file, "utf8")).join("\n");
    expect(inner).not.toMatch(/MemoryOrderRepository|FakePaymentGateway|PostgresOrderRepository|StripePaymentGateway/);
    const composition = readFileSync("src/composition/bootstrap.ts", "utf8");
    expect(composition).toMatch(/MemoryOrderRepository/);
    expect(composition).toMatch(/PostgresOrderRepository/);
    expect(composition).toMatch(/FakePaymentGateway/);
    expect(composition).toMatch(/StripePaymentGateway/);
  });
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
