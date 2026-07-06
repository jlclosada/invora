# AGENTS.md — Invora

Guía operativa para agentes de IA que trabajen en este repositorio.

## Qué es

Micro-SaaS **frontend-only** de facturas/presupuestos con export a PDF y monetización
freemium vía LemonSqueezy. No hay backend: todo corre en el navegador.

## Reglas de oro

1. **Sin backend.** No introduzcas servidores, bases de datos ni endpoints propios.
   Los servicios externos (LemonSqueezy) se consumen por `fetch` desde el cliente.
2. **Dinero en enteros.** Todos los importes se guardan en **céntimos** (`unitPriceCents`).
   Formatea solo en la capa de presentación con `utils/currency.ts`.
3. **Lógica en `utils/`.** Los componentes no calculan totales ni parsean importes;
   usan `utils/totals.ts` y `utils/currency.ts`.
4. **Estado en Pinia.** `stores/documents.ts` (datos) y `stores/license.ts` (Pro/Free).
   Ambos persisten en `localStorage`; no dupliques ese estado en componentes.
5. **Vue 3 idiomático.** Siempre `<script setup lang="ts">`, `defineModel` para v-model,
   `defineProps`/`defineEmits` tipados.
6. **Estilos con Tailwind.** Reutiliza las clases `.btn`, `.input`, `.card`, `.label`
   de `src/style.css`. Evita CSS suelto salvo casos concretos de plantilla.

## Comandos

```bash
npm run dev        # desarrollo
npm run typecheck  # vue-tsc --noEmit (debe pasar antes de dar por hecho un cambio)
npm run build      # typecheck + build
```

## Monetización — no romper

- La puerta Free/Pro vive en `stores/license.ts` (`isPro`, `FREE_LIMITS`).
- Los gates de UI muestran `UpgradeModal`. Cualquier feature premium nueva debe
  comprobar `license.isPro` y ofrecer el modal si es Free.

## Definición de "hecho"

- `npm run typecheck` pasa sin errores.
- No hay `any` nuevos salvo los ya declarados (`html2pdf.js`).
- La feature respeta el gate freemium cuando corresponde.
