import type { Order } from "../domain/order";
import type { Result } from "../application/result";
import type { CreateOrderInput } from "../application/createOrder";
import type { PayOrderInput } from "../application/payOrder";

export type HttpResponse = {
  status: number;
  body: unknown;
};

type HttpDeps = {
  create(input: CreateOrderInput): Promise<Result<Order>>;
  get(orderId: string): Promise<Result<Order>>;
  list(status?: string): Promise<Result<Order[]>>;
  pay(input: PayOrderInput): Promise<Result<Order>>;
  cancel(orderId: string): Promise<Result<Order>>;
};

export function createHttp(deps: HttpDeps) {
  return {
    async create(body: unknown): Promise<HttpResponse> {
      if (!isRecord(body)) return malformed();
      const items = normalizeItems(body.items);
      if (!items.ok) return items.response;
      const id = optionalString(body.id);
      const result = await deps.create({ id, items: items.value });
      return respond(result, 201);
    },

    async get(orderId: string): Promise<HttpResponse> {
      return respond(await deps.get(orderId), 200);
    },

    async list(query: { status?: string }): Promise<HttpResponse> {
      return respond(await deps.list(query.status), 200);
    },

    async pay(orderId: string, body: unknown): Promise<HttpResponse> {
      if (!isRecord(body)) return malformed();
      const amountCents = parseAmount(body);
      const idempotencyKey = optionalString(body.idempotencyKey);
      if (amountCents === null || !idempotencyKey) {
        return malformed("Le montant et la clé d'idempotence sont requis.");
      }
      const result = await deps.pay({ orderId, amountCents, idempotencyKey });
      return respond(result, 200);
    },

    async cancel(orderId: string): Promise<HttpResponse> {
      return respond(await deps.cancel(orderId), 200);
    },
  };
}

function respond(result: Result<unknown>, success: number): HttpResponse {
  if (result.ok) return { status: success, body: result.value };
  return {
    status: statusFor(result.error.code),
    body: { error: result.error },
  };
}

function statusFor(code: string): number {
  if (code === "NOT_FOUND") return 404;
  if (code === "PERSISTENCE_FAILED" || code === "POSTGRES_NOT_CONFIGURED") return 503;
  if (code === "PAYMENT_UNAVAILABLE" || code === "STRIPE_NOT_CONFIGURED") return 502;
  if (code === "MALFORMED") return 400;
  return 422;
}

function malformed(message = "Le corps de la requête est illisible."): HttpResponse {
  return { status: 400, body: { error: { code: "MALFORMED", message } } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function normalizeItems(
  value: unknown,
): { ok: true; value: unknown[] } | { ok: false; response: HttpResponse } {
  if (!Array.isArray(value)) return { ok: false, response: malformed("La liste de produits est requise.") };
  const items = value.map((item) => {
    if (!isRecord(item)) return item;
    const quantity = asNumber(item.quantity);
    const unitPriceCents = asNumber(item.unitPriceCents);
    return {
      productId: item.productId,
      quantity: quantity ?? item.quantity,
      unitPriceCents: unitPriceCents ?? item.unitPriceCents,
    };
  });
  return { ok: true, value: items };
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

function parseAmount(body: Record<string, unknown>): number | null {
  if (typeof body.amountCents === "number" && Number.isInteger(body.amountCents)) {
    return body.amountCents;
  }
  if (typeof body.amountCents === "string" && /^\d+$/.test(body.amountCents.trim())) {
    return Number(body.amountCents.trim());
  }
  if (typeof body.amount === "number" && Number.isFinite(body.amount)) {
    return dollarsToCents(String(body.amount));
  }
  if (typeof body.amount === "string") return dollarsToCents(body.amount);
  return null;
}

export function dollarsToCents(input: string): number | null {
  const cleaned = input.replace(/\s|\$/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}
