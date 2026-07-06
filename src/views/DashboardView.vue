<script setup lang="ts">
import { useClientsStore } from '@/stores/clients';
import { useDocumentsStore } from '@/stores/documents';
import { useLicenseStore } from '@/stores/license';
import type { Currency } from '@/types';
import { documentsToCsv, downloadTextFile } from '@/utils/csv';
import { formatMoney } from '@/utils/currency';
import {
  computeKpis,
  effectiveStatus,
  monthlyRevenue,
  STATUS_META,
} from '@/utils/status';
import { computeTotals } from '@/utils/totals';
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  Download,
  FileText,
  Lock,
  Plus,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-vue-next';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const docs = useDocumentsStore();
const license = useLicenseStore();
const clients = useClientsStore();
const router = useRouter();

// Most invoices share one currency; use the first invoice's as the display one.
const displayCurrency = computed<Currency>(
  () => docs.documents.find((d) => d.kind === 'invoice')?.currency ?? 'EUR',
);

const kpis = computed(() => computeKpis(docs.documents));
const months = computed(() => monthlyRevenue(docs.documents, 6));
const maxMonth = computed(() =>
  Math.max(1, ...months.value.map((m) => m.invoicedCents)),
);

const collectionRate = computed(() => {
  const k = kpis.value;
  return k.invoicedCents > 0
    ? Math.round((k.collectedCents / k.invoicedCents) * 100)
    : 0;
});

const recent = computed(() =>
  [...docs.documents].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6),
);

function money(cents: number) {
  return formatMoney(cents, displayCurrency.value);
}

function openDoc(id: string) {
  docs.open(id);
  router.push('/app');
}

function newInvoice() {
  docs.createNew('invoice');
  router.push('/app');
}

function exportCsv() {
  if (!license.isPro) {
    router.push('/pricing');
    return;
  }
  if (docs.documents.length === 0) {
    toast.error('No hay documentos para exportar');
    return;
  }
  const csv = documentsToCsv(docs.documents);
  const stamp = new Date().toISOString().slice(0, 10);
  downloadTextFile(`invora-documentos-${stamp}.csv`, csv);
  toast.success('CSV exportado');
}
</script>

