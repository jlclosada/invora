<script setup lang="ts">
import ClientPicker from '@/components/ClientPicker.vue';
import InvoicePreview from '@/components/InvoicePreview.vue';
import LineItemsEditor from '@/components/LineItemsEditor.vue';
import PartyFields from '@/components/PartyFields.vue';
import ShareModal from '@/components/ShareModal.vue';
import UpgradeModal from '@/components/UpgradeModal.vue';
import { useDocumentsStore } from '@/stores/documents';
import { FREE_LIMITS, useLicenseStore } from '@/stores/license';
import type { Currency, DocumentStatus, TemplateId } from '@/types';
import { formatMoney } from '@/utils/currency';
import { exportElementToPdf } from '@/utils/pdf';
import { effectiveStatus, STATUS_META } from '@/utils/status';
import { computeTotals } from '@/utils/totals';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileText,
  ImagePlus,
  Link2,
  Loader2,
  Palette,
  PencilLine,
  Receipt,
  Save,
  Sparkles,
} from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { toast } from 'vue-sonner';

const docs = useDocumentsStore();
const license = useLicenseStore();

const previewRef = ref<HTMLElement | null>(null);
const exporting = ref(false);
const showUpgrade = ref(false);
const upgradeReason = ref('');
const showShare = ref(false);
/** Which pane is visible on small/medium screens. */
const view = ref<'edit' | 'preview'>('edit');

const doc = computed(() => docs.current);
const totals = computed(() => (doc.value ? computeTotals(doc.value) : null));

function money(cents: number) {
  return doc.value ? formatMoney(cents, doc.value.currency) : '';
}

const currencies: Currency[] = ['EUR', 'USD', 'GBP', 'MXN', 'COP', 'ARS'];
const templates: { id: TemplateId; label: string; pro: boolean }[] = [
  { id: 'modern', label: 'Moderna', pro: false },
  { id: 'minimal', label: 'Minimal', pro: false },
  { id: 'classic', label: 'Clásica', pro: true },
  { id: 'bold', label: 'Bold', pro: true },
];

const statusOptions: DocumentStatus[] = ['draft', 'sent', 'paid'];
const currentStatus = computed(() =>
  doc.value ? effectiveStatus(doc.value) : 'draft',
);

const showWatermark = computed(() => !license.isPro && FREE_LIMITS.watermark);

/** Relative "saved" indicator; the store autosaves to localStorage on change. */
const savedLabel = computed(() => {
  if (!doc.value) return '';
  const diff = Date.now() - doc.value.updatedAt;
  if (diff < 60_000) return 'Guardado ahora';
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `Guardado hace ${mins} min`;
  return 'Guardado';
});

function setStatus(status: DocumentStatus) {
  if (!doc.value) return;
  docs.setStatus(doc.value.id, status);
}

function saveDraft() {
  if (!doc.value) return;
  docs.touch();
  toast.success('Borrador guardado', {
    description: 'Tus cambios se guardan automáticamente en este navegador.',
  });
}

function selectTemplate(id: TemplateId, pro: boolean) {
  if (pro && !license.isPro) {
    upgradeReason.value = 'Esta plantilla es exclusiva de Invora Pro.';
    showUpgrade.value = true;
    return;
  }
  if (doc.value) doc.value.template = id;
}

function onLogoChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file || !doc.value) return;
  if (!license.isPro) {
    upgradeReason.value = 'Añadir tu logo está disponible en Invora Pro.';
    showUpgrade.value = true;
    (e.target as HTMLInputElement).value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (doc.value) doc.value.logoDataUrl = reader.result as string;
    toast.success('Logo actualizado');
  };
  reader.readAsDataURL(file);
}

async function downloadPdf() {
  if (!previewRef.value || !doc.value) return;
  exporting.value = true;
  const t = toast.loading('Generando PDF…');
  try {
    await exportElementToPdf(previewRef.value, { filename: doc.value.number });
    docs.touch();
    toast.success('PDF descargado', { id: t });
  } catch {
    toast.error('No se pudo generar el PDF', { id: t });
  } finally {
    exporting.value = false;
  }
}

