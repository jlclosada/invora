<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next';
import { ref } from 'vue';

const faqs = [
  {
    q: '¿Necesito registrarme o dar mi tarjeta?',
    a: 'No. Puedes crear y descargar documentos gratis sin registro ni tarjeta. Solo pagas si quieres las funciones Pro.',
  },
  {
    q: '¿Dónde se guardan mis datos?',
    a: 'Todo se guarda en tu propio navegador. Tus facturas y datos de clientes nunca se envían a ningún servidor: privacidad total.',
  },
  {
    q: '¿Las facturas son válidas legalmente?',
    a: 'Invora genera facturas y presupuestos con todos los campos habituales (emisor, receptor, impuestos, numeración). Revisa siempre los requisitos fiscales de tu país.',
  },
  {
    q: '¿Qué incluye el plan Pro?',
    a: 'Documentos ilimitados, sin marca de agua, todas las plantillas premium, tu logo y colores de marca, y soporte prioritario. Pago único, sin suscripción obligatoria.',
  },
  {
    q: '¿Puedo usarlo desde el móvil?',
    a: 'Sí. Invora es totalmente responsive y funciona en móvil, tablet y escritorio desde el navegador.',
  },
];

const open = ref<number | null>(0);
function toggle(i: number) {
  open.value = open.value === i ? null : i;
}
</script>

<template>
  <section id="faq" class="section py-24">
    <div class="mx-auto max-w-2xl text-center">
      <span class="chip mx-auto">Preguntas frecuentes</span>
      <h2
        class="mt-5 text-4xl font-bold tracking-tightest text-ink-900 sm:text-5xl"
      >
        Todo lo que necesitas saber
      </h2>
    </div>

    <div class="mx-auto mt-12 max-w-2xl space-y-3">
      <div
        v-for="(f, i) in faqs"
        :key="i"
        class="overflow-hidden rounded-2xl border border-ink-100 bg-white transition"
        :class="open === i ? 'shadow-soft' : ''"
      >
        <button
          class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
          @click="toggle(i)"
        >
          <span class="font-semibold text-ink-900">{{ f.q }}</span>
          <ChevronDown
            class="shrink-0 text-ink-400 transition-transform duration-300"
            :size="18"
            :class="open === i ? 'rotate-180' : ''"
          />
        </button>
        <Transition name="acc">
          <div
            v-if="open === i"
            class="px-5 pb-5 text-sm leading-relaxed text-ink-500"
          >
            {{ f.a }}
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.acc-enter-active,
.acc-leave-active {
  transition: all 0.3s var(--ease-spring);
  overflow: hidden;
}
.acc-enter-from,
.acc-leave-to {
  opacity: 0;
  max-height: 0;
}
.acc-enter-to,
.acc-leave-from {
  opacity: 1;
  max-height: 200px;
}
</style>