<template>
  <div class="relative">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-mesh opacity-50"
    />

    <div class="mx-auto max-w-6xl px-4 py-10">
      <!-- Header -->
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tightest text-ink-900">
            Panel
          </h1>
          <p class="text-sm text-ink-500">
            Tu negocio de un vistazo — ingresos, cobros y clientes.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button class="btn-outline" @click="exportCsv">
            <Download :size="16" /> Exportar CSV
            <Lock v-if="!license.isPro" :size="12" class="text-ink-400" />
          </button>
          <button class="btn-brand" @click="newInvoice">
            <Plus :size="16" /> Nueva factura
          </button>
        </div>
      </div>

      <!-- KPI cards -->
      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card p-5">
          <div class="flex items-center justify-between">
            <span
              class="text-xs font-semibold uppercase tracking-wide text-ink-400"
              >Facturado</span
            >
            <span
              class="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600"
              ><TrendingUp :size="15"
            /></span>
          </div>
          <p class="mt-3 text-2xl font-bold tracking-tight text-ink-900">
            {{ money(kpis.invoicedCents) }}
          </p>
          <p class="mt-1 text-xs text-ink-400">
            {{ kpis.documentCount }} documentos
          </p>
        </div>
        <div class="card p-5">
          <div class="flex items-center justify-between">
            <span
              class="text-xs font-semibold uppercase tracking-wide text-ink-400"
              >Cobrado</span
            >
            <span
              class="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600"
              ><Wallet :size="15"
            /></span>
          </div>
          <p class="mt-3 text-2xl font-bold tracking-tight text-emerald-600">
            {{ money(kpis.collectedCents) }}
          </p>
          <p class="mt-1 text-xs text-ink-400">{{ kpis.paidCount }} cobradas</p>
        </div>
        <div class="card p-5">
          <div class="flex items-center justify-between">
            <span
              class="text-xs font-semibold uppercase tracking-wide text-ink-400"
              >Pendiente</span
            >
            <span
              class="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-600"
              ><Clock :size="15"
            /></span>
          </div>
          <p class="mt-3 text-2xl font-bold tracking-tight text-ink-900">
            {{ money(kpis.pendingCents) }}
          </p>
          <p class="mt-1 text-xs text-ink-400">por cobrar</p>
        </div>
        <div class="card p-5">
          <div class="flex items-center justify-between">
            <span
              class="text-xs font-semibold uppercase tracking-wide text-ink-400"
              >Vencido</span
            >
            <span
              class="grid h-8 w-8 place-items-center rounded-lg bg-rose-50 text-rose-600"
              ><Clock :size="15"
            /></span>
          </div>
          <p class="mt-3 text-2xl font-bold tracking-tight text-rose-600">
            {{ money(kpis.overdueCents) }}
          </p>
          <p class="mt-1 text-xs text-ink-400">
            {{ kpis.overdueCount }} vencidas
          </p>
        </div>
      </div>

      <div class="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <!-- Revenue chart -->
        <div class="card relative overflow-hidden p-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span
                class="grid h-9 w-9 place-items-center rounded-xl bg-ink-900 text-white"
                ><BarChart3 :size="16"
              /></span>
              <div>
                <h2 class="text-sm font-bold text-ink-900">Ingresos por mes</h2>
                <p class="text-xs text-ink-400">Últimos 6 meses</p>
              </div>
            </div>
            <span class="chip">{{ collectionRate }}% cobrado</span>
          </div>

          <div class="mt-6 flex h-52 items-end gap-3">
            <div
              v-for="m in months"
              :key="m.key"
              class="flex flex-1 flex-col items-center gap-2"
            >
              <div class="flex h-full w-full flex-col justify-end">
                <div
                  class="relative w-full overflow-hidden rounded-t-lg bg-ink-100"
                  :style="{
                    height:
                      Math.max(4, (m.invoicedCents / maxMonth) * 100) + '%',
                  }"
                >
                  <div
                    class="absolute inset-x-0 bottom-0 rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400"
                    :style="{
                      height:
                        m.invoicedCents > 0
                          ? (m.collectedCents / m.invoicedCents) * 100 + '%'
                          : '0%',
                    }"
                  />
                </div>
              </div>
              <span class="text-xs font-medium capitalize text-ink-500">{{
                m.label
              }}</span>
            </div>
          </div>
          <div class="mt-4 flex items-center gap-4 text-xs text-ink-400">
            <span class="flex items-center gap-1.5"
              ><span class="h-2.5 w-2.5 rounded-sm bg-brand-500" />
              Cobrado</span
            >
            <span class="flex items-center gap-1.5"
              ><span class="h-2.5 w-2.5 rounded-sm bg-ink-200" />
              Facturado</span
            >
          </div>

          <!-- Pro teaser overlay -->
          <div
            v-if="!license.isPro"
            class="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-ink-50/60 p-4"
          >
            <div class="flex items-center gap-2 text-sm text-ink-600">
              <Lock :size="15" class="text-ink-400" />
              Informe anual y exportación a CSV en
              <b class="text-ink-800">Pro</b>
            </div>
            <RouterLink to="/pricing" class="btn-brand !py-1.5 text-xs"
              >Desbloquear</RouterLink
            >
          </div>
        </div>

        <!-- Side: clients + quick stats -->
        <div class="space-y-4">
          <div class="card p-6">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span
                  class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600"
                  ><Users :size="16"
                /></span>
                <h2 class="text-sm font-bold text-ink-900">Clientes</h2>
              </div>
              <span class="text-2xl font-bold text-ink-900">{{
                clients.clients.length
              }}</span>
            </div>
            <ul v-if="clients.sorted.length" class="mt-4 space-y-1">
              <li
                v-for="c in clients.sorted.slice(0, 4)"
                :key="c.id"
                class="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm"
              >
                <span
                  class="grid h-7 w-7 place-items-center rounded-full bg-ink-100 text-xs font-bold text-ink-600"
                  >{{ c.name.charAt(0).toUpperCase() }}</span
                >
                <span class="truncate text-ink-700">{{ c.name }}</span>
              </li>
            </ul>
            <p v-else class="mt-4 text-xs text-ink-400">
              Guarda clientes desde el editor para reutilizarlos.
            </p>
          </div>

          <div class="card p-6">
            <h2 class="text-sm font-bold text-ink-900">Tasa de cobro</h2>
            <div class="mt-4 flex items-end gap-2">
              <span class="text-4xl font-bold tracking-tight text-ink-900"
                >{{ collectionRate }}%</span
              >
              <span class="mb-1 text-xs text-ink-400">de lo facturado</span>
            </div>
            <div
              class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ink-100"
            >
              <div
                class="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all"
                :style="{ width: collectionRate + '%' }"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Recent activity -->
      <div class="mt-4 card p-6">
        <div class="flex items-center justify-between">
          <h2 class="flex items-center gap-2 text-sm font-bold text-ink-900">
            <FileText :size="16" /> Actividad reciente
          </h2>
          <RouterLink
            to="/documents"
            class="text-xs font-semibold text-brand-600 hover:underline"
            >Ver todo</RouterLink
          >
        </div>
        <div v-if="recent.length" class="mt-4 divide-y divide-ink-50">
          <button
            v-for="d in recent"
            :key="d.id"
            class="group flex w-full items-center gap-3 py-3 text-left transition"
            @click="openDoc(d.id)"
          >
            <span
              class="grid h-9 w-9 place-items-center rounded-xl bg-ink-50 text-ink-500"
              ><FileText :size="15"
            /></span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-ink-800">{{
                d.number
              }}</span>
              <span class="block truncate text-xs text-ink-400">{{
                d.to.name || 'Sin cliente'
              }}</span>
            </span>
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
              :class="STATUS_META[effectiveStatus(d)].chip"
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="STATUS_META[effectiveStatus(d)].dot"
              />
              {{ STATUS_META[effectiveStatus(d)].label }}
            </span>
            <span class="w-24 text-right text-sm font-semibold text-ink-800">{{
              formatMoney(computeTotals(d).totalCents, d.currency)
            }}</span>
            <ArrowUpRight
              :size="15"
              class="text-ink-300 transition group-hover:text-brand-500"
            />
          </button>
        </div>
        <p v-else class="mt-4 text-sm text-ink-400">Aún no hay documentos.</p>
      </div>
    </div>
  </div>
</template>
