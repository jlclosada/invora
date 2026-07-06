# Invora

> Facturas y presupuestos profesionales en PDF, en segundos. **Frontend-only**, sin backend.

Invora es un micro-SaaS para freelancers y PYMEs: rellena, previsualiza en vivo y descarga
un PDF listo para enviar. Todo ocurre en el navegador — los datos nunca salen del dispositivo.

## 🧱 Stack

- **Vite** + **Vue 3** (`<script setup lang="ts">`) + **TypeScript**
- **Tailwind CSS** v3
- **Pinia** (estado, persistido en `localStorage`)
- **vue-router** (hash history — deploy en cualquier hosting estático)
- **html2pdf.js** (export PDF 100% cliente)
- **lucide-vue-next** (iconos)

## 🚀 Scripts

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo
npm run build    # typecheck + build de producción
npm run preview  # previsualizar el build
```

## 💰 Modelo de negocio (freemium)

|                      | Free             | Pro (19€ pago único) |
| -------------------- | ---------------- | -------------------- |
| Documentos guardados | 3                | ∞                    |
| Marca de agua en PDF | Sí               | No                   |
| Plantillas           | Moderna, Minimal | + Clásica, Bold      |
| Logo / branding      | —                | Sí                   |

La venta y las licencias se gestionan con **LemonSqueezy** (sin backend propio):

1. Crea un producto en LemonSqueezy y activa las **License Keys**.
2. Pega la URL de checkout en `CHECKOUT_URL` (`src/views/PricingView.vue`).
3. El cliente activa su clave desde `/pricing`; se valida contra la
   [License API pública de LemonSqueezy](https://docs.lemonsqueezy.com/api/license-api)
   y el estado Pro se guarda en `localStorage`.

## 📁 Estructura

```
src/
  components/   # UI reutilizable (AppHeader, InvoicePreview, editor…)
  views/        # páginas enrutadas (Home, Editor, Documents, Pricing)
  stores/       # Pinia: documents (datos) + license (monetización)
  utils/        # dinero, totales, factory, PDF — SIN lógica en componentes
  types/        # modelo de datos
```

## 🌐 Deploy

Es un sitio estático. `npm run build` genera `dist/`, desplegable en Netlify,
Vercel, Cloudflare Pages o GitHub Pages sin configuración adicional.

## 🤖 Automatización para agentes de IA

Este repo incluye configuración para asistentes de IA:

- `AGENTS.md` / `CLAUDE.md` — contexto del proyecto para los agentes.
- `.github/` — instrucciones, prompts y agentes de GitHub Copilot.
- `.claude/` — subagentes, skills y hooks de Claude Code.
