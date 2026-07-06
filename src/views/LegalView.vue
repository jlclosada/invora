<script setup lang="ts">
import { site } from '@/config/site';
import { legalDocs, legalNav } from '@/data/legal';
import { ScrollText } from 'lucide-vue-next';
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
const doc = computed(() => {
  const slug = String(route.params.doc ?? 'aviso-legal');
  return legalDocs[slug] ?? legalDocs['aviso-legal'];
});
</script>

<template>
  <div class="section max-w-4xl py-14 sm:py-20">
    <span class="chip"><ScrollText :size="14" /> Legal</span>
    <h1
      class="mt-5 text-4xl font-bold tracking-tightest text-ink-900 sm:text-5xl"
    >
      {{ doc.title }}
    </h1>
    <p class="mt-3 text-ink-500">{{ doc.subtitle }}</p>

    <!-- Tabs -->
    <nav class="mt-8 flex flex-wrap gap-2">
      <RouterLink
        v-for="l in legalNav"
        :key="l.slug"
        :to="`/legal/${l.slug}`"
        class="rounded-full border px-4 py-1.5 text-sm font-semibold transition"
        :class="
          doc.slug === l.slug
            ? 'border-ink-900 bg-ink-900 text-white'
            : 'border-ink-200 text-ink-500 hover:text-ink-900'
        "
      >
        {{ l.label }}
      </RouterLink>
    </nav>

    <article class="prose-invora mt-10 space-y-8">
      <section
        v-for="s in doc.sections"
        :key="s.heading"
        class="border-t border-ink-100 pt-6 first:border-t-0 first:pt-0"
      >
        <h2 class="text-lg font-bold text-ink-900">{{ s.heading }}</h2>
        <p
          v-for="(p, i) in s.paragraphs"
          :key="i"
          class="mt-3 leading-relaxed text-ink-600"
        >
          {{ p }}
        </p>
      </section>
    </article>

    <p class="mt-12 rounded-xl bg-ink-50 p-4 text-sm text-ink-400">
      Este documento es una plantilla orientativa y no constituye asesoramiento
      jurídico. Revísalo con un profesional antes de operar comercialmente.
      ¿Dudas? Escríbenos a
      <a :href="`mailto:${site.contactEmail}`" class="font-medium text-ink-700">
        {{ site.contactEmail }}</a
      >.
    </p>
  </div>
</template>
