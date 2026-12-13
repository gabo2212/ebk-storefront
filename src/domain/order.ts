import { DomainError } from "./errors";

export const ORDER_STATUSES = [
  "CREATED",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItem = {
  productId: string;
  quantity: number;
  unitPriceCents: number;
};

export type PaymentRecord = {
  idempotencyKey: string;
  amountCents: number;
  providerRef: string;
};

export type Order = {
  id: string;
  items: readonly OrderItem[];
  status: OrderStatus;
  payment?: PaymentRecord;
};

const SETTLED: readonly OrderStatus[] = ["PAID", "SHIPPED", "DELIVERED"];

export function parseStatus(value: string): OrderStatus {
  if (!(ORDER_STATUSES as readonly string[]).includes(value)) {
    throw new DomainError("UNKNOWN_STATUS", "L'état demandé n'existe pas.");
  }
  return value as OrderStatus;
}

export function totalCents(items: readonly OrderItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
}

export function copyOrder(order: Order): Order {
  return {
    id: order.id,
    status: order.status,
    items: order.items.map((item) => ({ ...item })),
    payment: order.payment ? { ...order.payment } : undefined,
  };
}

export function validateItems(items: unknown): OrderItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new DomainError(
      "EMPTY_ORDER",
      "Une commande doit contenir au moins un produit.",
    );
  }
  return items.map((item, index) => validateItem(item, index));
}

export function buildNewOrder(input: { id: string; items: unknown }): Order {
  const id = requiredId(input.id);
  return { id, items: validateItems(input.items), status: "CREATED" };
}

export function rehydrate(snapshot: {
  id: string;
  status: string;
  items: unknown;
  payment?: PaymentRecord;
}): Order {
  const status = parseStatus(snapshot.status);
  const items = validateItems(snapshot.items);
  const id = requiredId(snapshot.id);
  if (SETTLED.includes(status) && !snapshot.payment?.idempotencyKey) {
    throw new DomainError(
      "INVARIANT",
      "Une commande payée doit conserver sa clé de paiement.",
    );
  }
  return {
    id,
    status,
    items,
    payment: snapshot.payment ? { ...snapshot.payment } : undefined,
  };
}

export function assertPayable(order: Order, amountCents: number, idempotencyKey: string): void {
  if (order.status === "CANCELLED") {
    throw new DomainError(
      "CANCELLED_IMMUTABLE",
      "Une commande annulée ne peut plus être payée ni modifiée.",
    );
  }
  if (order.status !== "CREATED") {
    throw new DomainError("NOT_PAYABLE", "Seule une commande CREATED peut être payée.");
  }
  if (!idempotencyKey.trim()) {
    throw new DomainError("IDEMPOTENCY_KEY", "Une clé d'idempotence est requise.");
  }
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    throw new DomainError("AMOUNT", "Le montant doit être un entier de centimes strictement positif.");
  }
  if (amountCents !== totalCents(order.items)) {
    throw new DomainError(
      "AMOUNT_MISMATCH",
      "Le montant ne correspond pas au total de la commande.",
    );
  }
}

export function markPaid(order: Order, payment: PaymentRecord): Order {
  assertPayable(order, payment.amountCents, payment.idempotencyKey);
  if (!payment.providerRef.trim()) {
    throw new DomainError("PAYMENT_REF", "La référence du paiement est requise.");
  }
  return {
    id: order.id,
    status: "PAID",
    items: order.items.map((item) => ({ ...item })),
    payment: {
      idempotencyKey: payment.idempotencyKey.trim(),
      amountCents: payment.amountCents,
      providerRef: payment.providerRef,
    },
  };
}

export function cancelOrder(order: Order): Order {
  if (order.status === "CANCELLED") {
    throw new DomainError(
      "CANCELLED_IMMUTABLE",
      "Une commande annulée ne peut plus être payée ni modifiée.",
    );
  }
  if (order.status === "PAID" || order.status === "SHIPPED" || order.status === "DELIVERED") {
    throw new DomainError(
      "NOT_CANCELLABLE",
      "Une commande PAID, SHIPPED ou DELIVERED ne peut plus être annulée.",
    );
  }
  if (order.status !== "CREATED") {
    throw new DomainError("UNKNOWN_STATUS", "L'état demandé n'existe pas.");
  }
  return {
    id: order.id,
    status: "CANCELLED",
    items: order.items.map((item) => ({ ...item })),
  };
}

export function replaceItems(order: Order, items: unknown): Order {
  if (order.status === "CANCELLED") {
    throw new DomainError(
      "CANCELLED_IMMUTABLE",
      "Une commande annulée ne peut plus être payée ni modifiée.",
    );
  }
  if (order.status !== "CREATED") {
    throw new DomainError("NOT_MODIFIABLE", "Seule une commande CREATED peut être modifiée.");
  }
  return {
    id: order.id,
    status: order.status,
    items: validateItems(items),
    payment: order.payment ? { ...order.payment } : undefined,
  };
}

function requiredId(id: string): string {
  if (typeof id !== "string" || id.trim() === "") {
    throw new DomainError("ID", "La commande doit avoir un identifiant.");
  }
  return id.trim();
}

function validateItem(raw: unknown, index: number): OrderItem {
  if (typeof raw !== "object" || raw === null) {
    throw new DomainError("EMPTY_ORDER", "Une commande doit contenir au moins un produit.");
  }
  const item = raw as Record<string, unknown>;
  if (typeof item.productId !== "string" || item.productId.trim() === "") {
    throw new DomainError("PRODUCT", `Le produit ${index + 1} doit avoir un identifiant.`);
  }
  if (typeof item.quantity !== "number" || !Number.isInteger(item.quantity) || item.quantity <= 0) {
    throw new DomainError("QUANTITY", "La quantité doit être un entier strictement positif.");
  }
  if (
    typeof item.unitPriceCents !== "number" ||
    !Number.isInteger(item.unitPriceCents) ||
    item.unitPriceCents < 0
  ) {
    throw new DomainError(
      "PRICE",
      "Le prix unitaire doit être un nombre entier de centimes, positif ou nul.",
    );
  }
  return {
    productId: item.productId.trim(),
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
  };
}
