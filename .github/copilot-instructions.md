# Copilot instructions — Invora

Invora es un **micro-SaaS frontend-only** de facturas y presupuestos (Vite + Vue 3 +
TypeScript + Tailwind + Pinia). Todo corre en el navegador; no hay backend.

## Arquitectura (lee esto antes de editar)

- `src/stores/documents.ts` — fuente de verdad de los documentos, persistida en
  `localStorage`. El documento activo es `current`.
- `src/stores/license.ts` — gate freemium. `isPro`, `FREE_LIMITS`, activación de
  licencias contra la License API de LemonSqueezy vía `fetch`.
- `src/utils/` — toda la lógica de negocio: `currency.ts` (formato/parseo),
  `totals.ts` (subtotales, IVA, descuentos), `factory.ts` (creación de documentos),
  `pdf.ts` (export con html2pdf.js).
- `src/components/InvoicePreview.vue` — el documento que se convierte en PDF.
- `src/views/` — páginas enrutadas (hash router).

## Convenciones no negociables

1. **Dinero en céntimos** (enteros). Nunca floats para importes.
2. **Sin lógica de cálculo en componentes** — usa `utils/`.
3. **Vue 3 `<script setup lang="ts">`**, `defineModel`, props/emits tipados.
4. **Clases Tailwind reutilizables**: `.btn`, `.btn-primary`, `.input`, `.card`, `.label`.
5. **Features Pro** deben comprobar `license.isPro` y ofrecer `UpgradeModal` si es Free.
6. **Sin backend ni secretos** en el cliente.

## Verificación

Tras cualquier cambio: `npm run typecheck` debe pasar limpio.
