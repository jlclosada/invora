<script setup lang="ts">
import {
  billing,
  buildCheckoutUrl,
  isBillingConfigured,
} from '@/config/billing';
import { Check, Sparkles, X } from 'lucide-vue-next';
import { RouterLink } from 'vue-router';

defineProps<{ open: boolean; reason?: string }>();
const emit = defineEmits<{ close: [] }>();

const perks = [
  'Sin marca de agua en tus PDF',
  'Documentos ilimitados',
  'Plantillas premium',
  'Logo y colores personalizados',
];

function buy() {
  const url = buildCheckoutUrl();
  if (!url) return;
  const ls = (
    window as unknown as {
      LemonSqueezy?: { Url: { Open: (u: string) => void } };
    }
  ).LemonSqueezy;
  if (ls?.Url?.Open) ls.Url.Open(url);
  else window.open(url, '_blank');
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      @click.self="emit('close')"
    >
      <div class="card w-full max-w-md p-6">
        <div class="flex items-start justify-between">
          <h2 class="text-xl font-extrabold text-slate-900">
            Desbloquea Invora Pro
          </h2>
          <button class="btn-ghost !p-1" @click="emit('close')">
            <X class="h-5 w-5" />
          </button>
        </div>
        <p v-if="reason" class="mt-1 text-sm text-slate-500">{{ reason }}</p>

        <ul class="mt-5 space-y-2">
          <li
            v-for="p in perks"
            :key="p"
            class="flex items-center gap-2 text-sm text-slate-700"
          >
            <span
              class="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-emerald-600"
            >
              <Check class="h-3 w-3" />
            </span>
            {{ p }}
          </li>
        </ul>

        <div class="mt-6 flex gap-2">
          <button
            v-if="isBillingConfigured"
            class="btn-brand flex-1"
            @click="buy"
          >
            <Sparkles class="h-4 w-4" /> Comprar Pro ·
            {{ billing.price.oneTime }}€
          </button>
          <RouterLink
            v-else
            to="/pricing"
            class="btn-primary flex-1"
            @click="emit('close')"
          >
            Ver planes
          </RouterLink>
          <RouterLink to="/pricing" class="btn-outline" @click="emit('close')">
            Detalles
          </RouterLink>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
