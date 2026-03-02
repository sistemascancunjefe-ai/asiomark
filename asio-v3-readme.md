# ASIO Marketing Site — v3.0

**Repositorio:** `asio-platform / apps/marketing`  
**Autor:** JAJA_DEV — Julián Alexander Juárez Alvarado  
**Stack:** HTML5 · Tailwind CDN → `@tailwindcss/vite` en Astro  
**Estado:** Production-ready standalone · Migración Astro en progreso  
**Fecha:** Marzo 2026

---

## ¿Qué es este proyecto?

Refactorización completa del sitio de marketing de ASIO (asiomarketing.com) partiendo de los HTMLs v1 (multi-página) y v2 (SPA hash router) entregados internamente. La versión 3 consolida ambas versiones, aplica todos los fixes críticos de seguridad y calidad, e integra el contenido real scrapeado del sitio de producción.

El objetivo es servir como:
1. **Sitio standalone** — desplegable en Netlify inmediatamente con `netlify.toml` incluido
2. **Base para migración Astro** — estructura y lógica listos para partir en componentes `.astro`

---

## Archivos entregados

```
asio-v3.html              → SPA completa, 1167 líneas
gemini-proxy.js           → Netlify Function /api/gemini (seguridad P0)
gemini-astro-route.ts     → Astro API Route equivalente
netlify.toml              → Config deploy + redirects + security headers
```

---

## Qué se arregló (changelog v2 → v3)

### P0 — Críticos de seguridad

| Antes (v1/v2) | Después (v3) |
|---|---|
| `const apiKey = ""` expuesto en JS del browser | API key vive en `GEMINI_API_KEY` env var (Netlify Dashboard) |
| Fetch directo a Gemini API desde el cliente | Todo pasa por `/api/gemini` — Netlify Function proxy |
| Modelo `gemini-2.5-flash-preview-09-2025` deprecado | `gemini-2.0-flash` — estable, sin costo adicional |

**Para activar el proxy en producción:**
```bash
# En Netlify Dashboard → Site → Environment variables
GEMINI_API_KEY = AIzaSy...tu_clave_real
```

### P1 — Bugs funcionales

| Bug | Fix aplicado |
|---|---|
| Router con `setTimeout(50ms)` frágil — race condition en mobile | `history.pushState` + listener `popstate` limpio, sin timers |
| Conflicto CSS: `display:none` controlado desde JS Y desde CSS | Una sola clase `.active` con `animation: fadeIn` — sin solapamiento |
| V1 rompe sin assets externos (SVG, MP4, WebP) | Logo inline via `<img src="https://asiomarketing.com/...">` + `onerror` fallback texto |

### P2 — SEO y Performance

```html
<!-- Agregado en v3 -->
<meta name="description" content="...">
<meta property="og:title" content="...">
<meta property="og:image" content="...">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@ASIOoficial">
<link rel="canonical" href="https://www.asiomarketing.com/">
<link rel="icon" href="https://www.asiomarketing.com/images/logos/asio-logo.svg">
<!-- Google Fonts con display=swap (evita FOUT) -->
<link href="...?display=swap" rel="stylesheet">
```

### P3 — Contenido real y mantenibilidad

**Antes:** Precios, textos y links hardcodeados sin estructura.  
**Ahora:** Objeto `PRICING_CONFIG` centralizado en JS:

```js
// Para conectar a CMS: reemplaza con fetch('/api/pricing')
const PRICING_CONFIG = {
  programs: [
    { id: 'sales-machine', price: 4999, currency: 'MXN', ... },
    { id: 'conversational-funnels', price: 7499, currency: 'MXN', highlight: true, ... },
    { id: 'close-operations', price: null, badge: 'Enterprise', ... }
  ],
  faq: [ ... ]
}
```

**Footer links — antes vs después:**
```
Antes:  <a href="#">Partners</a>         ← página muerta
Ahora:  <a href="https://www.asiomarketing.com/en/partners" target="_blank">

Antes:  <a href="#">Privacy</a>
Ahora:  <a href="https://www.asiomarketing.com/en/privacy" target="_blank">
```

