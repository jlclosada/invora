<script setup lang="ts">
import CatalogManager from '@/components/CatalogManager.vue';
import { useLicenseStore } from '@/stores/license';
import { useProfileStore } from '@/stores/profile';
import type { Currency } from '@/types';
import {
  Building2,
  Hash,
  ImagePlus,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-vue-next';
import { storeToRefs } from 'pinia';
import { RouterLink } from 'vue-router';
import { toast } from 'vue-sonner';

const profileStore = useProfileStore();
const license = useLicenseStore();
const { profile } = storeToRefs(profileStore);

const currencies: Currency[] = ['EUR', 'USD', 'GBP', 'MXN', 'COP', 'ARS'];

function onLogoChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (!license.isPro) {
    toast.error('El logo personalizado está disponible en Invora Pro.');
    (e.target as HTMLInputElement).value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    profile.value.logoDataUrl = reader.result as string;
    toast.success('Logo guardado');
  };
  reader.readAsDataURL(file);
}

function save() {
  toast.success('Perfil guardado', {
    description: 'Se aplicará automáticamente a tus próximos documentos.',
  });
}
</script>

<template>
  <div class="relative">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-mesh opacity-50"
    />

    <div class="mx-auto max-w-3xl px-4 py-10">
      <div class="flex items-center gap-3">
        <span
          class="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-glow"
        >
          <Building2 :size="20" />
        </span>
        <div>
          <h1 class="text-3xl font-bold tracking-tightest text-ink-900">
            Perfil de empresa
          </h1>
          <p class="text-sm text-ink-500">
            Rellénalo una vez y cada nuevo documento saldrá pre-completado.
          </p>
        </div>
      </div>

      <!-- Company details -->
      <div class="mt-8 card p-6">
        <h2 class="text-sm font-bold text-ink-800">Datos de tu negocio</h2>
        <div class="mt-4 space-y-3">
          <div>
            <label class="label">Nombre / Empresa</label>
            <input
              v-model="profile.business.name"
              class="input"
              placeholder="Estudio Nova S.L."
            />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">NIF / Tax ID</label>
              <input
                v-model="profile.business.taxId"
                class="input"
                placeholder="B-12345678"
              />
            </div>
            <div>
              <label class="label">Teléfono</label>
              <input
                v-model="profile.business.phone"
                class="input"
                placeholder="+34 600 000 000"
              />
            </div>
          </div>
          <div>
            <label class="label">Dirección</label>
            <textarea
              v-model="profile.business.address"
              rows="2"
              class="input"
              placeholder="Calle, ciudad, país"
            />
          </div>
          <div>
            <label class="label">Email</label>
            <input
              v-model="profile.business.email"
              type="email"
              class="input"
              placeholder="hola@empresa.com"
            />
          </div>
        </div>
      </div>

      <!-- Branding -->
      <div class="mt-4 card p-6">
        <h2 class="flex items-center gap-1.5 text-sm font-bold text-ink-800">
          <Palette :size="14" /> Marca
        </h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="label">Color de marca</label>
            <div class="flex items-center gap-2">
              <input
                v-model="profile.accentColor"
                type="color"
                class="h-10 w-12 cursor-pointer rounded-lg border border-ink-200 p-1"
              />
              <input v-model="profile.accentColor" class="input" />
            </div>
          </div>
          <div>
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
        </div>
        <div v-if="profile.logoDataUrl" class="mt-4 flex items-center gap-3">
          <img
            :src="profile.logoDataUrl"
            alt="logo"
            class="h-14 w-14 rounded-xl border border-ink-100 object-contain"
          />
          <button
            class="btn-ghost text-ink-400"
            @click="profile.logoDataUrl = null"
          >
            Quitar logo
          </button>
        </div>
      </div>

      <!-- Defaults -->
      <div class="mt-4 card p-6">
        <h2 class="flex items-center gap-1.5 text-sm font-bold text-ink-800">
          <Hash :size="14" /> Valores por defecto
        </h2>
        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label class="label">Moneda</label>
            <select v-model="profile.defaultCurrency" class="input">
              <option v-for="c in currencies" :key="c" :value="c">
                {{ c }}
              </option>
            </select>
          </div>
          <div>
            <label class="label">IVA por defecto %</label>
            <input
              v-model.number="profile.defaultTaxRate"
              type="number"
              min="0"
              max="100"
              class="input"
            />
          </div>
          <div>
            <label class="label">Prefijo factura</label>
            <input
              v-model="profile.invoicePrefix"
              class="input"
              placeholder="INV"
            />
          </div>
          <div>
            <label class="label">Prefijo presupuesto</label>
            <input
              v-model="profile.quotePrefix"
              class="input"
              placeholder="PRE"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="label">Notas por defecto</label>
            <input
              v-model="profile.defaultNotes"
              class="input"
              placeholder="Condiciones de pago, IBAN…"
            />
          </div>
        </div>
      </div>

      <!-- Catalog -->
      <div class="mt-4">
        <CatalogManager :currency="profile.defaultCurrency" />
      </div>

      <!-- Plan -->
      <div
        class="mt-4 overflow-hidden rounded-3xl border p-6"
        :class="
          license.isPro
            ? 'border-emerald-200 bg-emerald-50/40'
            : 'border-ink-100 bg-white'
        "
      >
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-2">
            <span
              class="grid h-9 w-9 place-items-center rounded-xl text-white"
              :class="license.isPro ? 'bg-emerald-500' : 'bg-ink-900'"
            >
              <ShieldCheck v-if="license.isPro" :size="16" />
              <Sparkles v-else :size="16" />
            </span>
            <div>
              <p class="text-sm font-bold text-ink-900">
                {{ license.isPro ? 'Plan Pro activo' : 'Plan gratuito' }}
              </p>
              <p class="text-xs text-ink-500">
                {{
                  license.isPro
                    ? license.customerEmail || 'Licencia activada'
                    : 'Sin marca de agua y funciones premium en Pro'
                }}
              </p>
            </div>
          </div>
          <RouterLink
            v-if="!license.isPro"
            to="/pricing"
            class="btn-brand !py-2 text-sm"
            >Hazte Pro</RouterLink
          >
        </div>
      </div>

      <div class="mt-6 flex justify-end">
        <button class="btn-brand" @click="save">
          <Save :size="16" /> Guardar perfil
        </button>
      </div>
    </div>
  </div>
</template>
