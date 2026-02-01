import type { GalleryItem, Rules, Service, Studio, Technique, Testimonial } from "@/types";

export const studio: Studio = {
  name: "Atelier Rosé Nails",
  city: "Montevideo",
  address: "Av. 18 de Julio 1234, Cordón",
  whatsapp: "59891234567",
  timezone: "America/Montevideo",
  hours: {
    0: null,
    1: { start: "10:00", end: "19:00" },
    2: { start: "10:00", end: "19:00" },
    3: { start: "10:00", end: "19:00" },
    4: { start: "10:00", end: "19:00" },
    5: { start: "10:00", end: "19:00" },
    6: { start: "10:00", end: "14:00" }
  }
};

export const rules: Rules = {
  bufferMin: 10,
  depositPolicy: {
    enabled: true,
    amount: 300,
    text: "Seña para asegurar el turno (descuenta del total)."
  },
  cancellationPolicy:
    "Podés reprogramar sin costo con 12h de anticipación. Cancelaciones tardías o no-shows pueden requerir seña en la próxima reserva."
};

export const services: Service[] = [
  {
    id: "svc-gel-base",
    name: "Manicura Gel — Base + Color",
    category: "Manicura",
    durationMin: 60,
    priceFrom: 1200,
    recommendedFor: ["uñas frágiles", "duración 2–3 semanas", "look prolijo"],
    restrictions: ["No recomendado si tenés alergia conocida a acrilatos."],
    addons: [
      { id: "a-nailart-2", name: "Nail art x2", price: 250, durationMin: 20, tag: "popular" },
      { id: "a-refuerzo", name: "Refuerzo (builder)", price: 200, durationMin: 15, tag: "value" },
      { id: "a-chrome", name: "Efecto chrome / metalizado", price: 220, durationMin: 15, tag: "popular" },
      { id: "a-cuticula", name: "Hidratación de cutícula", price: 150, durationMin: 10, tag: "care" }
    ],
    hero: true
  },
  {
    id: "svc-kapping",
    name: "Kapping — Fortalecimiento",
    category: "Manicura",
    durationMin: 75,
    priceFrom: 1500,
    recommendedFor: ["uñas que se quiebran", "crecimiento natural", "refuerzo extra"],
    addons: [
      { id: "a-reparacion", name: "Reparación de uña", price: 120, durationMin: 10, tag: "value" },
      { id: "a-diseno", name: "Extra diseño (detalle)", price: 180, durationMin: 15, tag: "popular" },
      { id: "a-chrome", name: "Efecto chrome / metalizado", price: 220, durationMin: 15, tag: "popular" },
      { id: "a-cuticula", name: "Hidratación de cutícula", price: 150, durationMin: 10, tag: "care" }
    ],
    hero: true
  },
  {
    id: "svc-softgel",
    name: "Soft Gel — Extensiones naturales",
    category: "Extensiones",
    durationMin: 90,
    priceFrom: 1900,
    recommendedFor: ["uñas cortas", "alargar sin acrílico", "acabado fino"],
    addons: [
      { id: "a-nailart-2", name: "Nail art x2", price: 250, durationMin: 20, tag: "popular" },
      { id: "a-diseno", name: "Extra diseño (detalle)", price: 180, durationMin: 15, tag: "popular" },
      { id: "a-chrome", name: "Efecto chrome / metalizado", price: 220, durationMin: 15, tag: "popular" },
      { id: "a-reparacion", name: "Reparación de uña", price: 120, durationMin: 10, tag: "value" }
    ],
    hero: true
  },
  {
    id: "svc-retirada",
    name: "Retirada + Cuidado",
    category: "Cuidado",
    durationMin: 35,
    priceFrom: 700,
    recommendedFor: ["retirar sin dañar", "hidratar y sellar"],
    addons: [{ id: "a-cuticula", name: "Hidratación de cutícula", price: 150, durationMin: 10, tag: "care" }]
  },
  {
    id: "svc-pedicura",
    name: "Pedicura Express",
    category: "Pedicura",
    durationMin: 45,
    priceFrom: 950,
    recommendedFor: ["pies prolijos", "limpieza rápida", "ideal antes de un evento"],
    addons: [{ id: "a-hidra", name: "Hidratación + masaje", price: 220, durationMin: 15, tag: "care" }]
  }
];

export const techniques: Technique[] = [
  {
    id: "tech-sofi",
    name: "Sofi",
    note: "Acabado ultra prolijo · French y minimal.",
    weekly: {
      0: null,
      1: { start: "10:00", end: "19:00" },
      2: { start: "10:00", end: "19:00" },
      3: { start: "10:00", end: "19:00" },
      4: { start: "12:00", end: "19:00" },
      5: { start: "10:00", end: "16:00" },
      6: null
    }
  },
  {
    id: "tech-mica",
    name: "Mica",
    note: "Nail art · detalles finos.",
    weekly: {
      0: null,
      1: { start: "12:00", end: "19:00" },
      2: { start: "10:00", end: "19:00" },
      3: null,
      4: { start: "10:00", end: "19:00" },
      5: { start: "10:00", end: "19:00" },
      6: { start: "10:00", end: "14:00" }
    }
  },
  {
    id: "tech-romi",
    name: "Romi",
    note: "Kapping y extensiones · rápidas y firmes.",
    weekly: {
      0: null,
      1: { start: "10:00", end: "19:00" },
      2: null,
      3: { start: "10:00", end: "19:00" },
      4: { start: "10:00", end: "19:00" },
      5: null,
      6: { start: "10:00", end: "14:00" }
    }
  }
];

export const testimonials: Testimonial[] = [
  {
    id: "t1",
    name: "Camila R.",
    stars: 5,
    service: "Kapping",
    text: "Reservé en 20 segundos y me recordaron el turno. El acabado quedó perfecto y duró semanas."
  },
  {
    id: "t2",
    name: "Agustina M.",
    stars: 5,
    service: "Gel Base",
    text: "Me encantó la recomendación de add-ons: sumé nail art y me quedó un look súper premium sin pensar demasiado."
  },
  {
    id: "t3",
    name: "Florencia P.",
    stars: 4,
    service: "Soft Gel",
    text: "La agenda se siente real: elegí técnica y horario fácil, y el WhatsApp de confirmación ya venía armado."
  }
];

export const gallery: GalleryItem[] = [
  { id: "g1", title: "French micro", style: "French", tags: ["minimal", "white", "short"] },
  { id: "g2", title: "Glazed nude", style: "Gel", tags: ["nude", "glow", "clean"] },
  { id: "g3", title: "Kapping soft pink", style: "Kapping", tags: ["pink", "natural"] },
  { id: "g4", title: "Nail art linea fina", style: "Nail art", tags: ["line", "gold", "minimal"] },
  { id: "g5", title: "French diagonal", style: "French", tags: ["modern", "contrast"] },
  { id: "g6", title: "Chrome rose", style: "Gel", tags: ["chrome", "rose"] },
  { id: "g7", title: "Kapping milky", style: "Kapping", tags: ["milky", "gloss"] },
  { id: "g8", title: "Nail art dots", style: "Nail art", tags: ["dots", "neutral"] },
  { id: "g9", title: "French almond", style: "French", tags: ["almond", "classic"] },
  { id: "g10", title: "Gel cherry", style: "Gel", tags: ["red", "gloss"] }
];
