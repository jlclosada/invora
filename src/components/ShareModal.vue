<script setup lang="ts">
import type { InvoiceDocument } from '@/types';
import { buildInvoiceEmail } from '@/utils/email';
import { buildShareUrl } from '@/utils/share';
import { Check, Copy, Link2, Mail, X } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';
import { toast } from 'vue-sonner';

const props = defineProps<{ open: boolean; doc: InvoiceDocument | null }>();
const emit = defineEmits<{ close: [] }>();

const copied = ref(false);
const shareUrl = computed(() => (props.doc ? buildShareUrl(props.doc) : ''));

watch(
  () => props.open,
  (v) => {
    if (v) copied.value = false;
  },
);

async function copy() {
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    copied.value = true;
    toast.success('Enlace copiado');
  } catch {
    window.prompt('Copia el enlace de tu factura:', shareUrl.value);
  }
}

function sendEmail() {
  if (!props.doc) return;
  if (!props.doc.to.email) {
    toast.error('Añade el email del cliente para enviarla');
    return;
  }
  window.location.href = buildInvoiceEmail(props.doc, shareUrl.value);
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="open && doc"
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <div class="card w-full max-w-md p-6">
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-2">
            <span
              class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white"
            >
              <Link2 :size="16" />
            </span>
            <h2 class="text-lg font-bold text-ink-900">Compartir y cobrar</h2>
          </div>
          <button class="btn-ghost !p-1 text-ink-400" @click="emit('close')">
            <X :size="18" />
          </button>
        </div>

        <p class="mt-2 text-sm text-ink-500">
          Envía un enlace público a tu cliente para que vea
          {{ doc.paymentUrl ? 'y pague' : '' }} la factura
          <b class="text-ink-700">{{ doc.number }}</b
          >.
        </p>

        <!-- Link box -->
        <div
          class="mt-4 flex items-center gap-2 rounded-2xl border border-ink-100 bg-ink-50 p-2"
        >
          <input
            :value="shareUrl"
            readonly
            aria-label="Enlace público de la factura"
            class="min-w-0 flex-1 truncate bg-transparent px-2 text-sm text-ink-600 outline-none"
          />
          <button class="btn-brand !py-2" @click="copy">
            <Check v-if="copied" :size="15" />
            <Copy v-else :size="15" />
            {{ copied ? 'Copiado' : 'Copiar' }}
          </button>
        </div>

        <!-- Email -->
        <button class="btn-outline mt-3 w-full" @click="sendEmail">
          <Mail :size="16" /> Enviar por email al cliente
        </button>

        <p
          v-if="!doc.paymentUrl"
          class="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700"
        >
          Consejo: añade un “Enlace de pago” en el editor para mostrar un botón
          de pago en la factura.
        </p>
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
