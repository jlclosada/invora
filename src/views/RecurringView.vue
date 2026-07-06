<script setup lang="ts">
import UpgradeModal from '@/components/UpgradeModal.vue';
import { useDocumentsStore } from '@/stores/documents';
import { useLicenseStore } from '@/stores/license';
import { useRecurringStore } from '@/stores/recurring';
import type { Frequency, RecurringRule } from '@/types';
import { formatMoney } from '@/utils/currency';
import { computeTotals } from '@/utils/totals';
import {
  CalendarClock,
  Pause,
  Play,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const recurring = useRecurringStore();
const docs = useDocumentsStore();
const license = useLicenseStore();
const router = useRouter();

const showUpgrade = ref(false);
const frequencies: Frequency[] = ['weekly', 'monthly', 'quarterly', 'yearly'];

const hasInvoices = computed(() =>
  docs.documents.some((d) => d.kind === 'invoice'),
);

function ruleTotal(rule: RecurringRule) {
  return formatMoney(
    computeTotals(rule.template).totalCents,
    rule.template.currency,
  );
}

function createFromCurrent() {
  if (!license.isPro) {
    showUpgrade.value = true;
    return;
  }
  const source =
    docs.documents.find((d) => d.kind === 'invoice') ?? docs.documents[0];
  if (!source) {
    toast.error('Crea primero una factura para programarla');
    return;
  }
  const start = new Date();
  start.setMonth(start.getMonth() + 1);
  recurring.addFromDoc(source, 'monthly', start.toISOString().slice(0, 10));
  toast.success('Recurrencia creada', {
    description: `Se generará una copia de ${source.number} cada mes.`,
  });
}

function runNow() {
  const n = recurring.processDue();
  if (n > 0) {
    toast.success(`${n} factura(s) generada(s)`);
    router.push('/documents');
  } else {
    toast('Nada pendiente', {
      description: 'No hay recurrencias vencidas por ahora.',
    });
  }
}
</script>

<template>
  <div class="relative">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-mesh opacity-50"
    />

    <div class="mx-auto max-w-3xl px-4 py-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex items-center gap-3">
          <span
            class="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow"
          >
            <Repeat :size="20" />
          </span>
          <div>
            <h1
              class="flex items-center gap-2 text-3xl font-bold tracking-tightest text-ink-900"
            >
              Facturas recurrentes
              <span
                v-if="!license.isPro"
                class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-600"
                >PRO</span
              >
            </h1>
            <p class="text-sm text-ink-500">
              Cobra a tus clientes fijos sin volver a crear la factura.
            </p>
          </div>
        </div>
        <button
          class="btn-brand"
          :disabled="!hasInvoices"
          @click="createFromCurrent"
        >
          <Plus :size="16" /> Programar
        </button>
      </div>

      <!-- Rules -->
      <div v-if="recurring.sorted.length" class="mt-8 space-y-3">
        <div
          v-for="rule in recurring.sorted"
          :key="rule.id"
          class="card p-5"
          :class="!rule.active && 'opacity-60'"
        >
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="min-w-0">
              <p class="flex items-center gap-2 font-semibold text-ink-900">
                {{ rule.template.to.name || 'Cliente' }}
                <span
                  class="rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-600"
                >
                  {{ recurring.label(rule.frequency) }}
                </span>
              </p>
              <p class="mt-1 flex items-center gap-1.5 text-xs text-ink-400">
                <CalendarClock :size="13" /> Próxima: {{ rule.nextRunISO }}
                <span v-if="rule.lastRunISO">
                  · última: {{ rule.lastRunISO }}</span
                >
              </p>
            </div>

            <div class="flex items-center gap-3">
              <span class="font-bold tracking-tight text-ink-900">{{
                ruleTotal(rule)
              }}</span>

              <select
                :value="rule.frequency"
                class="input !w-auto !py-1.5 text-xs"
                @change="
                  rule.frequency = ($event.target as HTMLSelectElement)
                    .value as Frequency
                "
              >
                <option v-for="f in frequencies" :key="f" :value="f">
                  {{ recurring.label(f) }}
                </option>
              </select>

              <button
                class="btn-ghost !p-2 text-ink-400"
                :title="rule.active ? 'Pausar' : 'Reanudar'"
                @click="recurring.toggle(rule.id)"
              >
                <Pause v-if="rule.active" :size="16" />
                <Play v-else :size="16" />
              </button>
              <button
                class="btn-ghost !p-2 text-ink-400 hover:!text-rose-500"
                title="Eliminar"
                @click="recurring.remove(rule.id)"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end pt-2">
          <button class="btn-outline" @click="runNow">
            <Play :size="15" /> Generar vencidas ahora
          </button>
        </div>
      </div>

      <!-- Empty -->
      <div
        v-else
        class="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-ink-200 bg-white p-16 text-center"
      >
        <span
          class="grid h-14 w-14 place-items-center rounded-2xl bg-ink-100 text-ink-400"
        >
          <Repeat :size="26" />
        </span>
        <p class="mt-4 font-semibold text-ink-700">Sin recurrencias todavía</p>
        <p class="mt-1 max-w-sm text-sm text-ink-400">
          Programa una factura para que se genere automáticamente cada semana,
          mes o año. Ideal para iguala y suscripciones.
        </p>
        <button
          class="btn-brand mt-5"
          :disabled="!hasInvoices"
          @click="createFromCurrent"
        >
          <Plus :size="16" /> Programar mi primera
        </button>
      </div>
    </div>

    <UpgradeModal
      :open="showUpgrade"
      reason="Las facturas recurrentes automáticas son una función de Invora Pro."
      @close="showUpgrade = false"
    />
  </div>
</template>
