<script setup lang="ts">
import InvoicePreview from '@/components/InvoicePreview.vue';
import type { InvoiceDocument } from '@/types';
import { formatMoney } from '@/utils/currency';
import { decodeDocument } from '@/utils/share';
import { effectiveStatus, STATUS_META } from '@/utils/status';
import { computeTotals } from '@/utils/totals';
import {
  CheckCircle2,
  CreditCard,
  FileText,
  ShieldCheck,
} from 'lucide-vue-next';
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
const doc = computed<InvoiceDocument | null>(() =>
  decodeDocument(String(route.params.token ?? '')),
);

const totals = computed(() => (doc.value ? computeTotals(doc.value) : null));
const status = computed(() =>
  doc.value ? effectiveStatus(doc.value) : 'draft',
);
const isPaid = computed(() => status.value === 'paid');

function money(cents: number) {
  return doc.value ? formatMoney(cents, doc.value.currency) : '';
}

function pay() {
  if (doc.value?.paymentUrl)
    window.open(doc.value.paymentUrl, '_blank', 'noopener');
}
</script>

<template>
  <div class="min-h-screen bg-ink-50">
    <!-- Public top bar -->
    <div class="border-b border-ink-100 bg-white/80 backdrop-blur">
      <div class="section flex h-14 items-center justify-between">
        <RouterLink
          to="/"
          class="flex items-center gap-2 font-bold text-ink-900"
        >
          <span
            class="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 text-white"
          >
            <FileText :size="16" />
          </span>
          Invora
        </RouterLink>
        <span class="flex items-center gap-1 text-xs text-ink-400">
          <ShieldCheck :size="13" /> Documento seguro
        </span>
      </div>
    </div>

    <div v-if="doc" class="section py-8">
      <!-- Payment summary card -->
      <div class="mx-auto max-w-[820px]">
        <div
          class="mb-6 flex flex-col items-start justify-between gap-4 rounded-3xl border border-ink-100 bg-white p-6 shadow-soft sm:flex-row sm:items-center"
        >
          <div>
            <div class="flex items-center gap-2">
              <span
                class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                :class="STATUS_META[status].chip"
              >
                <span
                  class="h-1.5 w-1.5 rounded-full"
                  :class="STATUS_META[status].dot"
                />
                {{ STATUS_META[status].label }}
              </span>
              <span class="text-sm text-ink-400">{{ doc.number }}</span>
            </div>
            <p class="mt-2 text-sm text-ink-500">
              {{ doc.from.name || 'Empresa' }} te ha enviado
              {{ doc.kind === 'invoice' ? 'una factura' : 'un presupuesto' }}
            </p>
            <p class="mt-1 text-3xl font-bold tracking-tight text-ink-900">
              {{ money(totals?.totalCents ?? 0) }}
            </p>
          </div>

          <div class="w-full sm:w-auto">
            <div
              v-if="isPaid"
              class="flex items-center gap-2 rounded-2xl bg-emerald-50 px-5 py-3 font-semibold text-emerald-700"
            >
              <CheckCircle2 :size="18" /> Pagada
            </div>
            <button
              v-else-if="doc.paymentUrl"
              class="btn-brand w-full !py-3 text-base sm:w-auto"
              @click="pay"
            >
              <CreditCard :size="18" /> Pagar
              {{ money(totals?.totalCents ?? 0) }}
            </button>
            <p v-else class="max-w-[16rem] text-xs text-ink-400">
              Consulta las condiciones de pago en el documento.
            </p>
          </div>
        </div>

        <!-- Full invoice -->
        <div
          class="overflow-hidden rounded-2xl shadow-float ring-1 ring-ink-100"
        >
          <InvoicePreview :doc="doc" :watermark="false" />
        </div>

        <p class="mt-6 text-center text-xs text-ink-400">
          Creado con
          <RouterLink
            to="/"
            class="font-semibold text-brand-600 hover:underline"
            >Invora</RouterLink
          >
          · facturas profesionales en segundos
        </p>
      </div>
    </div>

    <!-- Invalid link -->
    <div v-else class="section py-32 text-center">
      <p class="text-lg font-semibold text-ink-800">Enlace no válido</p>
      <p class="mt-1 text-sm text-ink-500">
        Este documento no existe o el enlace está incompleto.
      </p>
      <RouterLink to="/" class="btn-brand mt-6 inline-flex"
        >Ir a Invora</RouterLink
      >
    </div>
  </div>
</template>
