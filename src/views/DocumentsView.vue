<script setup lang="ts">
import UpgradeModal from '@/components/UpgradeModal.vue';
import { useDocumentsStore } from '@/stores/documents';
import { FREE_LIMITS, useLicenseStore } from '@/stores/license';
import type { InvoiceDocument } from '@/types';
import { formatMoney } from '@/utils/currency';
import { buildReminderEmail } from '@/utils/email';
import { buildShareUrl } from '@/utils/share';
import { effectiveStatus, STATUS_META } from '@/utils/status';
import { computeTotals } from '@/utils/totals';
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  FileText,
  FolderOpen,
  Plus,
  Receipt,
  Send,
  Trash2,
} from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const docs = useDocumentsStore();
const license = useLicenseStore();
const router = useRouter();

const showUpgrade = ref(false);

const atLimit = computed(
  () => !license.isPro && docs.documents.length >= FREE_LIMITS.maxDocuments,
);

const usagePct = computed(() =>
  license.isPro
    ? 0
    : Math.min(100, (docs.documents.length / FREE_LIMITS.maxDocuments) * 100),
);

function create(kind: 'invoice' | 'quote') {
  if (atLimit.value) {
    showUpgrade.value = true;
    return;
  }
  docs.createNew(kind);
  router.push('/app');
}

function edit(id: string) {
  docs.open(id);
  router.push('/app');
}

function duplicate(id: string) {
  docs.duplicate(id);
  toast.success('Documento duplicado');
}

function remove(id: string, number: string) {
  docs.remove(id);
  toast('Documento eliminado', { description: number });
}

function total(id: string) {
  const d = docs.documents.find((x) => x.id === id);
  if (!d) return '';
  return formatMoney(computeTotals(d).totalCents, d.currency);
}

function markPaid(d: InvoiceDocument) {
  const next = effectiveStatus(d) === 'paid' ? 'draft' : 'paid';
  docs.setStatus(d.id, next);
  toast.success(
    next === 'paid' ? 'Marcada como cobrada' : 'Marcada como borrador',
  );
}

function markSent(d: InvoiceDocument) {
  docs.setStatus(d.id, 'sent');
  toast.success('Marcada como enviada');
}

function remind(d: InvoiceDocument) {
  if (!license.isPro) {
    showUpgrade.value = true;
    return;
  }
  if (!d.to.email) {
    toast.error('Añade el email del cliente para enviar el recordatorio');
    return;
  }
  window.location.href = buildReminderEmail(d, buildShareUrl(d));
}

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  visibleOnce: {
    opacity: 1,
    y: 0,
    transition: { duration: 450, ease: [0.22, 1, 0.36, 1] },
  },
};
</script>

