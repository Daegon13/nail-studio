"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { services, techniques, rules, studio } from "@/data/nails";
import type { Inspiration, NailBase, NailComplexity, NailFinish, NailLength, NailShape } from "@/types";
import { decodeSharePayload } from "@/lib/share";
import { formatUYU, cx } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { HandPreview } from "@/components/designer/HandPreview";
import { NailPreview } from "@/components/designer/NailPreview";
import { ArrowRight, Pencil, Sparkles } from "lucide-react";

type SharePayloadV1 = {
  v: 1;
  shape: NailShape;
  length: NailLength;
  base: NailBase;
  finish?: NailFinish;
  stickers: string[];
  complexity: NailComplexity;
  inspiration?: { palette?: string[]; fileName?: string };
};

function labelFor(d: {
  shape: NailShape;
  length: NailLength;
  base: NailBase;
  finish?: NailFinish;
  complexity: NailComplexity;
}) {
  const shape = d.shape === "almendra" ? "Almendra" : d.shape === "coffin" ? "Coffin" : d.shape === "square" ? "Square" : "Oval";
  const length = d.length === "corto" ? "Corto" : d.length === "medio" ? "Medio" : "Largo";
  const base = d.base.kind === "solid" ? "Sólida" : d.base.kind === "french" ? "French" : "Ombré";
  const fin = (d.finish ?? "glossy") === "glossy" ? "Brillante" : (d.finish ?? "glossy") === "matte" ? "Mate" : "Metalizado";
  const comp = d.complexity === "simple" ? "Simple" : d.complexity === "media" ? "Media" : "Pro";
  return `${shape} · ${length} · ${base} · ${fin} · ${comp}`;
}

function computeRecommendation(d: {
  length: NailLength;
  base: NailBase;
  finish?: NailFinish;
  stickers: string[];
  complexity: NailComplexity;
}) {
  const svc =
    d.length === "largo"
      ? services.find((s) => s.id === "svc-softgel")
      : d.complexity !== "simple" && d.length === "medio"
      ? services.find((s) => s.id === "svc-kapping")
      : services.find((s) => s.id === "svc-gel-base");
  const service = svc ?? services[0];

  const wantsArt = d.complexity === "pro" || d.stickers.length > 0 || d.base.kind !== "solid" || d.finish === "metallic";
  const tech = wantsArt
    ? techniques.find((t) => t.id === "tech-mica")
    : service.id === "svc-softgel" || service.id === "svc-kapping"
    ? techniques.find((t) => t.id === "tech-romi")
    : techniques.find((t) => t.id === "tech-sofi");
  const technique = tech ?? techniques[0];

  const add = (id: string, list: string[]) =>
    service.addons.some((a) => a.id === id) && !list.includes(id) ? [...list, id] : list;

  let addOnIds: string[] = [];
  if (d.base.kind !== "solid") addOnIds = add("a-diseno", addOnIds);
  if (d.stickers.length) addOnIds = add("a-nailart-2", addOnIds);
  if (d.finish === "metallic") addOnIds = add("a-chrome", addOnIds);

  if (d.complexity === "media") {
    addOnIds = add("a-diseno", addOnIds);
    addOnIds = add("a-cuticula", addOnIds);
  }
  if (d.complexity === "pro") {
    addOnIds = add("a-nailart-2", addOnIds);
    addOnIds = add("a-diseno", addOnIds);
    addOnIds = add("a-cuticula", addOnIds);
  }

  if (d.length === "medio") addOnIds = add("a-refuerzo", addOnIds);
  if (d.length === "largo" && d.complexity !== "simple") addOnIds = add("a-reparacion", addOnIds);

  const addOns = service.addons.filter((a) => addOnIds.includes(a.id));
  const total = service.priceFrom + addOns.reduce((s, a) => s + a.price, 0);
  const duration = service.durationMin + addOns.reduce((s, a) => s + (a.durationMin ?? 0), 0);

  return { service, technique, addOns, addOnIds, total, duration };
}