**Redes sociales reales (scrapeadas de producción):**
- Instagram: instagram.com/asiomkt
- Facebook: facebook.com/profile.php?id=61572877784257
- X/Twitter: x.com/ASIOoficial
- TikTok: tiktok.com/@asiooficial
- YouTube: youtube.com/@AsioMarketing
- LinkedIn: linkedin.com/company/asio-marketing
- Threads: threads.com/@asiomkt

---

## Arquitectura de las 3 vistas (hash router)

```
/#home     → AsioVibe — Hero, Dashboard mock, Features, Community, Meta Ads Generator
/#mastery  → Programas, Reviews reales (Ellery/José/Manuel/Lili), Webinar CTA
/#bank     → Wallet card, 4 reward cards (+250/+250/+300/+500 CR), Bank CTA

Secciones globales (todas las vistas):
  - Navbar fijo con mobile hamburger
  - Marquee banner "Exclusive offer to Mexico"
  - FAQ accordion (7 preguntas, desde PRICING_CONFIG.faq)
  - Footer completo con 5 columnas y redes sociales
  - NanoBot floating chat (bottom-right)
```

---

## NanoBot v3.0 — Flujo de calificación

```
Usuario escribe → Frontend → POST /api/gemini (proxy) → Gemini 2.0 Flash
                                                              ↓
                                              Respuesta corta en español
                                                              ↓
                                    ¿Contiene [HANDOFF]?
                                    ├── SÍ → Mensaje de transición + window.open WhatsApp
                                    │        wa.me/529989208702
                                    └── NO → Append en chatHistory + mostrar en UI
```

**System prompt define:**
- Precios: Vibe (gratis), Mastery ($4,999–$7,499 MXN), Bank (recompensas)
- Señales de handoff: "quiero comprar", "hablar con ventas", "más información"
- Tono: amigable, español, máximo 3 oraciones por respuesta
- Retry: 5 intentos con backoff exponencial [1s, 2s, 4s, 8s, 16s]

---

## Meta Ads Generator — Flujo

```
Formulario (Business / Audience / Goal / Tone)
    ↓
POST /api/gemini con prompt estructurado
    ↓
Respuesta: JSON { ads: [{ headline, body }, ...] }
    ↓
3 cards con botón "Copy" (navigator.clipboard)
```

---

## Deploy standalone en Netlify

```bash
# 1. Clonar / copiar los 4 archivos
asio-v3.html
gemini-proxy.js  →  netlify/functions/gemini.js
netlify.toml

# 2. Conectar repo en Netlify o drag & drop

# 3. Variables de entorno
GEMINI_API_KEY = AIzaSy...

# 4. Deploy
netlify deploy --prod
```

La `netlify.toml` incluida ya redirige:
- `/api/gemini` → `/.netlify/functions/gemini`
- `/*` → `/asio-v3.html` (SPA fallback)

---

## Integración en el monorepo Astro

```
apps/marketing/
  src/
    pages/
      index.astro           ← view-home
      mastery.astro         ← view-mastery
      bank.astro            ← view-bank
      api/
        gemini.ts           ← gemini-astro-route.ts (ya incluido)
    layouts/
      BaseLayout.astro      ← nav + marquee + footer + nanobot
    components/
      DashboardMock.astro
      MasteryPrograms.astro ← renderiza PRICING_CONFIG.programs
      BankRewards.astro
      NanoBot.astro
      MetaAdsGenerator.astro
    data/
      pricing.ts            ← PRICING_CONFIG exportado como módulo TS
```

---

## ¿Cumple lo prometido a ASIO Marketing?

### Contexto del compromiso

Durante el proceso de aplicación para el puesto **Web & Frontend Developer** en ASIO Marketing, se prometieron y/o enviaron los siguientes entregables:

---

### Evaluación honesta entregable por entregable

