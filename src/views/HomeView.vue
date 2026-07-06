<script setup lang="ts">
import FaqSection from '@/components/FaqSection.vue';
import InvoicePreview from '@/components/InvoicePreview.vue';
import { useDocumentsStore } from '@/stores/documents';
import { sampleDocument } from '@/utils/factory';
import {
  ArrowRight,
  Check,
  Download,
  Globe,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-vue-next';
import { RouterLink, useRouter } from 'vue-router';

const docs = useDocumentsStore();
const router = useRouter();
const heroDoc = sampleDocument();

function start() {
  if (!docs.current) docs.createNew('invoice');
  router.push('/app');
}

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  visibleOnce: {
    opacity: 1,
    y: 0,
    transition: { duration: 650, ease: [0.22, 1, 0.36, 1] },
  },
};

const stats = [
  { value: '30s', label: 'para tu primera factura' },
  { value: '0€', label: 'para empezar, sin tarjeta' },
  { value: '100%', label: 'privado, en tu navegador' },
  { value: '6', label: 'monedas soportadas' },
];

const features = [
  {
    icon: Zap,
    title: 'Rápido de verdad',
    text: 'Rellena, previsualiza en vivo y descarga. Sin curvas de aprendizaje.',
    span: 'md:col-span-2',
  },
  {
    icon: ShieldCheck,
    title: '100% privado',
    text: 'Tus datos nunca salen del navegador.',
    span: '',
  },
  {
    icon: Palette,
    title: 'Tu marca',
    text: 'Logo, colores y plantillas premium.',
    span: '',
  },
  {
    icon: Globe,
    title: 'Multi-moneda',
    text: 'EUR, USD, GBP, MXN, COP, ARS con formato local.',
    span: '',
  },
  {
    icon: Download,
    title: 'PDF perfecto',
    text: 'Documentos A4 listos para enviar a tus clientes.',
    span: 'md:col-span-2',
  },
];

const steps = [
  {
    n: '01',
    title: 'Rellena los datos',
    text: 'Tu empresa, el cliente y los conceptos. Cálculo de IVA y descuentos automático.',
  },
  {
    n: '02',
    title: 'Elige tu estilo',
    text: 'Plantilla, color de marca y logo. Ve el resultado en tiempo real.',
  },
  {
    n: '03',
    title: 'Descarga y envía',
    text: 'Exporta a PDF con un clic. Guarda, duplica y reutiliza cuando quieras.',
  },
];

const testimonials = [
  {
    name: 'Laura Méndez',
    role: 'Diseñadora freelance',
    text: 'Antes tardaba media hora en Word. Ahora hago una factura en 30 segundos y se ven increíbles.',
    avatar: 'LM',
  },
  {
    name: 'Carlos Ruiz',
    role: 'Estudio Nova',
    text: 'La vista previa en vivo es adictiva. Mis clientes notan el nivel profesional.',
    avatar: 'CR',
  },
  {
    name: 'Marta Gil',
    role: 'Consultora',
    text: 'Sin registros, sin líos. Pagué el Pro y quité la marca de agua. Perfecto.',
    avatar: 'MG',
  },
];
</script>

