"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getColour, getProduct, type ColourId, type ProductId } from "@/lib/products";
import { MIN_SUITS_PER_LINE } from "@/lib/site";

export interface QuoteItem {
  id: string;
  productId: ProductId;
  colourId: ColourId;
  quantity: number;
}

const STORAGE_KEY = "kazan.quote.v1";
const EMPTY: readonly QuoteItem[] = [];

let cache: readonly QuoteItem[] = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function readStorage(): readonly QuoteItem[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const items: QuoteItem[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const { id, productId, colourId, quantity } = entry as Record<string, unknown>;
      if (
        typeof id === "string" &&
        typeof productId === "string" &&
        typeof colourId === "string" &&
        typeof quantity === "number" &&
        getColour(productId, colourId)
      ) {
        items.push({ id, productId: productId as ProductId, colourId: colourId as ColourId, quantity });
      }
    }
    return items;
  } catch {
    return EMPTY;
  }
}

function commit(next: readonly QuoteItem[]) {
  cache = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable (private mode) — state still works in memory */
  }
  listeners.forEach((listener) => listener());
}

const store = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): readonly QuoteItem[] {
    if (!hydrated && typeof window !== "undefined") {
      cache = readStorage();
      hydrated = true;
    }
    return cache;
  },
  getServerSnapshot(): readonly QuoteItem[] {
    return EMPTY;
  },
};

/**
 * Shared "B2B quote" list. Backed by sessionStorage so it survives the full page
 * navigation that happens when the visitor switches language.
 */
export function useQuote() {
  const items = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  const add = useCallback((productId: ProductId, colourId: ColourId) => {
    const current = store.getSnapshot();
    const existing = current.find((i) => i.productId === productId && i.colourId === colourId);
    if (existing) return;
    commit([
      ...current,
      { id: crypto.randomUUID(), productId, colourId, quantity: MIN_SUITS_PER_LINE },
    ]);
  }, []);

  const update = useCallback((id: string, patch: Partial<Omit<QuoteItem, "id">>) => {
    commit(
      store.getSnapshot().map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch };
        // keep colour valid when the collection changes
        if (patch.productId && !getColour(next.productId, next.colourId)) {
          const first = getProduct(next.productId)?.colours[0]?.id;
          if (first) next.colourId = first;
        }
        return next;
      }),
    );
  }, []);

  const remove = useCallback((id: string) => {
    commit(store.getSnapshot().filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => commit(EMPTY), []);

  const has = useCallback(
    (productId: ProductId, colourId: ColourId) =>
      items.some((i) => i.productId === productId && i.colourId === colourId),
    [items],
  );

  return { items, add, update, remove, clear, has };
}