<template>
  <div class="relative">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-mesh opacity-50"
    />

    <div class="mx-auto max-w-4xl px-4 py-10">
      <div
        class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 class="text-3xl font-bold tracking-tightest text-ink-900">
            Tus documentos
          </h1>
          <p class="mt-1 text-sm text-ink-500">
            {{ docs.documents.length }}
            <span v-if="!license.isPro"
              >de {{ FREE_LIMITS.maxDocuments }} en plan gratis</span
            >
            <span v-else>· plan Pro, ilimitado</span>
          </p>
        </div>
        <div class="flex gap-2">
          <button class="btn-outline" @click="create('quote')">
            <Receipt :size="16" /> Presupuesto
          </button>
          <button class="btn-brand" @click="create('invoice')">
            <Plus :size="16" /> Nueva factura
          </button>
        </div>
      </div>

      <!-- Usage bar for free users -->
      <div
        v-if="!license.isPro"
        class="mt-6 rounded-2xl border border-ink-100 bg-white p-4 shadow-soft"
      >
        <div class="flex items-center justify-between text-sm">
          <span class="font-medium text-ink-700">Uso del plan gratuito</span>
          <span class="text-ink-400"
            >{{ docs.documents.length }}/{{ FREE_LIMITS.maxDocuments }}</span
          >
        </div>
        <div class="mt-2 h-2 overflow-hidden rounded-full bg-ink-100">
          <div
            class="h-full rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500 transition-all duration-500"
            :style="{ width: usagePct + '%' }"
          />
        </div>
      </div>

      <div class="mt-6 space-y-2.5">
        <div
          v-for="d in docs.documents"
          :key="d.id"
          v-motion="fadeUp"
          class="group flex items-center justify-between rounded-2xl border border-ink-100 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
        >
          <button
            class="flex flex-1 items-center gap-3.5 text-left"
            @click="edit(d.id)"
          >
            <span
              class="grid h-11 w-11 place-items-center rounded-xl text-white shadow-glow"
              :class="
                d.kind === 'invoice'
                  ? 'bg-gradient-to-br from-brand-500 to-brand-600'
                  : 'bg-gradient-to-br from-fuchsia-500 to-purple-600'
              "
            >
              <FileText v-if="d.kind === 'invoice'" :size="20" />
              <Receipt v-else :size="20" />
            </span>
            <div>
              <p class="flex items-center gap-2 font-semibold text-ink-900">
                {{ d.number }}
                <span
                  class="rounded-md bg-ink-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink-500"
                >
                  {{ d.kind === 'invoice' ? 'Factura' : 'Presup.' }}
                </span>
                <ArrowUpRight
                  :size="14"
                  class="text-ink-300 opacity-0 transition group-hover:opacity-100"
                />
              </p>
              <p class="mt-0.5 flex items-center gap-2 text-xs text-ink-400">
                <span
                  class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold"
                  :class="STATUS_META[effectiveStatus(d)].chip"
                >
                  <span
                    class="h-1.5 w-1.5 rounded-full"
                    :class="STATUS_META[effectiveStatus(d)].dot"
                  />
                  {{ STATUS_META[effectiveStatus(d)].label }}
                </span>
                {{ d.to.name || 'Sin cliente' }} · {{ d.issueDate }}
              </p>
            </div>
          </button>
          <div class="flex items-center gap-1 sm:gap-3">
            <span class="mr-1 font-bold tracking-tight text-ink-900">{{
              total(d.id)
            }}</span>
            <button
              v-if="d.kind === 'invoice'"
              class="btn-ghost !p-2"
              :class="
                effectiveStatus(d) === 'paid'
                  ? 'text-emerald-500'
                  : 'text-ink-400 hover:!text-emerald-500'
              "
              :title="
                effectiveStatus(d) === 'paid'
                  ? 'Quitar cobro'
                  : 'Marcar cobrada'
              "
              @click="markPaid(d)"
            >
              <CheckCircle2 :size="16" />
            </button>
            <button
              v-if="d.kind === 'invoice' && effectiveStatus(d) === 'draft'"
              class="btn-ghost !p-2 text-ink-400 hover:!text-brand-600"
              title="Marcar enviada"
              @click="markSent(d)"
            >
              <Send :size="16" />
            </button>
            <button
              v-if="d.kind === 'invoice' && effectiveStatus(d) === 'overdue'"
              class="btn-ghost !p-2 text-rose-400 hover:!text-rose-600"
              title="Enviar recordatorio de pago"
              aria-label="Enviar recordatorio de pago"
              @click="remind(d)"
            >
              <BellRing :size="16" />
            </button>
            <button
              class="btn-ghost !p-2 text-ink-400"
              title="Duplicar"
              @click="duplicate(d.id)"
            >
              <Copy :size="16" />
            </button>
            <button
              class="btn-ghost !p-2 text-ink-400 hover:!text-red-500"
              title="Eliminar"
              @click="remove(d.id, d.number)"
            >
              <Trash2 :size="16" />
            </button>
          </div>
        </div>

        <div
          v-if="docs.documents.length === 0"
          class="flex flex-col items-center rounded-3xl border border-dashed border-ink-200 bg-white p-16 text-center"
        >
          <span
            class="grid h-14 w-14 place-items-center rounded-2xl bg-ink-100 text-ink-400"
            ><FolderOpen :size="26"
          /></span>
          <p class="mt-4 font-semibold text-ink-700">
            Aún no tienes documentos
          </p>
          <p class="mt-1 text-sm text-ink-400">
            Crea tu primera factura en segundos.
          </p>
          <button class="btn-brand mt-5" @click="create('invoice')">
            <Plus :size="16" /> Nueva factura
          </button>
        </div>
      </div>
    </div>

    <UpgradeModal
      :open="showUpgrade"
      reason="Has alcanzado el límite del plan gratuito. Hazte Pro para documentos ilimitados."
      @close="showUpgrade = false"
    />
  </div>
</template>
