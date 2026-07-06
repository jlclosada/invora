<script setup lang="ts">
import AppFooter from '@/components/AppFooter.vue';
import AppHeader from '@/components/AppHeader.vue';
import { useLicenseStore } from '@/stores/license';
import { useRecurringStore } from '@/stores/recurring';
import { computed, onMounted } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { Toaster, toast } from 'vue-sonner';
import 'vue-sonner/style.css';

const route = useRoute();
const license = useLicenseStore();
const recurring = useRecurringStore();

// Re-validate the stored license on load so Pro status stays honest
// (handles refunds, revocations or expiries without any backend of ours).
onMounted(() => {
  license.validate();
  // Generate any invoices whose recurring schedule is due.
  const created = recurring.processDue();
  if (created > 0) {
    toast.success(`${created} factura(s) recurrente(s) generada(s)`, {
      description: 'Revísalas en Documentos.',
    });
  }
});

// Hide the marketing footer inside the app workspace views.
const showFooter = computed(() =>
  ['home', 'pricing'].includes(String(route.name)),
);

// Public share pages render standalone, without the app chrome.
const isPublic = computed(() => Boolean(route.meta.public));
</script>

<template>
  <div class="flex min-h-full flex-col">
    <AppHeader v-if="!isPublic" class="no-print" />
    <main class="flex-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter v-if="showFooter && !isPublic" class="no-print" />
    <Toaster
      position="bottom-right"
      rich-colors
      close-button
      :duration="2600"
    />
  </div>
</template>

<style scoped>
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.3s var(--ease-spring),
    transform 0.3s var(--ease-spring);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
