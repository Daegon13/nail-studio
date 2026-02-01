# Nail Studio Demo — Next.js App Router + Tailwind + TS

Demo “producto real” para un **Studio de Uñas** con foco en **conversión** y habilidades técnicas:

- Agenda realista sin backend: duración + buffer, bloqueo de superposición, persistencia en `localStorage` (Zustand persist).
- **No-Show Guard**: score (bajo/medio/alto) visible al reservar y en `/adminv1`.
- Recomendador de **add-ons** (upsell) con **total estimado en vivo**.
- **Auto-Fill Slots**: si un día no tiene cupos, sugiere horarios cercanos u otra técnica.
- Confirmación pro: **ICS** + link de **WhatsApp** + checklist.

## Stack
- Next.js (App Router)
- Tailwind CSS
- TypeScript
- Zustand + persist (localStorage)
- date-fns
- lucide-react

## Rutas
- `/` Home (propuesta + CTA + prueba social)
- `/servicios` Catálogo con búsqueda/filtro
- `/galeria` Grid con filtros por estilo
- `/reservar` Flujo completo de reserva
- `/precios` Tabla + packs
- `/faq`
- `/adminv1` Panel demo (agenda, clientes, logs)

## Datos mock
`src/data/nails.ts`

## Run local
```bash
npm install
npm run dev
```

## Deploy
Listo para Vercel. Solo importá el repo y deploy.
