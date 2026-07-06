import type { CatalogItem, LineItem } from '@/types';
import { uid } from '@/utils/factory';
import { defineStore } from 'pinia';
import { computed, ref, watch } from 'vue';

const STORAGE = 'invora:catalog';

function load(): CatalogItem[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) return JSON.parse(raw) as CatalogItem[];
  } catch {
    /* ignore */
  }
  return [];
}

/**
 * Reusable products/services. Saving a concept once lets the user autocomplete
 * it on any future document instead of retyping description + price + tax.
 */
export const useCatalogStore = defineStore('catalog', () => {
  const items = ref<CatalogItem[]>(load());

  watch(
    items,
    () => localStorage.setItem(STORAGE, JSON.stringify(items.value)),
    { deep: true },
  );

  const sorted = computed(() =>
    [...items.value].sort((a, b) => a.description.localeCompare(b.description)),
  );

  /** Fuzzy-ish contains search over the description. */
  function search(query: string): CatalogItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return sorted.value.slice(0, 6);
    return sorted.value
      .filter((i) => i.description.toLowerCase().includes(q))
      .slice(0, 6);
  }

  /** Upsert a catalog product from a document line item. */
  function saveFromLine(line: LineItem): CatalogItem | null {
    if (!line.description.trim()) return null;
    const match = items.value.find(
      (i) =>
        i.description.trim().toLowerCase() ===
        line.description.trim().toLowerCase(),
    );
    if (match) {
      match.unitPriceCents = line.unitPriceCents;
      match.taxRate = line.taxRate;
      return match;
    }
    const product: CatalogItem = {
      id: uid(),
      description: line.description.trim(),
      unitPriceCents: line.unitPriceCents,
      taxRate: line.taxRate,
      createdAt: Date.now(),
    };
    items.value.unshift(product);
    return product;
  }

  function remove(id: string) {
    const idx = items.value.findIndex((i) => i.id === id);
    if (idx !== -1) items.value.splice(idx, 1);
  }

  /** Create or update a product managed manually from the catalog UI. */
  function upsert(input: {
    id?: string;
    description: string;
    unitPriceCents: number;
    taxRate: number;
  }): CatalogItem | null {
    if (!input.description.trim()) return null;
    if (input.id) {
      const existing = items.value.find((i) => i.id === input.id);
      if (existing) {
        existing.description = input.description.trim();
        existing.unitPriceCents = input.unitPriceCents;
        existing.taxRate = input.taxRate;
        return existing;
      }
    }
    const product: CatalogItem = {
      id: uid(),
      description: input.description.trim(),
      unitPriceCents: input.unitPriceCents,
      taxRate: input.taxRate,
      createdAt: Date.now(),
    };
    items.value.unshift(product);
    return product;
  }

  return { items, sorted, search, saveFromLine, remove, upsert };
});
