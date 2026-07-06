<script setup lang="ts">
import { FileText, Github, Linkedin, Twitter } from 'lucide-vue-next';
import { RouterLink } from 'vue-router';

const year = new Date().getFullYear();

const groups = [
  {
    title: 'Producto',
    links: [
      { label: 'Editor', to: '/app' },
      { label: 'Mis documentos', to: '/documents' },
      { label: 'Precios', to: '/pricing' },
    ],
  },
  {
    title: 'Recursos',
    links: [
      { label: 'Cómo funciona', to: '/#como-funciona' },
      { label: 'Preguntas frecuentes', to: '/#faq' },
      { label: 'Plantillas', to: '/app' },
    ],
  },
];

const socials = [
  { label: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
  { label: 'GitHub', icon: Github, href: 'https://github.com' },
  { label: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
];
</script>

<template>
  <footer
    class="relative mt-24 overflow-hidden border-t border-ink-100 bg-ink-50/50"
  >
    <div
      class="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-mesh opacity-60"
    />
    <div class="section relative py-14">
      <div class="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <RouterLink
            to="/"
            class="flex items-center gap-2.5 font-display text-ink-900"
          >
            <span
              class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow"
            >
              <FileText :size="18" />
            </span>
            <span class="text-lg font-bold tracking-tightest">Invora</span>
          </RouterLink>
          <p class="mt-4 max-w-xs text-sm leading-relaxed text-ink-500">
            Facturas y presupuestos profesionales en segundos. Privado, rápido y
            sin complicaciones.
          </p>
          <div class="mt-5 flex gap-2">
            <a
              v-for="s in socials"
              :key="s.label"
              :href="s.href"
              class="btn-outline !p-2.5"
              :aria-label="s.label"
              target="_blank"
              rel="noopener noreferrer"
            >
              <component :is="s.icon" :size="18" />
            </a>
          </div>
        </div>

        <div v-for="g in groups" :key="g.title">
          <h4
            class="text-xs font-semibold uppercase tracking-wider text-ink-400"
          >
            {{ g.title }}
          </h4>
          <ul class="mt-4 space-y-2.5">
            <li v-for="l in g.links" :key="l.label">
              <RouterLink
                :to="l.to"
                class="text-sm text-ink-600 transition hover:text-ink-900"
              >
                {{ l.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ink-100 pt-6 text-sm text-ink-400 sm:flex-row"
      >
        <p>© {{ year }} Invora. Hecho con cariño para freelancers y PYMEs.</p>
        <div class="flex gap-5">
          <RouterLink
            to="/legal/aviso-legal"
            class="transition hover:text-ink-700"
            >Aviso legal</RouterLink
          >
          <RouterLink
            to="/legal/privacidad"
            class="transition hover:text-ink-700"
            >Privacidad</RouterLink
          >
          <RouterLink to="/legal/terminos" class="transition hover:text-ink-700"
            >Términos</RouterLink
          >
          <RouterLink to="/legal/cookies" class="transition hover:text-ink-700"
            >Cookies</RouterLink
          >
        </div>
      </div>
    </div>
  </footer>
</template>
