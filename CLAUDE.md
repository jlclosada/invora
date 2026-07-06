# CLAUDE.md

Contexto para Claude Code al trabajar en **Invora**.

Este archivo complementa a [`AGENTS.md`](./AGENTS.md), que contiene las reglas
canónicas del proyecto. Léelo primero.

## Resumen rápido

- Micro-SaaS frontend-only (Vite + Vue 3 + TS + Tailwind + Pinia).
- Facturas/presupuestos → PDF en el navegador (`html2pdf.js`).
- Monetización freemium con LemonSqueezy (licencias validadas por `fetch`).

## Flujo de trabajo esperado

1. Antes de editar, localiza el store/util relevante (`stores/`, `utils/`).
2. Mantén el dinero en céntimos; formatea solo con `utils/currency.ts`.
3. Tras cambios, ejecuta `npm run typecheck`.
4. Respeta el gate `license.isPro` en cualquier feature Pro.

## Subagentes disponibles (.claude/agents/)

- `invoice-feature-builder` — implementa features de UI/negocio end-to-end.
- `pricing-guardian` — revisa que no se rompa el gating freemium ni la monetización.

## Skills (.claude/skills/)

- `invoice-domain` — reglas de dominio: impuestos, descuentos, redondeo, numeración.

## Hooks (.claude/settings.json)

- `PostToolUse` sobre edición de archivos: recuerda ejecutar el typecheck.

## No hacer

- No añadir backend ni claves secretas en el cliente.
- No guardar importes como float.
- No saltarse el `UpgradeModal` en features premium.
