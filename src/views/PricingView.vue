<script setup lang="ts">
import {
  billing,
  buildCheckoutUrl,
  isBillingConfigured,
} from '@/config/billing';
import { useLicenseStore } from '@/stores/license';
import {
  Check,
  Loader2,
  Minus,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { toast } from 'vue-sonner';

const license = useLicenseStore();
const route = useRoute();

const yearly = ref(true);
const proPrice = computed(() => (yearly.value ? billing.price.oneTime : 3));
const proSuffix = computed(() => (yearly.value ? 'pago único' : '/ mes'));

const keyInput = ref('');
const checkoutReady = isBillingConfigured;

function buy() {
  const url = buildCheckoutUrl({ email: license.customerEmail || undefined });
  if (!url) {
    toast.error('Configura tu tienda de LemonSqueezy en el archivo .env');
    return;
  }
  // Overlay checkout if lemon.js is present, otherwise open the hosted page.
  const ls = (
    window as unknown as {
      LemonSqueezy?: { Url: { Open: (u: string) => void } };
    }
  ).LemonSqueezy;
  if (ls?.Url?.Open) ls.Url.Open(url);
  else window.open(url, '_blank', 'noopener');
}

async function redeem() {
  const ok = await license.activate(keyInput.value);
  if (ok) {
    toast.success('¡Licencia activada! Ya eres Pro ✨');
    keyInput.value = '';
  } else {
    toast.error(license.error ?? 'No se pudo activar la licencia.');
  }
}

// After returning from a successful checkout LemonSqueezy can pass the key.
onMounted(() => {
  const q = route.query;
  const incomingKey = (q.license_key || q.key) as string | undefined;
  if (incomingKey && !license.isPro) {
    keyInput.value = incomingKey;
    redeem();
  } else if (q.activated) {
    toast('Revisa tu email', {
      description:
        'Te enviamos tu clave de licencia. Pégala abajo para activar Pro.',
    });
  }
});

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  visibleOnce: {
    opacity: 1,
    y: 0,
    transition: { duration: 600, ease: [0.22, 1, 0.36, 1] },
  },
};

const freePerks = [
  'Editor con vista previa en vivo',
  'Export a PDF profesional',
  'Plantillas Moderna y Minimal',
  'Hasta 3 documentos guardados',
];
const proPerks = [
  'Todo lo del plan Free',
  'Sin marca de agua',
  'Documentos guardados ilimitados',
  'Enlace de pago público para tu cliente',
  'Envío de facturas por email',
  'Recordatorios de cobro automáticos',
  'Facturas recurrentes',
  'Exportación a CSV',
  'Todas las plantillas premium',
  'Logo y branding personalizado',
  'Soporte prioritario',
];

const comparison = [
  { label: 'Documentos guardados', free: '3', pro: 'Ilimitados' },
  { label: 'Export a PDF', free: true, pro: true },
  { label: 'Vista previa en vivo', free: true, pro: true },
  { label: 'Marca de agua', free: 'Sí', pro: 'No' },
  { label: 'Enlace de pago público', free: false, pro: true },
  { label: 'Envío por email', free: false, pro: true },
  { label: 'Recordatorios de cobro', free: false, pro: true },
  { label: 'Facturas recurrentes', free: false, pro: true },
  { label: 'Exportación a CSV', free: false, pro: true },
  { label: 'Plantillas premium', free: false, pro: true },
  { label: 'Logo personalizado', free: false, pro: true },
  { label: 'Colores de marca', free: true, pro: true },
  { label: 'Multi-moneda', free: true, pro: true },
  { label: 'Soporte prioritario', free: false, pro: true },
];
</script>