export function ShareClient({ token }: { token: string }) {
  const router = useRouter();
  const [previewMode, setPreviewMode] = useState<"hand" | "nails">("hand");
  const [skinTone, setSkinTone] = useState<"light" | "medium" | "deep">("medium");

  const payload = useMemo(() => {
    if (!token) return null;
    const p = decodeSharePayload<SharePayloadV1>(token);
    if (!p || p.v !== 1) return null;
    return p;
  }, [token]);

  const draft = useMemo(() => {
    if (!payload) return null;
    const inspiration: Inspiration | undefined = payload.inspiration?.palette?.length
      ? { palette: payload.inspiration.palette, fileName: payload.inspiration.fileName }
      : undefined;

    return {
      shape: payload.shape,
      length: payload.length,
      base: payload.base,
      finish: payload.finish ?? "glossy",
      stickers: payload.stickers ?? [],
      complexity: payload.complexity ?? "simple",
      inspiration
    };
  }, [payload]);

  const rec = useMemo(() => (draft ? computeRecommendation(draft) : null), [draft]);

  if (!token || !payload || !draft || !rec) {
    return (
      <div className="grid gap-4">
        <header className="flex items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-sm text-fg/70">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/20">
                <Sparkles className="h-4 w-4" />
              </span>
              {studio.name}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Link de diseño inválido</h1>
            <p className="text-sm text-fg/65">Pedile a la persona que te lo reenvíe. (Este demo no usa backend).</p>
          </div>
        </header>

        <Card className="p-5">
          <div className="text-sm text-fg/75">Tip: el link debería verse así: <span className="font-mono text-xs">/share?d=...</span></div>
        </Card>
      </div>
    );
  }

  const title = labelFor(draft);

  return (
    <div className="grid gap-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-fg/70">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-fg">{studio.name}</div>
              <div className="text-xs text-fg/60">Diseño compartido · listo para reservar</div>
            </div>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-fg/65">Abrís, mirás el set y reservás. Sin formularios largos.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="muted">Client-side</Badge>
          <Badge variant="accent">CTA 1 click</Badge>
          <Badge variant="muted">Buffer {rules.bufferMin} min</Badge>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-sm font-semibold">Preview</div>
                <div className="text-xs text-fg/60">Modo mano reduce dudas (conversion).</div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-full border border-border bg-bg p-1">
                  <button
                    className={cx(
                      "rounded-full px-3 py-1 text-xs transition",
                      previewMode === "hand" ? "bg-accent text-accent-foreground" : "text-fg/70 hover:text-fg"
                    )}
                    onClick={() => setPreviewMode("hand")}
                  >
                    Mano
                  </button>
                  <button
                    className={cx(
                      "rounded-full px-3 py-1 text-xs transition",
                      previewMode === "nails" ? "bg-accent text-accent-foreground" : "text-fg/70 hover:text-fg"
                    )}
                    onClick={() => setPreviewMode("nails")}
                  >
                    Uñas
                  </button>
                </div>

                <div className="flex items-center gap-1 rounded-full border border-border bg-bg p-1">
                  <span className="px-2 text-xs text-fg/60">Tono</span>
                  {([
                    ["light", "Claro"],
                    ["medium", "Medio"],
                    ["deep", "Oscuro"]
                  ] as const).map(([id, label]) => (
                    <button
                      key={id}
                      className={cx(
                        "rounded-full px-3 py-1 text-xs transition",
                        skinTone === id ? "bg-muted text-fg" : "text-fg/70 hover:text-fg"
                      )}
                      onClick={() => setSkinTone(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4">
              {previewMode === "hand" ? (
                <HandPreview shape={draft.shape} base={draft.base} stickers={draft.stickers} finish={draft.finish} skin={skinTone} />
              ) : (
                <Card className="p-5">
                  <div className="text-sm font-semibold">Vista uñas</div>
                  <div className="mt-4">
                    <NailPreview shape={draft.shape} base={draft.base} finish={draft.finish} stickers={draft.stickers} />
                  </div>
                </Card>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold">Detalle del set</div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-border bg-bg p-4">
                <div className="text-xs text-fg/60">Servicio recomendado</div>
                <div className="mt-1 text-sm font-semibold">{rec.service.name}</div>
                <div className="mt-1 text-xs text-fg/60">{rec.service.durationMin} min · desde {formatUYU(rec.service.priceFrom)}</div>
              </div>
              <div className="rounded-2xl border border-border bg-bg p-4">
                <div className="text-xs text-fg/60">Técnica</div>
                <div className="mt-1 text-sm font-semibold">{rec.technique.name}</div>
                <div className="mt-1 text-xs text-fg/60">{rec.technique.note}</div>
              </div>
              <div className="rounded-2xl border border-border bg-bg p-4">
                <div className="text-xs text-fg/60">Estimación</div>
                <div className="mt-1 text-sm font-semibold">{formatUYU(rec.total)}</div>
                <div className="mt-1 text-xs text-fg/60">{rec.duration} min (sin backend)</div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-muted p-4 text-sm text-fg/75">
              <div className="font-semibold">Add-ons incluidos (recomendados)</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {rec.addOns.length ? (
                  rec.addOns.map((a) => (
                    <span key={a.id} className="inline-flex items-center gap-2 rounded-full border border-border bg-bg px-3 py-1 text-xs">
                      {a.name} <span className="text-fg/60">+{formatUYU(a.price)}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-fg/60">Sin add-ons extra para este set.</span>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Listo para reservar</div>
                <p className="mt-1 text-sm text-fg/65">Abrimos el flujo con el set prearmado (servicio/técnica/add-ons).</p>
              </div>
              <Badge variant="accent">{draft.complexity === "pro" ? "Pro" : draft.complexity === "media" ? "Media" : "Simple"}</Badge>
            </div>

            <div className="mt-4 grid gap-2">
              <button
                className={buttonClass({ className: "w-full justify-between" })}
                onClick={() => router.push(`/reservar?d=${encodeURIComponent(token)}`)}
              >
                Reservar este set
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                className={buttonClass({ variant: "secondary", className: "w-full justify-between" })}
                onClick={() => router.push(`/disenador?d=${encodeURIComponent(token)}`)}
              >
                Editar antes de reservar
                <Pencil className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-muted p-4 text-sm text-fg/75">
              <div className="font-semibold">Checklist rápido</div>
              <ul className="mt-2 list-disc pl-5 text-sm">
                <li>Llegar 5 min antes</li>
                <li>Uñas sin aceite/crema</li>
                <li>Si es un set Pro, puede sugerirse seña en hora pico</li>
              </ul>
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-semibold">Por qué esta página existe</div>
            <p className="mt-2 text-sm text-fg/70">
              En WhatsApp la gente decide en segundos. Esto muestra el diseño y convierte a reserva con menos fricción que abrir el editor.
            </p>
            <div className="mt-4 text-xs text-fg/60">
              Tip: este demo no usa backend. El link lleva el diseño serializado (base64-url) y se aplica en el flujo de reserva.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
