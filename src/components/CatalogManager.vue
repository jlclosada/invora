<script setup lang="ts">
import { useCatalogStore } from '@/stores/catalog';
import type { CatalogItem, Currency } from '@/types';
import {
  centsToDecimal,
  formatMoney,
  parseAmountToCents,
} from '@/utils/currency';
import { Check, Package, Pencil, Plus, Trash2, X } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { toast } from 'vue-sonner';

const props = defineProps<{ currency: Currency }>();
const catalog = useCatalogStore();

const editingId = ref<string | null>(null);
const draft = reactive({ description: '', price: 0, taxRate: 21 });

function startNew() {
  editingId.value = 'new';
  draft.description = '';
  draft.price = 0;
  draft.taxRate = 21;
}

function startEdit(item: CatalogItem) {
  editingId.value = item.id;
  draft.description = item.description;
  draft.price = centsToDecimal(item.unitPriceCents);
  draft.taxRate = item.taxRate;
}

function cancel() {
  editingId.value = null;
}

function save() {
  const saved = catalog.upsert({
    id: editingId.value === 'new' ? undefined : (editingId.value ?? undefined),
    description: draft.description,
    unitPriceCents: parseAmountToCents(draft.price),
    taxRate: draft.taxRate,
  });
  if (!saved) {
    toast.error('Escribe una descripción');
    return;
  }
  toast.success('Producto guardado');
  editingId.value = null;
}

function remove(item: CatalogItem) {
  catalog.remove(item.id);
  toast('Producto eliminado', { description: item.description });
}

function money(cents: number) {
  return formatMoney(cents, props.currency);
}
</script>

<template>
  <div class="card p-6">
    <div class="flex items-center justify-between">
      <h2 class="flex items-center gap-1.5 text-sm font-bold text-ink-800">
        <Package :size="14" /> Catálogo de productos
      </h2>
      <button
        v-if="editingId !== 'new'"
        class="btn-outline !py-1.5 text-xs"
        @click="startNew"
      >
        <Plus :size="14" /> Nuevo
      </button>
    </div>
    <p class="mt-1 text-xs text-ink-400">
      Guarda tus servicios frecuentes para autocompletarlos al facturar.
    </p>

    <!-- New product form -->
    <div
      v-if="editingId === 'new'"
      class="mt-4 grid gap-2 rounded-2xl border border-brand-100 bg-brand-50/40 p-3 sm:grid-cols-[1fr_7rem_5rem_auto]"
    >
      <input
        v-model="draft.description"
        class="input"
        placeholder="Descripción del servicio"
      />
      <input
        v-model.number="draft.price"
        type="number"
        min="0"
        step="0.01"
        class="input text-right"
        placeholder="Precio"
      />
      <input
        v-model.number="draft.taxRate"
        type="number"
        min="0"
        max="100"
        class="input text-center"
        placeholder="IVA"
      />
      <div class="flex items-center gap-1">
        <button class="btn-brand !px-3 !py-2" @click="save">
          <Check :size="15" />
        </button>
        <button class="btn-ghost !px-2 text-ink-400" @click="cancel">
          <X :size="15" />
        </button>
      </div>
    </div>

    <!-- List -->
    <ul v-if="catalog.sorted.length" class="mt-4 space-y-1.5">
      <li
        v-for="item in catalog.sorted"
        :key="item.id"
        class="rounded-2xl border border-ink-100 bg-white transition hover:border-ink-200"
      >
        <!-- Edit row -->
        <div
          v-if="editingId === item.id"
          class="grid gap-2 p-3 sm:grid-cols-[1fr_7rem_5rem_auto]"
        >
          <input v-model="draft.description" class="input" />
          <input
            v-model.number="draft.price"
            type="number"
            min="0"
            step="0.01"
            class="input text-right"
          />
          <input
            v-model.number="draft.taxRate"
            type="number"
            min="0"
            max="100"
            class="input text-center"
          />
          <div class="flex items-center gap-1">
            <button class="btn-brand !px-3 !py-2" @click="save">
              <Check :size="15" />
            </button>
            <button class="btn-ghost !px-2 text-ink-400" @click="cancel">
              <X :size="15" />
            </button>
          </div>
        </div>

        <!-- Display row -->
        <div v-else class="group flex items-center gap-3 p-3">
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-ink-800">
              {{ item.description }}
            </p>
            <p class="text-xs text-ink-400">IVA {{ item.taxRate }}%</p>
          </div>
          <span class="text-sm font-semibold tabular-nums text-ink-900">{{
            money(item.unitPriceCents)
          }}</span>
          <button
            class="btn-ghost !px-2 text-ink-300 hover:!text-brand-600"
            title="Editar"
            @click="startEdit(item)"
          >
            <Pencil :size="15" />
          </button>
          <button
            class="btn-ghost !px-2 text-ink-300 hover:!text-rose-500"
            title="Eliminar"
            @click="remove(item)"
          >
            <Trash2 :size="15" />
          </button>
        </div>
      </li>
    </ul>

    <p
      v-else-if="editingId !== 'new'"
      class="mt-4 rounded-2xl border border-dashed border-ink-200 py-6 text-center text-sm text-ink-400"
    >
      Aún no tienes productos guardados.
    </p>
  </div>
</template>