function duplicateDoc() {
  if (!doc.value) return;
  docs.duplicate(doc.value.id);
  toast.success('Documento duplicado');
}

async function shareLink() {
  if (!doc.value) return;
  if (!license.isPro) {
    upgradeReason.value =
      'Compartir un enlace de cobro y enviarlo por email es una función Pro.';
    showUpgrade.value = true;
    return;
  }
  showShare.value = true;
}
</script>

<template>
  <div v-if="doc" class="relative">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-mesh opacity-50"
    />

    <!-- Sticky action bar -->
    <div class="no-print sticky top-16 z-30">
      <div class="section">
        <div
          class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white/85 px-3 py-2.5 shadow-soft backdrop-blur-xl"
        >
          <div class="flex min-w-0 items-center gap-3">
            <RouterLink
              to="/documents"
              class="btn-ghost !p-2 text-ink-400"
              title="Volver a documentos"
            >
              <ArrowLeft :size="18" />
            </RouterLink>
            <div class="min-w-0">
              <p class="truncate text-sm font-bold text-ink-900">
                {{ doc.number }}
              </p>
              <p class="flex items-center gap-1 text-xs text-emerald-600">
                <Check :size="12" /> {{ savedLabel }}
              </p>
            </div>
          </div>

          <!-- Edit / Preview toggle -->
          <div class="order-last w-full sm:order-none sm:w-auto">
            <div
              class="mx-auto inline-flex w-full max-w-xs rounded-full border border-ink-100 bg-ink-50 p-1 sm:w-auto"
            >
              <button
                class="flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition"
                :class="
                  view === 'edit'
                    ? 'bg-white text-ink-900 shadow-soft'
                    : 'text-ink-500 hover:text-ink-800'
                "
                @click="view = 'edit'"
              >
                <PencilLine :size="15" /> Editar
              </button>
              <button
                class="flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition"
                :class="
                  view === 'preview'
                    ? 'bg-white text-ink-900 shadow-soft'
                    : 'text-ink-500 hover:text-ink-800'
                "
                @click="view = 'preview'"
              >
                <Eye :size="15" /> Vista previa
              </button>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              class="btn-ghost !px-2.5 text-ink-500"
              title="Duplicar"
              @click="duplicateDoc"
            >
              <Copy :size="16" />
            </button>
            <button
              class="btn-ghost !px-2.5 text-ink-500"
              title="Compartir enlace y enviar por email"
              aria-label="Compartir factura"
              @click="shareLink"
            >
              <Link2 :size="16" />
            </button>
            <button class="btn-outline !py-2" @click="saveDraft">
              <Save :size="16" /> <span class="hidden sm:inline">Borrador</span>
            </button>
            <button
              class="btn-brand !py-2"
              :disabled="exporting"
              @click="downloadPdf"
            >
              <Loader2 v-if="exporting" :size="16" class="animate-spin" />
              <Download v-else :size="16" />
              <span class="hidden sm:inline">Descargar PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="section py-6">
      <!-- EDIT PANE -->
      <div v-show="view === 'edit'" class="mx-auto max-w-4xl space-y-5">
        <!-- Type + status -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div
            class="inline-flex rounded-full border border-ink-100 bg-white p-1 shadow-soft"
          >
            <button
              class="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition"
              :class="
                doc.kind === 'invoice'
                  ? 'bg-ink-900 text-white'
                  : 'text-ink-500 hover:text-ink-900'
              "
              @click="doc.kind = 'invoice'"
            >
              <FileText :size="15" /> Factura
            </button>
            <button
              class="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition"
              :class="
                doc.kind === 'quote'
                  ? 'bg-ink-900 text-white'
                  : 'text-ink-500 hover:text-ink-900'
              "
              @click="doc.kind = 'quote'"
            >
              <Receipt :size="15" /> Presupuesto
            </button>
          </div>

          <div
            v-if="doc.kind === 'invoice'"
            class="inline-flex items-center gap-1 rounded-full border border-ink-100 bg-white p-1 shadow-soft"
          >
            <button
              v-for="s in statusOptions"
              :key="s"
              class="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition"
              :class="
                currentStatus === s
                  ? STATUS_META[s].chip
                  : 'text-ink-500 hover:text-ink-800'
              "
              @click="setStatus(s)"
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :class="STATUS_META[s].dot"
              />
              {{ STATUS_META[s].label }}
            </button>
          </div>
        </div>

        <!-- Document details -->
        <section class="card p-6">
          <h2 class="mb-4 text-sm font-bold text-ink-800">Detalles</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label class="label">Número</label>
              <input v-model="doc.number" class="input" />
            </div>
            <div>
              <label class="label">Moneda</label>
              <select v-model="doc.currency" class="input">
                <option v-for="c in currencies" :key="c" :value="c">
                  {{ c }}
                </option>
              </select>
            </div>
            <div>
              <label class="label">Fecha de emisión</label>
              <input v-model="doc.issueDate" type="date" class="input" />
            </div>
            <div>
              <label class="label">Vencimiento</label>
              <input v-model="doc.dueDate" type="date" class="input" />
            </div>
          </div>
        </section>

        <!-- Parties -->
        <div class="grid gap-5 md:grid-cols-2">
          <PartyFields v-model="doc.from" title="Tu empresa" />
          <div class="space-y-2">
            <div class="flex items-center justify-between px-1">
              <span
                class="text-xs font-semibold uppercase tracking-wide text-ink-400"
              >
                Cliente
              </span>
              <ClientPicker v-model="doc.to" />
            </div>
            <PartyFields v-model="doc.to" title="Facturar a" />
          </div>
        </div>

        <!-- Line items -->
        <section class="card p-6">
          <h2 class="mb-4 text-sm font-bold text-ink-800">Conceptos</h2>
          <LineItemsEditor
            :doc="doc"
            @add="docs.addItem()"
            @remove="docs.removeItem($event)"
          />

          <!-- Totals summary -->
          <div class="mt-5 flex justify-end">
            <div class="w-full max-w-xs space-y-2 text-sm">
              <div class="flex justify-between text-ink-500">
                <span>Subtotal</span>
                <span class="tabular-nums">{{
                  money(totals?.subtotalCents ?? 0)
                }}</span>
              </div>
              <div
                v-if="(totals?.discountCents ?? 0) > 0"
                class="flex justify-between text-ink-500"
              >
                <span>Descuento</span>
                <span class="tabular-nums"
                  >−{{ money(totals?.discountCents ?? 0) }}</span
                >
              </div>
              <div class="flex justify-between text-ink-500">
                <span>Impuestos</span>
                <span class="tabular-nums">{{
                  money(totals?.taxCents ?? 0)
                }}</span>
              </div>
              <div
                class="flex items-center justify-between border-t border-ink-100 pt-2 text-base font-bold text-ink-900"
              >
                <span>Total</span>
                <span class="tabular-nums">{{
                  money(totals?.totalCents ?? 0)
                }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Customization -->
        <section class="card p-6">
          <h2 class="mb-4 text-sm font-bold text-ink-800">Personalización</h2>

          <!-- Templates -->
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              v-for="t in templates"
              :key="t.id"
              class="relative rounded-xl border px-3 py-3 text-sm font-medium transition"
              :class="
                doc.template === t.id
                  ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-soft'
                  : 'border-ink-200 text-ink-600 hover:border-ink-300 hover:bg-ink-50'
              "
              @click="selectTemplate(t.id, t.pro)"
            >
              {{ t.label }}
              <span
                v-if="t.pro && !license.isPro"
                class="absolute right-2 top-2 rounded bg-amber-100 px-1.5 text-[9px] font-bold text-amber-600"
              >
                PRO
              </span>
            </button>
          </div>

          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label class="label flex items-center gap-1">
                <Palette :size="12" /> Color de marca
              </label>
              <div class="flex items-center gap-2">
                <input
                  v-model="doc.accentColor"
                  type="color"
                  class="h-10 w-12 cursor-pointer rounded-lg border border-ink-200 p-1"
                />
                <input v-model="doc.accentColor" class="input" />
              </div>
            </div>
            <div>
              <label class="label">Descuento global %</label>
              <input
                v-model.number="doc.globalDiscountRate"
                type="number"
                min="0"
                max="100"
                class="input"
              />
            </div>
            <div class="sm:col-span-2">
              <label class="label flex items-center gap-1">
                <ImagePlus :size="12" /> Logo
                <span
                  v-if="!license.isPro"
                  class="rounded bg-amber-100 px-1.5 text-[10px] font-bold text-amber-600"
                  >PRO</span
                >
              </label>
              <input
                type="file"
                accept="image/*"
                class="input"
                @change="onLogoChange"
              />
            </div>
            <div class="sm:col-span-2">
              <label class="label flex items-center gap-1">
                <CreditCard :size="12" /> Enlace de pago (Stripe, PayPal,
                banco…)
              </label>
              <input
                v-model="doc.paymentUrl"
                class="input"
                placeholder="https://buy.stripe.com/…"
              />
              <p class="mt-1 text-xs text-ink-400">
                Aparecerá como botón “Pagar” en el enlace público que compartas.
              </p>
            </div>
            <div class="sm:col-span-2">
              <label class="label">Notas / condiciones de pago</label>
              <textarea v-model="doc.notes" rows="3" class="input" />
            </div>
          </div>
        </section>

        <div
          v-if="!license.isPro"
          class="flex flex-col items-center justify-between gap-3 overflow-hidden rounded-3xl bg-ink-900 p-6 text-white shadow-float sm:flex-row"
        >
          <div>
            <div class="flex items-center gap-2 font-semibold">
              <Sparkles :size="18" class="text-amber-400" /> Quita la marca de
              agua
            </div>
            <p class="mt-1 text-sm text-ink-300">
              Plantillas premium, logo propio y documentos ilimitados con Pro.
            </p>
          </div>
          <RouterLink to="/pricing" class="btn-brand shrink-0"
            >Ver planes</RouterLink
          >
        </div>
      </div>

      <!-- PREVIEW PANE (kept mounted for PDF export) -->
      <div v-show="view === 'preview'" class="mx-auto max-w-[820px]">
        <div class="no-print mb-3 flex items-center gap-2 text-sm text-ink-400">
          <span class="relative flex h-2 w-2">
            <span
              class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"
            />
            <span
              class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"
            />
          </span>
          Así se verá tu
          {{ doc.kind === 'invoice' ? 'factura' : 'presupuesto' }}
        </div>
        <div
          class="overflow-hidden rounded-2xl shadow-float ring-1 ring-ink-100"
        >
          <div ref="previewRef">
            <InvoicePreview :doc="doc" :watermark="showWatermark" />
          </div>
        </div>
        <div class="mt-4 flex justify-center gap-2">
          <button class="btn-outline" @click="view = 'edit'">
            <PencilLine :size="16" /> Seguir editando
          </button>
          <button class="btn-brand" :disabled="exporting" @click="downloadPdf">
            <Loader2 v-if="exporting" :size="16" class="animate-spin" />
            <Download v-else :size="16" />
            Descargar PDF
          </button>
        </div>
      </div>
    </div>

    <UpgradeModal
      :open="showUpgrade"
      :reason="upgradeReason"
      @close="showUpgrade = false"
    />
    <ShareModal :open="showShare" :doc="doc" @close="showShare = false" />
  </div>

  <div v-else class="mx-auto max-w-2xl px-4 py-32 text-center">
    <p class="text-ink-500">No hay ningún documento abierto.</p>
    <button class="btn-brand mt-4" @click="docs.createNew('invoice')">
      Crear factura
    </button>
  </div>
</template>
