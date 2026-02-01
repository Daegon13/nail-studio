export type Accent = "magenta" | "gold";

export type Studio = {
  name: string;
  city: string;
  address: string;
  whatsapp: string; // international format, digits only
  timezone: string;
  hours: Record<number, { start: string; end: string } | null>; // 0=Sun ... 6=Sat
};

export type AddOn = {
  id: string;
  name: string;
  price: number;
  durationMin?: number;
  tag?: "popular" | "value" | "care";
};

// --- Nail Designer (option A: "Designer Lite") ---
export type NailShape = "almendra" | "coffin" | "square" | "oval";
export type NailLength = "corto" | "medio" | "largo";

// Material/finish for the base color. Kept optional for backwards compatibility
// with previously persisted designs in localStorage.
export type NailFinish = "matte" | "glossy" | "metallic";

export type NailBase =
  | { kind: "solid"; color: string; finish?: NailFinish }
  | { kind: "french"; baseColor: string; tipColor: string; finish?: NailFinish }
  | { kind: "ombre"; from: string; to: string; finish?: NailFinish };

export type NailComplexity = "simple" | "media" | "pro";

export type NailDesign = {
  id: string;
  createdAtISO: string;
  shape: NailShape;
  length: NailLength;
  base: NailBase;
  stickers: ("line" | "dots" | "heart" | "star" | "flower")[];
  complexity: NailComplexity;

  // Derived values used to connect with booking flow
  label: string;
  recommended: {
    serviceId: string;
    techniqueId: string;
    addOnIds: string[];
    notes: string;
  };
};

export type Service = {
  id: string;
  name: string;
  category: string;
  durationMin: number;
  priceFrom: number;
  recommendedFor: string[];
  restrictions?: string[];
  addons: AddOn[];
  hero?: boolean;
};

export type Technique = {
  id: string;
  name: string;
  note?: string;
  weekly: Record<number, { start: string; end: string } | null>;
};

export type Testimonial = {
  id: string;
  name: string;
  stars: 4 | 5;
  text: string;
  service: string;
};

export type GalleryItem = {
  id: string;
  title: string;
  style: "French" | "Gel" | "Kapping" | "Nail art";
  tags: string[];
};

export type Rules = {
  bufferMin: number;
  depositPolicy: { enabled: boolean; amount: number; text: string };
  cancellationPolicy: string;
};

export type BookingStatus = "scheduled" | "confirmed" | "completed" | "no-show" | "canceled";

export type Client = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  visits: number;
  lastVisitISO?: string;
};

export type Appointment = {
  id: string;
  createdAtISO: string;
  serviceId: string;
  techniqueId: string;
  startISO: string;
  endISO: string;        // service end
  blockedEndISO: string; // includes buffer
  addOnIds: string[];
  total: number;
  client: { name: string; phone: string; email?: string };
  notes?: string;
  design?: {
    id: string;
    label: string;
    shape: NailShape;
    length: NailLength;
    base: NailBase;
    stickers: NailDesign["stickers"];
    complexity: NailComplexity;
  };
  noShowRisk: { score: number; label: "bajo" | "medio" | "alto" };
  status: BookingStatus;
};

export type AutomationLog = {
  id: string;
  appointmentId: string;
  createdAtISO: string;
  type: "calendar" | "whatsapp" | "reminder-2h" | "deposit-suggested";
  message: string;
};
