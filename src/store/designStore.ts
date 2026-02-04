"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Inspiration,
  NailBase,
  NailComplexity,
  NailDesign,
  NailFinish,
  NailLength,
  NailShape,
  Service,
  Technique
} from "@/types";
import { services, techniques } from "@/data/nails";

type DesignDraft = {
  shape: NailShape;
  length: NailLength;
  base: NailBase;
  stickers: NailDesign["stickers"];
  complexity: NailComplexity;
  finish?: NailFinish;
  inspiration?: Inspiration;
};

type DesignState = {
  designs: NailDesign[];
  save: (draft: DesignDraft) => NailDesign;
  remove: (id: string) => void;
  getById: (id: string) => NailDesign | undefined;
};

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function baseLabel(base: NailBase) {
  if (base.kind === "solid") return "Base sólida";
  if (base.kind === "french") return "French";
  return "Ombré";
}

function finishLabel(f?: NailFinish) {
  const fin = f ?? "glossy";
  return fin === "glossy" ? "Brillante" : fin === "matte" ? "Mate" : "Metalizado";
}

function shapeLabel(s: NailShape) {
  return s === "almendra" ? "Almendra" : s === "coffin" ? "Coffin" : s === "square" ? "Square" : "Oval";
}

function lengthLabel(l: NailLength) {
  return l === "corto" ? "Corto" : l === "medio" ? "Medio" : "Largo";
}

function complexityLabel(c: NailComplexity) {
  return c === "simple" ? "Simple" : c === "media" ? "Media" : "Pro";
}

function pickService(d: DesignDraft, svc: Service[]) {
  // Heurística simple pero "real": largo -> extensiones; media/pro + refuerzo -> kapping; resto -> gel base.
  if (d.length === "largo") return svc.find((s) => s.id === "svc-softgel") ?? svc[0];
  if (d.complexity !== "simple" && d.length === "medio") return svc.find((s) => s.id === "svc-kapping") ?? svc[0];
  return svc.find((s) => s.id === "svc-gel-base") ?? svc[0];
}

function pickTechnique(d: DesignDraft, serviceId: string, techs: Technique[]) {
  const wantsArt = d.complexity === "pro" || d.stickers.length > 0 || d.base.kind !== "solid" || d.finish === "metallic";
  if (wantsArt) return techs.find((t) => t.id === "tech-mica") ?? techs[0];
  if (serviceId === "svc-softgel" || serviceId === "svc-kapping") return techs.find((t) => t.id === "tech-romi") ?? techs[0];
  return techs.find((t) => t.id === "tech-sofi") ?? techs[0];
}

function pickAddOns(d: DesignDraft, service: Service) {
  const ids: string[] = [];
  const has = (id: string) => service.addons.some((a) => a.id === id);
  const add = (id: string) => {
    if (has(id) && !ids.includes(id)) ids.push(id);
  };

  // Base french/ombré = detalle seguro
  if (d.base.kind !== "solid") add("a-diseno");

  // Stickers / nail art => nailart
  if (d.stickers.length) add("a-nailart-2");

  // Acabado metálico => chrome
  if (d.finish === "metallic") add("a-chrome");

  // Complejidad sube upsell
  if (d.complexity === "media") {
    add("a-diseno");
    add("a-cuticula");
  }
  if (d.complexity === "pro") {
    add("a-nailart-2");
    add("a-diseno");
    add("a-cuticula");
  }

  // Largo medio (sin extensiones) suele pedir refuerzo
  if (d.length === "medio") add("a-refuerzo");

  // En extensiones, reparación aparece a veces
  if (d.length === "largo" && d.complexity !== "simple") add("a-reparacion");

  // Garantizar: solo addons existentes para ese servicio
  return ids.filter((id) => service.addons.some((a) => a.id === id));
}

function buildLabel(d: DesignDraft) {
  const base = baseLabel(d.base);
  const finish = finishLabel(d.finish);
  return `${shapeLabel(d.shape)} · ${lengthLabel(d.length)} · ${base} · ${finish} · ${complexityLabel(d.complexity)}`;
}

function buildNotes(d: DesignDraft) {
  const parts: string[] = [];
  parts.push(`Diseño: ${shapeLabel(d.shape)} ${lengthLabel(d.length)}`);
  parts.push(`Base: ${baseLabel(d.base)}`);
  parts.push(`Acabado: ${finishLabel(d.finish)}`);
  if (d.stickers.length) parts.push(`Detalles: ${d.stickers.join(", ")}`);
  if (d.inspiration?.imageDataUrl) parts.push("Inspo: referencia adjunta (demo)");
  parts.push(`Complejidad: ${complexityLabel(d.complexity)}`);
  return parts.join(" · ");
}

export const useDesignStore = create<DesignState>()(
  persist(
    (set, get) => ({
      designs: [],
      save: (draft) => {
        const service = pickService(draft, services);
        const technique = pickTechnique(draft, service.id, techniques);
        const addOnIds = pickAddOns(draft, service);
        const design: NailDesign = {
          id: uid("design"),
          createdAtISO: new Date().toISOString(),
          ...draft,
          label: buildLabel(draft),
          recommended: {
            serviceId: service.id,
            techniqueId: technique.id,
            addOnIds,
            notes: buildNotes(draft)
          }
        };

        set({ designs: [design, ...get().designs].slice(0, 12) });
        return design;
      },
      remove: (id) => set({ designs: get().designs.filter((d) => d.id !== id) }),
      getById: (id) => get().designs.find((d) => d.id === id)
    }),
    { name: "nails.designer.v1" }
  )
);
