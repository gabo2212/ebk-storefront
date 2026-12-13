import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Order } from "../../src/domain/order";
import type { Result } from "../../src/application/result";
import { getStoreApp } from "./client";
import {
  addProduct,
  cartSubtotalCents,
  cartToOrderItems,
  readCart,
  writeCart,
  type CartLine,
} from "./cart";
import type { CatalogProduct } from "../catalog";

type StoreContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotalCents: number;
  add: (product: CatalogProduct, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  createOrderFromCart: () => Promise<Result<Order>>;
  payOrder: (
    orderId: string,
    amountCents: number,
    idempotencyKey: string,
  ) => Promise<Result<Order>>;
  cancelOrder: (orderId: string) => Promise<Result<Order>>;
  getOrder: (orderId: string) => Promise<Result<Order>>;
  listOrders: (status?: string) => Promise<Result<Order[]>>;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => readCart());

  useEffect(() => {
    writeCart(lines);
  }, [lines]);

  const add = useCallback(
    (product: CatalogProduct, quantity = 1) => {
      setLines((current) => addProduct(current, product, quantity));
    },
    [],
  );

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) => {
      if (quantity <= 0) return current.filter((l) => l.productId !== productId);
      return current.map((l) => (l.productId === productId ? { ...l, quantity } : l));
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((current) => current.filter((l) => l.productId !== productId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const api = useMemo(() => getStoreApp(), []);

  const createOrderFromCart = useCallback(async () => {
    const items = cartToOrderItems(lines);
    return api.create({ items });
  }, [api, lines]);

  const payOrder = useCallback(
    (orderId: string, amountCents: number, idempotencyKey: string) =>
      api.pay({ orderId, amountCents, idempotencyKey }),
    [api],
  );

  const cancelOrder = useCallback((orderId: string) => api.cancel(orderId), [api]);
  const getOrder = useCallback((orderId: string) => api.get(orderId), [api]);
  const listOrders = useCallback((status?: string) => api.list(status), [api]);

  const value = useMemo<StoreContextValue>(
    () => ({
      lines,
      itemCount: lines.reduce((n, l) => n + l.quantity, 0),
      subtotalCents: cartSubtotalCents(lines),
      add,
      setQuantity,
      remove,
      clear,
      createOrderFromCart,
      payOrder,
      cancelOrder,
      getOrder,
      listOrders,
    }),
    [
      lines,
      add,
      setQuantity,
      remove,
      clear,
      createOrderFromCart,
      payOrder,
      cancelOrder,
      getOrder,
      listOrders,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}