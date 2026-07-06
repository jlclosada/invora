<script setup lang="ts">
import { useCatalogStore } from '@/stores/catalog';
import type { CatalogItem, InvoiceDocument, LineItem } from '@/types';
import {
  centsToDecimal,
  formatMoney,
  parseAmountToCents,
} from '@/utils/currency';
import { lineNetCents } from '@/utils/totals';
import { BookmarkPlus, GripVertical, Plus, Trash2 } from 'lucide-vue-next';
import { ref } from 'vue';
import { toast } from 'vue-sonner';

const props = defineProps<{ doc: InvoiceDocument }>();
const emit = defineEmits<{ add: []; remove: [id: string] }>();

const catalog = useCatalogStore();
/** Id of the line whose autocomplete dropdown is open. */
const activeSuggestId = ref<string | null>(null);
const suggestions = ref<CatalogItem[]>([]);

function onDescInput(item: LineItem) {
  suggestions.value = catalog.search(item.description);
  activeSuggestId.value = suggestions.value.length ? item.id : null;
}

function onDescFocus(item: LineItem) {
  suggestions.value = catalog.search(item.description);
  if (suggestions.value.length) activeSuggestId.value = item.id;
}

function closeSuggest() {
  // Delay so a click on a suggestion registers before blur closes it.
  setTimeout(() => (activeSuggestId.value = null), 120);
}

function applySuggestion(item: LineItem, product: CatalogItem) {
  item.description = product.description;
  item.unitPriceCents = product.unitPriceCents;
  item.taxRate = product.taxRate;
  activeSuggestId.value = null;
}

function saveToCatalog(item: LineItem) {
  const saved = catalog.saveFromLine(item);
  if (saved) toast.success(`"${saved.description}" guardado en tu catálogo`);
  else toast.error('Escribe la descripción del concepto primero');
}

function updatePrice(itemId: string, value: string) {
  const item = props.doc.items.find((i) => i.id === itemId);
  if (item) item.unitPriceCents = parseAmountToCents(value);
}

function lineTotal(itemId: string) {
  const item = props.doc.items.find((i) => i.id === itemId);
  return item ? formatMoney(lineNetCents(item), props.doc.currency) : '';
}
</script>

<template>
  <div>
    <!-- Column headers (desktop) -->
    <div
      class="hidden grid-cols-[1fr_5rem_7rem_4.5rem_4.5rem_6rem_2rem] gap-3 px-1 pb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-400 md:grid"
    >
      <span>Concepto</span>
      <span class="text-center">Cant.</span>
      <span class="text-right">Precio</span>
      <span class="text-center">IVA %</span>
      <span class="text-center">Desc. %</span>
      <span class="text-right">Importe</span>
      <span></span>
    </div>

    <div class="space-y-2">
      <div
        v-for="item in doc.items"
        :key="item.id"
        class="group grid grid-cols-2 items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3 transition hover:border-ink-200 hover:shadow-soft md:grid-cols-[1fr_5rem_7rem_4.5rem_4.5rem_6rem_2rem] md:border-transparent md:p-2 md:hover:border-ink-100"
      >
        <div class="col-span-2 flex items-center gap-2 md:col-span-1">
          <GripVertical
            :size="15"
            class="hidden shrink-0 text-ink-200 md:block"
          />
          <div class="relative flex-1">
            <input
              v-model="item.description"
              class="input !border-transparent !bg-ink-50/60 font-medium focus:!bg-white md:!bg-transparent"
              placeholder="Descripción del concepto"
              autocomplete="off"
              @input="onDescInput(item)"
              @focus="onDescFocus(item)"
              @blur="closeSuggest"
            />
            <!-- Catalog autocomplete -->
            <Transition name="pop">
              <ul
                v-if="activeSuggestId === item.id && suggestions.length"
                class="absolute left-0 top-full z-30 mt-1 w-full min-w-[16rem] overflow-hidden rounded-xl border border-ink-100 bg-white py-1 shadow-float"
              >
                <li v-for="p in suggestions" :key="p.id">
                  <button
                    type="button"
                    class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm transition hover:bg-ink-50"
                    @mousedown.prevent="applySuggestion(item, p)"
                  >
                    <span class="min-w-0 truncate font-medium text-ink-800">{{
                      p.description
                    }}</span>
                    <span class="shrink-0 text-xs text-ink-400">{{
                      formatMoney(p.unitPriceCents, doc.currency)
                    }}</span>
                  </button>
                </li>
              </ul>
            </Transition>
          </div>
          <button
            class="btn-ghost hidden shrink-0 !px-2 text-ink-300 hover:!text-brand-600 md:block"
            title="Guardar en catálogo"
            @click="saveToCatalog(item)"
          >
            <BookmarkPlus :size="16" />
          </button>
        </div>

        <div>
          <label class="label md:hidden">Cantidad</label>
          <input
            v-model.number="item.quantity"
            type="number"
            min="0"
            step="0.5"
            class="input text-center"
          />
        </div>

        <div>
          <label class="label md:hidden">Precio</label>
          <input
            :value="centsToDecimal(item.unitPriceCents)"
            type="number"
            min="0"
            step="0.01"
            class="input text-right"
            @input="
              updatePrice(item.id, ($event.target as HTMLInputElement).value)
            "
          />
        </div>

        <div>
          <label class="label md:hidden">IVA %</label>
          <input
            v-model.number="item.taxRate"
            type="number"
            min="0"
            max="100"
            class="input text-center"
          />
        </div>

        <div>
          <label class="label md:hidden">Descuento %</label>
          <input
            v-model.number="item.discountRate"
            type="number"
            min="0"
            max="100"
            class="input text-center"
          />
        </div>

        <div
          class="col-span-2 flex items-center justify-between md:col-span-1 md:justify-end"
        >
          <span class="text-xs text-ink-400 md:hidden">Importe</span>
          <span class="font-semibold tabular-nums text-ink-900">{{
            lineTotal(item.id)
          }}</span>
        </div>

        <div class="col-span-2 flex justify-end md:col-span-1">
          <button
            class="btn-ghost !px-2 text-ink-300 hover:!text-rose-500"
            title="Eliminar línea"
            @click="emit('remove', item.id)"
          >
            <Trash2 :size="16" />
          </button>
        </div>
      </div>
    </div>

    <button
      class="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-ink-200 py-3 text-sm font-semibold text-ink-500 transition hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-600"
      @click="emit('add')"
    >
      <Plus :size="16" /> Añadir concepto
    </button>
  </div>
</template>

<style scoped>
.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.14s ease,
    transform 0.14s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
