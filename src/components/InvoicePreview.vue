<script setup lang="ts">
import type { InvoiceDocument } from '@/types';
import { formatMoney } from '@/utils/currency';
import { computeTotals, lineNetCents } from '@/utils/totals';
import { computed } from 'vue';

const props = defineProps<{
  doc: InvoiceDocument;
  watermark?: boolean;
}>();

const totals = computed(() => computeTotals(props.doc));
const accent = computed(() => props.doc.accentColor || '#3366ff');

const kindLabel = computed(() =>
  props.doc.kind === 'invoice' ? 'FACTURA' : 'PRESUPUESTO',
);

function money(cents: number) {
  return formatMoney(cents, props.doc.currency);
}
</script>

<template>
  <div
    class="invoice-page relative mx-auto flex aspect-[1/1.414] w-full max-w-[794px] flex-col bg-white p-10 text-[13px] leading-relaxed text-slate-700 shadow-lg"
    :data-template="doc.template"
  >
    <!-- Watermark (free tier) -->
    <div
      v-if="watermark"
      class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
    >
      <span
        class="rotate-[-30deg] text-6xl font-black uppercase tracking-widest text-slate-900/5"
      >
        Hecho con Invora
      </span>
    </div>

    <!-- Header -->
    <header
      class="flex items-start justify-between border-b pb-6"
      :style="{ borderColor: accent }"
    >
      <div class="flex items-center gap-4">
        <img
          v-if="doc.logoDataUrl"
          :src="doc.logoDataUrl"
          alt="logo"
          class="h-14 w-14 rounded-lg object-contain"
        />
        <div>
          <p class="text-lg font-extrabold text-slate-900">
            {{ doc.from.name || 'Tu empresa' }}
          </p>
          <p class="whitespace-pre-line text-xs text-slate-500">
            {{ doc.from.address }}
          </p>
          <p class="text-xs text-slate-500">{{ doc.from.taxId }}</p>
        </div>
      </div>
      <div class="text-right">
        <h1
          class="text-3xl font-black tracking-tight"
          :style="{ color: accent }"
        >
          {{ kindLabel }}
        </h1>
        <p class="mt-1 font-mono text-sm font-semibold text-slate-700">
          {{ doc.number }}
        </p>
      </div>
    </header>

    <!-- Meta -->
    <section class="mt-6 grid grid-cols-2 gap-8">
      <div>
        <p
          class="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400"
        >
          Facturar a
        </p>
        <p class="font-semibold text-slate-900">
          {{ doc.to.name || 'Cliente' }}
        </p>
        <p class="whitespace-pre-line text-xs text-slate-500">
          {{ doc.to.address }}
        </p>
        <p class="text-xs text-slate-500">{{ doc.to.taxId }}</p>
        <p class="text-xs text-slate-500">{{ doc.to.email }}</p>
      </div>
      <div class="text-right text-xs">
        <div class="flex justify-end gap-2">
          <span class="text-slate-400">Fecha de emisión</span>
          <span class="font-semibold text-slate-700">{{ doc.issueDate }}</span>
        </div>
        <div class="mt-1 flex justify-end gap-2">
          <span class="text-slate-400">Vencimiento</span>
          <span class="font-semibold text-slate-700">{{ doc.dueDate }}</span>
        </div>
      </div>
    </section>

    <!-- Items -->
    <section class="mt-8">
      <table class="w-full border-collapse text-left">
        <thead>
          <tr
            class="text-[10px] uppercase tracking-widest text-white"
            :style="{ backgroundColor: accent }"
          >
            <th class="rounded-l-md px-3 py-2 font-bold">Descripción</th>
            <th class="px-3 py-2 text-right font-bold">Cant.</th>
            <th class="px-3 py-2 text-right font-bold">Precio</th>
            <th class="px-3 py-2 text-right font-bold">IVA</th>
            <th class="rounded-r-md px-3 py-2 text-right font-bold">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in doc.items"
            :key="item.id"
            class="border-b border-slate-100"
          >
            <td class="px-3 py-2.5 align-top">
              <p class="font-medium text-slate-800">
                {{ item.description || '—' }}
              </p>
              <p
                v-if="item.discountRate > 0"
                class="text-[11px] text-emerald-600"
              >
                Descuento {{ item.discountRate }}%
              </p>
            </td>
            <td class="px-3 py-2.5 text-right align-top">
              {{ item.quantity }}
            </td>
            <td class="px-3 py-2.5 text-right align-top">
              {{ money(item.unitPriceCents) }}
            </td>
            <td class="px-3 py-2.5 text-right align-top">
              {{ item.taxRate }}%
            </td>
            <td
              class="px-3 py-2.5 text-right align-top font-semibold text-slate-900"
            >
              {{ money(lineNetCents(item)) }}
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <!-- Totals -->
    <section class="mt-6 flex justify-end">
      <div class="w-64 space-y-1.5 text-sm">
        <div class="flex justify-between text-slate-500">
          <span>Subtotal</span><span>{{ money(totals.subtotalCents) }}</span>
        </div>
        <div
          v-if="totals.discountCents > 0"
          class="flex justify-between text-emerald-600"
        >
          <span>Descuento ({{ doc.globalDiscountRate }}%)</span>
          <span>−{{ money(totals.discountCents) }}</span>
        </div>
        <div class="flex justify-between text-slate-500">
          <span>Impuestos</span><span>{{ money(totals.taxCents) }}</span>
        </div>
        <div
          class="mt-2 flex justify-between rounded-lg px-3 py-2 text-base font-extrabold text-white"
          :style="{ backgroundColor: accent }"
        >
          <span>Total</span><span>{{ money(totals.totalCents) }}</span>
        </div>
      </div>
    </section>

    <!-- Notes -->
    <footer
      class="mt-auto border-t border-slate-100 pt-4 text-xs text-slate-500"
    >
      <p v-if="doc.notes" class="whitespace-pre-line">{{ doc.notes }}</p>
      <p class="mt-3 text-[10px] text-slate-400">
        {{ doc.from.email }} · {{ doc.from.phone }}
      </p>
    </footer>
  </div>
</template>

<style scoped>
.invoice-page[data-template='minimal'] table thead tr {
  background: transparent !important;
  color: #334155 !important;
  border-bottom: 2px solid currentColor;
}
.invoice-page[data-template='classic'] {
  font-family: Georgia, 'Times New Roman', serif;
}
.invoice-page[data-template='bold'] h1 {
  letter-spacing: -0.04em;
  font-size: 2.75rem;
}
</style>