<template>
  <div class="overflow-x-hidden">
    <!-- ================= HERO ================= -->
    <section class="relative">
      <div class="pointer-events-none absolute inset-0 -z-10 bg-mesh" />
      <div
        class="pointer-events-none absolute inset-0 -z-10 bg-grid [background-size:44px_44px] mask-fade-b opacity-70"
      />
      <div
        class="pointer-events-none absolute left-1/2 top-24 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-400/30 blur-3xl animate-blob"
      />
      <div
        class="pointer-events-none absolute right-10 top-40 -z-10 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl animate-blob [animation-delay:4s]"
      />

      <div class="section pb-10 pt-16 text-center sm:pt-24">
        <div v-motion="fadeUp" class="flex justify-center">
          <span class="chip">
            <span class="relative flex h-2 w-2">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"
              />
              <span
                class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"
              />
            </span>
            Nuevo · Facturación sin fricción para PYMEs
          </span>
        </div>

        <h1
          v-motion="fadeUp"
          class="mx-auto mt-7 max-w-4xl text-balance text-5xl font-bold leading-[1.02] tracking-tightest text-ink-900 sm:text-7xl"
        >
          Facturas que parecen
          <span class="gradient-text animate-gradient-x bg-[length:200%_auto]"
            >de otra liga</span
          >
        </h1>

        <p
          v-motion="fadeUp"
          class="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-ink-500 sm:text-xl"
        >
          Crea facturas y presupuestos profesionales en PDF, en segundos.
          Directo desde tu navegador. Sin cuentas, sin instalar nada, sin
          fricción.
        </p>

        <div
          v-motion="fadeUp"
          class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <button class="btn-brand !px-7 !py-3.5 text-base" @click="start">
            Crear factura gratis <ArrowRight :size="18" />
          </button>
          <RouterLink to="/pricing" class="btn-outline !px-7 !py-3.5 text-base"
            >Ver planes</RouterLink
          >
        </div>

        <div
          v-motion="fadeUp"
          class="mt-6 flex items-center justify-center gap-6 text-sm text-ink-400"
        >
          <span class="flex items-center gap-1.5"
            ><Check :size="16" class="text-emerald-500" /> Sin tarjeta</span
          >
          <span class="flex items-center gap-1.5"
            ><Check :size="16" class="text-emerald-500" /> Sin registro</span
          >
          <span class="hidden items-center gap-1.5 sm:flex"
            ><Check :size="16" class="text-emerald-500" /> Gratis para
            empezar</span
          >
        </div>

        <div v-motion="fadeUp" class="relative mx-auto mt-16 max-w-3xl">
          <div
            class="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-b from-brand-500/20 to-transparent blur-2xl"
          />
          <div
            class="animate-float rounded-[2rem] border border-ink-100 bg-white p-3 shadow-float"
          >
            <div class="mb-3 flex items-center gap-1.5 px-2 pt-1">
              <span class="h-3 w-3 rounded-full bg-red-400" />
              <span class="h-3 w-3 rounded-full bg-amber-400" />
              <span class="h-3 w-3 rounded-full bg-emerald-400" />
            </div>
            <div class="max-h-[520px] overflow-hidden rounded-2xl">
              <InvoicePreview :doc="heroDoc" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================= STATS ================= -->
    <section class="section pb-8">
      <div
        class="grid grid-cols-2 gap-4 rounded-3xl border border-ink-100 bg-ink-50/40 p-8 sm:grid-cols-4"
      >
        <div
          v-for="s in stats"
          :key="s.label"
          v-motion="fadeUp"
          class="text-center"
        >
          <p
            class="text-3xl font-bold tracking-tightest text-ink-900 sm:text-4xl"
          >
            {{ s.value }}
          </p>
          <p class="mt-1 text-sm text-ink-500">{{ s.label }}</p>
        </div>
      </div>
    </section>

    <!-- ================= FEATURES (bento) ================= -->
    <section class="section py-24">
      <div class="mx-auto max-w-2xl text-center">
        <span class="chip mx-auto"><Layers :size="14" /> Funciones</span>
        <h2
          class="mt-5 text-4xl font-bold tracking-tightest text-ink-900 sm:text-5xl"
        >
          Todo lo que una PYME necesita
        </h2>
        <p class="mt-4 text-lg text-ink-500">
          Potente por dentro, simple por fuera.
        </p>
      </div>

      <div class="mt-14 grid gap-4 md:grid-cols-3">
        <div
          v-for="f in features"
          :key="f.title"
          v-motion="fadeUp"
          class="group relative overflow-hidden rounded-3xl border border-ink-100 bg-white p-7 shadow-soft transition hover:-translate-y-1 hover:shadow-card"
          :class="f.span"
        >
          <div
            class="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-500/5 blur-2xl transition group-hover:bg-brand-500/10"
          />
          <div
            class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow"
          >
            <component :is="f.icon" :size="22" />
          </div>
          <h3 class="mt-5 text-xl font-bold tracking-tight text-ink-900">
            {{ f.title }}
          </h3>
          <p class="mt-2 text-ink-500">{{ f.text }}</p>
        </div>
      </div>
    </section>

    <!-- ================= HOW IT WORKS ================= -->
    <section id="como-funciona" class="section py-24">
      <div class="mx-auto max-w-2xl text-center">
        <span class="chip mx-auto">Cómo funciona</span>
        <h2
          class="mt-5 text-4xl font-bold tracking-tightest text-ink-900 sm:text-5xl"
        >
          De cero a PDF en 3 pasos
        </h2>
      </div>

      <div class="relative mt-16 grid gap-8 md:grid-cols-3">
        <div
          class="pointer-events-none absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-ink-200 to-transparent md:block"
        />
        <div
          v-for="s in steps"
          :key="s.n"
          v-motion="fadeUp"
          class="relative text-center"
        >
          <div
            class="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-ink-100 bg-white text-lg font-bold text-brand-600 shadow-soft"
          >
            {{ s.n }}
          </div>
          <h3 class="mt-6 text-xl font-bold tracking-tight text-ink-900">
            {{ s.title }}
          </h3>
          <p class="mx-auto mt-2 max-w-xs text-ink-500">{{ s.text }}</p>
        </div>
      </div>
    </section>

    <!-- ================= TESTIMONIALS ================= -->
    <section class="section py-24">
      <div class="mx-auto max-w-2xl text-center">
        <span class="chip mx-auto"
          ><Star :size="14" class="text-amber-500" /> Testimonios</span
        >
        <h2
          class="mt-5 text-4xl font-bold tracking-tightest text-ink-900 sm:text-5xl"
        >
          Freelancers y PYMEs ya lo usan
        </h2>
      </div>

      <div class="mt-14 grid gap-5 md:grid-cols-3">
        <figure
          v-for="t in testimonials"
          :key="t.name"
          v-motion="fadeUp"
          class="flex flex-col rounded-3xl border border-ink-100 bg-white p-7 shadow-soft"
        >
          <div class="flex gap-0.5 text-amber-400">
            <Star v-for="i in 5" :key="i" :size="16" fill="currentColor" />
          </div>
          <blockquote class="mt-4 flex-1 text-ink-700">
            "{{ t.text }}"
          </blockquote>
          <figcaption class="mt-6 flex items-center gap-3">
            <span
              class="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold text-white"
            >
              {{ t.avatar }}
            </span>
            <span>
              <span class="block text-sm font-semibold text-ink-900">{{
                t.name
              }}</span>
              <span class="block text-xs text-ink-400">{{ t.role }}</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- ================= FAQ ================= -->
    <FaqSection />

    <!-- ================= CTA ================= -->
    <section class="section pb-24">
      <div
        class="relative overflow-hidden rounded-[2.5rem] bg-ink-900 px-8 py-16 text-center shadow-float sm:px-16"
      >
        <div class="pointer-events-none absolute inset-0 bg-mesh opacity-40" />
        <div
          class="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-brand-500/30 blur-3xl"
        />
        <div
          class="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl"
        />
        <div class="relative">
          <h2
            class="mx-auto max-w-2xl text-balance text-4xl font-bold tracking-tightest text-white sm:text-5xl"
          >
            Tu próxima factura, lista en 30 segundos
          </h2>
          <p class="mx-auto mt-5 max-w-xl text-lg text-ink-300">
            Empieza gratis hoy. Hazte Pro cuando lo necesites.
          </p>
          <div
            class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <button class="btn-brand !px-7 !py-3.5 text-base" @click="start">
              Crear factura gratis <ArrowRight :size="18" />
            </button>
            <RouterLink
              to="/pricing"
              class="btn !bg-white/10 !px-7 !py-3.5 text-base !text-white backdrop-blur hover:!bg-white/20"
            >
              <Sparkles :size="18" /> Ver Pro
            </RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
