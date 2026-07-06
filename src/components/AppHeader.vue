<script setup lang="ts">
import { useLicenseStore } from '@/stores/license';
import { useWindowScroll } from '@vueuse/core';
import { FileText, Menu, Sparkles, X } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const license = useLicenseStore();
const route = useRoute();
const { y } = useWindowScroll();
const scrolled = computed(() => y.value > 8);
const isPro = computed(() => license.isPro);
const mobileOpen = ref(false);

const links = [
  { to: '/dashboard', label: 'Panel' },
  { to: '/app', label: 'Editor' },
  { to: '/documents', label: 'Documentos' },
  { to: '/recurring', label: 'Recurrentes' },
  { to: '/settings', label: 'Ajustes' },
  { to: '/pricing', label: 'Precios' },
];

function isActive(to: string) {
  return route.path === to;
}
</script>

<template>
  <header
    class="sticky top-0 z-40 transition-all duration-300"
    :class="scrolled ? 'py-2' : 'py-3'"
  >
    <div class="section">
      <div
        class="flex h-14 items-center justify-between rounded-full px-3 pl-4 transition-all duration-300"
        :class="scrolled ? 'glass shadow-soft' : 'border border-transparent'"
      >
        <RouterLink
          to="/"
          class="group flex items-center gap-2.5 font-display text-ink-900"
        >
          <span
            class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow transition-transform group-hover:scale-105"
          >
            <FileText :size="18" />
          </span>
          <span class="text-lg font-bold tracking-tightest">Invora</span>
        </RouterLink>

        <nav class="hidden items-center gap-1 md:flex">
          <RouterLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            class="rounded-full px-4 py-2 text-sm font-medium transition"
            :class="
              isActive(l.to)
                ? 'bg-ink-900/5 text-ink-900'
                : 'text-ink-500 hover:bg-ink-900/5 hover:text-ink-900'
            "
          >
            {{ l.label }}
          </RouterLink>
        </nav>

        <div class="flex items-center gap-2">
          <span
            v-if="isPro"
            class="hidden items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm sm:inline-flex"
          >
            <Sparkles :size="12" /> PRO
          </span>
          <RouterLink
            v-else
            to="/pricing"
            class="btn-brand hidden !px-4 !py-2 text-sm sm:inline-flex"
          >
            <Sparkles :size="16" /> Hazte Pro
          </RouterLink>
          <RouterLink to="/app" class="btn-primary !px-4 !py-2 text-sm"
            >Empezar</RouterLink
          >

          <button
            class="btn-ghost !p-2 md:hidden"
            aria-label="Menú"
            @click="mobileOpen = !mobileOpen"
          >
            <Menu v-if="!mobileOpen" :size="20" />
            <X v-else :size="20" />
          </button>
        </div>
      </div>
    </div>

    <Transition name="sheet">
      <div v-if="mobileOpen" class="section md:hidden">
        <div class="glass mt-2 space-y-1 rounded-3xl p-3 shadow-float">
          <RouterLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            class="block rounded-2xl px-4 py-3 text-sm font-medium transition"
            :class="
              isActive(l.to)
                ? 'bg-ink-900/5 text-ink-900'
                : 'text-ink-600 hover:bg-ink-900/5'
            "
            @click="mobileOpen = false"
          >
            {{ l.label }}
          </RouterLink>
          <RouterLink
            to="/pricing"
            class="btn-brand w-full"
            @click="mobileOpen = false"
          >
            <Sparkles :size="16" /> Hazte Pro
          </RouterLink>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.sheet-enter-active,
.sheet-leave-active {
  transition:
    opacity 0.25s var(--ease-spring),
    transform 0.25s var(--ease-spring);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