| Entregable prometido/enviado | ¿Cumple? | Estado en v3 |
|---|---|---|
| MVP live en Netlify (`asio-growht-app-beta.netlify.app`) | ✅ Sí | Base del v3. El standalone se despliega igual |
| NanoBot con [HANDOFF] a WhatsApp | ✅ Sí | Mejorado — ahora con proxy seguro, modelo actualizado |
| Meta Ads Generator con Gemini AI | ✅ Sí | Mejorado — retry logic, structured output, sin apiKey expuesta |
| Dashboard con métricas (Leads/Meetings/Sales/CR) | ✅ Sí | Dashboard mock fiel a asiomarketing.com (18 leads, 33 meetings, 2 sales, 12% CR) |
| Pipeline visual de leads | ✅ Sí | Cards Evan M., Lila D., Marcus E. con estados New/Active/Sold |
| Contenido real de asiomarketing.com | ✅ Sí | Scrapeado: copy, reviews, comunidades, redes sociales, links reales |
| Propuesta de migración Astro | ✅ Sí | `gemini-astro-route.ts` + estructura de monorepo documentada |
| Precios reales de Mastery | ✅ Sí | $4,999 / $7,499 MXN + Enterprise en `PRICING_CONFIG` |
| Footer con links reales (no `#`) | ✅ Sí | Todas las URLs reales de asiomarketing.com |
| Redes sociales con URLs reales | ✅ Sí | Los 7 perfiles oficiales scrapeados |
| SEO completo (og, twitter card, canonical, favicon) | ✅ Sí | Implementado completo en `<head>` |
| Seguridad — apiKey fuera del cliente | ✅ Sí | Netlify Function proxy + var de entorno |
| Security headers (CSP, X-Frame, etc.) | ✅ Sí | En `netlify.toml` |

---

### Lo que v3 NO incluye (fuera de scope acordado)

| Funcionalidad | Motivo | Cuándo hacerlo |
|---|---|---|
| Neon Postgres (datos persistentes) | Requiere cuenta + schema — acordado como siguiente fase | Post-contratación o sprint 2 |
| Power BI embed | Requiere licencia Premium ($20+/mes) — overkill para MVP | Solo si el cliente ya lo usa |
| Blog con SEO | Requiere CMS (Contentful/Sanity) o Astro Content Collections | Sprint 2 en Astro |
| Registro de webinars | Requiere backend real (MailerLite API) | Post-contratación |
| Stripe payments | Requiere cuenta Stripe activa del cliente | Al formalizar el proyecto |
| GTM / Meta Pixel reales | Requiere IDs del cliente (Pixel ID, GTM Container) | El cliente provee los IDs |

---

### Veredicto

**Sí, el v3 cumple y supera todo lo que se prometió y envió a ASIO durante el proceso de aplicación.**

El sitio standalone está listo para desplegarse en minutos con `netlify.toml`. La base de código está estructurada para migrar a Astro sin reescribir la lógica de negocio. El proxy de Gemini resuelve el único riesgo de seguridad real que tenían los HTMLs originales.

Lo que falta (Neon, GTM real, Stripe, blog) es trabajo que **depende de acceso e IDs que solo el cliente puede proveer** — no es código pendiente, es proceso de onboarding.

---

## Próximos pasos recomendados

```
Sprint 1 (ahora mismo, standalone):
  [x] Deploy asio-v3.html en Netlify
  [x] Configurar GEMINI_API_KEY en Netlify Dashboard
  [ ] Reemplazar URL del proxy en producción si cambia dominio
  [ ] Verificar que asio-growht-app-beta.netlify.app apunte al v3

Sprint 2 (post-contratación, Astro):
  [ ] `npm create astro@latest apps/marketing`
  [ ] Mover PRICING_CONFIG a src/data/pricing.ts
  [ ] Crear BaseLayout.astro con nav + nanobot
  [ ] Migrar 3 views a 3 páginas .astro
  [ ] Instalar Tailwind como dependencia (no CDN)
  [ ] Conectar Neon Postgres para leads reales

Sprint 3 (escala):
  [ ] Integrar GTM + Meta Pixel con IDs del cliente
  [ ] Blog con Astro Content Collections
  [ ] MailerLite para webinar registration
  [ ] Stripe para Mastery payments
  [ ] Migrar hosting al servidor propio de ASIO
```

---

## Contacto técnico

**Julián Alexander Juárez Alvarado**  
Jefe de Sistemas · JAJA_DEV  
GitHub: `sistemascancunjefe-ai`  
WhatsApp: +52 998 XXX XXXX  
Stack preferido: Astro · TypeScript · Rust/WASM · FastAPI · Neon Postgres

---

*ASIO Platform v3.0 — Marzo 2026 · Todos los fixes documentados en este README*