<template>
  <div class="overflow-x-hidden">
    <!-- Backgrounds -->
    <div class="relative">
      <div
        class="pointer-events-none absolute inset-0 -z-10 bg-mesh opacity-80"
      />

      <div class="section pb-8 pt-16 text-center sm:pt-20">
        <span v-motion="fadeUp" class="chip mx-auto"
          ><Sparkles :size="14" /> Precios</span
        >
        <h1
          v-motion="fadeUp"
          class="mx-auto mt-5 max-w-2xl text-balance text-5xl font-bold tracking-tightest text-ink-900 sm:text-6xl"
        >
          Simple. Transparente. <span class="gradient-text">Justo.</span>
        </h1>
        <p v-motion="fadeUp" class="mx-auto mt-5 max-w-xl text-lg text-ink-500">
          Empieza gratis. Hazte Pro cuando tu negocio lo pida. Sin sorpresas.
        </p>

        <!-- Toggle -->
        <div
          v-motion="fadeUp"
          class="mt-8 inline-flex items-center gap-3 rounded-full border border-ink-100 bg-white p-1 shadow-soft"
        >
          <button
            class="rounded-full px-4 py-2 text-sm font-semibold transition"
            :class="
              !yearly
                ? 'bg-ink-900 text-white'
                : 'text-ink-500 hover:text-ink-900'
            "
            @click="yearly = false"
          >
            Mensual
          </button>
          <button
            class="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition"
            :class="
              yearly
                ? 'bg-ink-900 text-white'
                : 'text-ink-500 hover:text-ink-900'
            "
            @click="yearly = true"
          >
            Pago único
            <span
              class="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
              >MEJOR</span
            >
          </button>
        </div>
      </div>
    </div>

    <!-- Plans -->
    <section class="section grid gap-6 md:grid-cols-2">
      <!-- Free -->
      <div v-motion="fadeUp" class="card p-8">
        <div class="flex items-center gap-2">
          <span
            class="grid h-10 w-10 place-items-center rounded-xl bg-ink-100 text-ink-700"
            ><Zap :size="18"
          /></span>
          <h2 class="text-lg font-bold text-ink-900">Free</h2>
        </div>
        <p class="mt-6 text-5xl font-bold tracking-tightest text-ink-900">0€</p>
        <p class="text-sm text-ink-400">Para siempre</p>
        <RouterLink to="/app" class="btn-outline mt-6 w-full"
          >Empezar gratis</RouterLink
        >
        <ul class="mt-7 space-y-3">
          <li
            v-for="p in freePerks"
            :key="p"
            class="flex items-center gap-2.5 text-sm text-ink-600"
          >
            <span
              class="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-emerald-600"
              ><Check :size="12"
            /></span>
            {{ p }}
          </li>
        </ul>
      </div>

      <!-- Pro -->
      <div
        v-motion="fadeUp"
        class="relative overflow-hidden rounded-3xl border border-brand-200 bg-white p-8 shadow-glow ring-2 ring-brand-500/60"
      >
        <div
          class="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/10 blur-2xl"
        />
        <span
          class="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500 px-3 py-1 text-xs font-bold text-white shadow-sm"
        >
          <Sparkles :size="12" /> Popular
        </span>
        <div class="flex items-center gap-2">
          <span
            class="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow"
            ><ShieldCheck :size="18"
          /></span>
          <h2 class="text-lg font-bold text-ink-900">Pro</h2>
        </div>
        <p class="mt-6 flex items-end gap-2">
          <span class="text-5xl font-bold tracking-tightest text-ink-900"
            >{{ proPrice }}€</span
          >
          <span class="pb-1.5 text-sm font-medium text-ink-400">{{
            proSuffix
          }}</span>
        </p>
        <p class="text-sm text-ink-400">
          {{
            yearly
              ? 'Licencia de por vida, sin suscripción'
              : 'Facturado mensualmente'
          }}
        </p>

        <button
          v-if="!license.isPro"
          class="btn-brand mt-6 w-full"
          @click="buy"
        >
          Comprar Pro <Sparkles :size="16" />
        </button>
        <div
          v-else
          class="mt-6 flex items-center justify-center gap-2 rounded-full bg-emerald-50 py-3 text-sm font-semibold text-emerald-700"
        >
          <Check :size="16" /> Ya eres Pro
        </div>
        <p
          v-if="!license.isPro && !checkoutReady"
          class="mt-2 text-center text-xs text-amber-600"
        >
          Pon tu tienda de LemonSqueezy en <code>.env</code> para activar el
          pago.
        </p>

        <ul class="mt-7 space-y-3">
          <li
            v-for="p in proPerks"
            :key="p"
            class="flex items-center gap-2.5 text-sm text-ink-700"
          >
            <span
              class="grid h-5 w-5 place-items-center rounded-full bg-brand-100 text-brand-600"
              ><Check :size="12"
            /></span>
            {{ p }}
          </li>
        </ul>
      </div>
    </section>

    <!-- Comparison table -->
    <section class="section py-20">
      <div class="mx-auto max-w-2xl text-center">
        <h2
          class="text-3xl font-bold tracking-tightest text-ink-900 sm:text-4xl"
        >
          Compara los planes
        </h2>
      </div>
      <div
        class="mt-10 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft"
      >
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-ink-100 bg-ink-50/50">
              <th class="px-6 py-4 font-semibold text-ink-500">
                Característica
              </th>
              <th class="px-6 py-4 text-center font-semibold text-ink-500">
                Free
              </th>
              <th class="px-6 py-4 text-center font-semibold text-brand-600">
                Pro
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in comparison"
              :key="row.label"
              class="border-b border-ink-50 last:border-0"
            >
              <td class="px-6 py-3.5 font-medium text-ink-700">
                {{ row.label }}
              </td>
              <td class="px-6 py-3.5 text-center">
                <template v-if="typeof row.free === 'boolean'">
                  <Check
                    v-if="row.free"
                    :size="18"
                    class="mx-auto text-emerald-500"
                  />
                  <Minus v-else :size="18" class="mx-auto text-ink-300" />
                </template>
                <span v-else class="text-ink-600">{{ row.free }}</span>
              </td>
              <td class="px-6 py-3.5 text-center">
                <template v-if="typeof row.pro === 'boolean'">
                  <Check
                    v-if="row.pro"
                    :size="18"
                    class="mx-auto text-brand-500"
                  />
                  <Minus v-else :size="18" class="mx-auto text-ink-300" />
                </template>
                <span v-else class="font-semibold text-ink-900">{{
                  row.pro
                }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Redeem license -->
    <section class="section pb-24">
      <div
        v-if="!license.isPro"
        class="mx-auto max-w-xl rounded-3xl border border-ink-100 bg-white p-7 shadow-soft"
      >
        <div class="flex items-center gap-2">
          <span
            class="grid h-9 w-9 place-items-center rounded-xl bg-ink-100 text-ink-600"
            ><KeyRound :size="16"
          /></span>
          <h3 class="font-bold text-ink-900">¿Ya tienes una licencia?</h3>
        </div>
        <p class="mt-2 text-sm text-ink-500">
          Introduce la clave que recibiste por email tras la compra para activar
          Pro en este navegador.
        </p>
        <div class="mt-4 flex gap-2">
          <input
            v-model="keyInput"
            class="input"
            placeholder="XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
            aria-label="Clave de licencia"
            autocomplete="off"
            spellcheck="false"
            @keyup.enter="redeem"
          />
          <button
            class="btn-primary shrink-0"
            :disabled="license.loading || !keyInput"
            @click="redeem"
          >
            <Loader2 v-if="license.loading" :size="16" class="animate-spin" />
            <span v-else>Activar</span>
          </button>
        </div>
      </div>

      <!-- Pro account panel -->
      <div
        v-else
        class="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-emerald-50/50 p-7 shadow-soft"
      >
        <div class="flex items-center gap-2">
          <span
            class="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500 text-white"
            ><ShieldCheck :size="16"
          /></span>
          <h3 class="font-bold text-ink-900">Tu cuenta Pro está activa</h3>
        </div>
        <dl class="mt-4 space-y-2 text-sm">
          <div
            v-if="license.customerEmail"
            class="flex items-center gap-2 text-ink-600"
          >
            <Mail :size="15" class="text-ink-400" />
            <span>{{ license.customerEmail }}</span>
          </div>
          <div class="flex items-center gap-2 text-ink-600">
            <KeyRound :size="15" class="text-ink-400" />
            <span class="font-mono text-xs"
              >{{ license.key.slice(0, 8) }}••••••••</span
            >
          </div>
        </dl>
        <div class="mt-5 flex items-center justify-between">
          <button
            class="btn-ghost text-ink-400"
            :disabled="license.loading"
            @click="license.deactivate()"
          >
            <Loader2 v-if="license.loading" :size="15" class="animate-spin" />
            Desactivar en este navegador
          </button>
          <a
            v-if="license.customerEmail"
            :href="`https://app.lemonsqueezy.com/my-orders`"
            target="_blank"
            rel="noopener"
            class="btn-outline !py-2 text-sm"
          >
            Gestionar compra <ExternalLink :size="14" />
          </a>
        </div>
      </div>

      <p class="mx-auto mt-4 max-w-xl text-center text-xs text-ink-400">
        Sin cuentas ni contraseñas: tu licencia es tu credencial. Actívala en
        los dispositivos que permita tu plan.
      </p>
    </section>
  </div>
</template>
