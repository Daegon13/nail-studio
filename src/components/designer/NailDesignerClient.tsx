"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { services, techniques } from "@/data/nails";
import type { Inspiration, NailBase, NailComplexity, NailFinish, NailLength, NailShape } from "@/types";
import { useDesignStore } from "@/store/designStore";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { formatUYU, cx } from "@/lib/format";
import { decodeSharePayload, encodeSharePayload } from "@/lib/share";
import { NailPreview } from "@/components/designer/NailPreview";
import { HandPreview } from "@/components/designer/HandPreview";
import { ColorLab } from "@/components/designer/ColorLab";
import { InspirationImport } from "@/components/designer/InspirationImport";
import { Copy, Share2, Trash2, Wand2 } from "lucide-react";
import { EditorAccordion } from "@/components/designer/EditorAccordion";

type Step = 1 | 2 | 3 | 4 | 5;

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

const shapes: { id: NailShape; title: string; desc: string }[] = [
  { id: "almendra", title: "Almendra", desc: "Elegante, estiliza." },
  { id: "coffin", title: "Coffin", desc: "Moderna, más impacto." },
  { id: "square", title: "Square", desc: "Clásica, prolija." },
  { id: "oval", title: "Oval", desc: "Suave, natural." }
];

const lengths: { id: NailLength; title: string; desc: string }[] = [
  { id: "corto", title: "Corto", desc: "Práctico, minimal." },
  { id: "medio", title: "Medio", desc: "Equilibrio ideal." },
  { id: "largo", title: "Largo", desc: "Extensiones / presencia." }
];

const finishes: { id: NailFinish; title: string; desc: string; hint: string }[] = [
  { id: "glossy", title: "Brillante", desc: "Efecto ‘glass’ y look premium.", hint: "recomendado" },
  { id: "matte", title: "Mate", desc: "Suave, moderno, elegante.", hint: "tendencia" },
  { id: "metallic", title: "Metalizado", desc: "Chrome/metallic: sube el impacto.", hint: "upsell" }
];

const complexities: { id: NailComplexity; title: string; desc: string; hint: string }[] = [
  { id: "simple", title: "Simple", desc: "Color limpio, sin detalle.", hint: "Reserva más rápida" },
  { id: "media", title: "Media", desc: "1–2 detalles finos.", hint: "Upsell suave" },
  { id: "pro", title: "Pro", desc: "Nail art + detalle.", hint: "Puede sugerir seña" }
];

const stickers: { id: "line" | "dots" | "heart" | "star" | "flower"; title: string }[] = [
  { id: "line", title: "Línea fina" },
  { id: "dots", title: "Dots" },
  { id: "heart", title: "Heart" },
  { id: "star", title: "Star" },
  { id: "flower", title: "Flor" }
];

const DEFAULT_PICKS = ["#f2d7df", "#eaded2", "#f5f1eb", "#d7c0d0", "#f7c8d8", "#e6c2b2", "#d8b4a0"];

type ApplyTarget = "base" | "tip" | "from" | "to";

export function NailDesignerClient() {
  const router = useRouter();
  const params = useSearchParams();
  const designs = useDesignStore((s) => s.designs);
  const save = useDesignStore((s) => s.save);
  const remove = useDesignStore((s) => s.remove);

  const [step, setStep] = useState<Step>(1);
  const [shape, setShape] = useState<NailShape>("almendra");
  const [length, setLength] = useState<NailLength>("corto");
  const [base, setBase] = useState<NailBase>({ kind: "solid", color: "#f2d7df" });
  const [finish, setFinish] = useState<NailFinish>("glossy");
  const [previewMode, setPreviewMode] = useState<"nails" | "hand">("hand");
  const [skinTone, setSkinTone] = useState<"light" | "medium" | "deep">("light");
  const [inspiration, setInspiration] = useState<Inspiration | undefined>(undefined);
  const [applyTarget, setApplyTarget] = useState<ApplyTarget>("base");
  const [pickedStickers, setPickedStickers] = useState<(typeof stickers)[number]["id"][]>([]);
  const [complexity, setComplexity] = useState<NailComplexity>("simple");

const [copied, setCopied] = useState(false);

const shareUrl = useMemo(() => {
  const payload: SharePayloadV1 = {
    v: 1,
    shape,
    length,
    base,
    finish,
    stickers: pickedStickers,
    complexity,
    inspiration: inspiration?.palette?.length
      ? { palette: inspiration.palette.slice(0, 8), fileName: inspiration.fileName }
      : undefined
  };

  const token = encodeSharePayload(payload);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  // Share links should open a conversion-friendly preview page (no editor friction).
  // The preview page still lets users jump into the editor if they want to tweak.
  return `${origin}/share?d=${token}`;
}, [shape, length, base, finish, pickedStickers, complexity, inspiration]);

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  } catch {
    // Ignore (clipboard permission / insecure context)
  }
}

function openWhatsAppShare() {
  const msg = `Te paso el diseño que armé. ¿Lo hacemos así?\n${shareUrl}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  window.open(wa, "_blank", "noopener,noreferrer");
}

  const palette = inspiration?.palette ?? [];

  const draft = useMemo(
    () => ({ shape, length, base, finish, inspiration, stickers: pickedStickers, complexity }),
    [shape, length, base, finish, inspiration, pickedStickers, complexity]
  );

  // --- Load from share link (no backend) ---
  const [shareLoaded, setShareLoaded] = useState(false);
  useEffect(() => {
  if (shareLoaded) return;
  const token = params.get("d");
  if (!token) return;
  const payload = decodeSharePayload<SharePayloadV1>(token);
  if (!payload || payload.v !== 1) return;

  setShape(payload.shape);
  setLength(payload.length);
  setBase(payload.base);
  if (payload.finish) setFinish(payload.finish);
  setPickedStickers((payload.stickers ?? []) as any);
  setComplexity(payload.complexity ?? "simple");

  // keep inspiration tiny: palette + filename only
  if (payload.inspiration?.palette?.length) {
    setInspiration({ palette: payload.inspiration.palette, fileName: payload.inspiration.fileName });
  }

  // jump to step 3 (color) so user can tweak instantly
  setStep(3);
  setShareLoaded(true);
  }, [params, shareLoaded]);


  const recommendation = useMemo(() => {
    // Usa las mismas heurísticas del store, pero mostrando info "en vivo".
    // Guard: el store es la fuente de verdad al guardar, acá solo estimamos.
    // Servicio
    const svc =
      length === "largo"
        ? services.find((s) => s.id === "svc-softgel")
        : complexity !== "simple" && length === "medio"
        ? services.find((s) => s.id === "svc-kapping")
        : services.find((s) => s.id === "svc-gel-base");
    const service = svc ?? services[0];

    const wantsArt = complexity === "pro" || pickedStickers.length > 0 || base.kind !== "solid" || finish === "metallic";
    const tech = wantsArt
      ? techniques.find((t) => t.id === "tech-mica")
      : service.id === "svc-softgel" || service.id === "svc-kapping"
      ? techniques.find((t) => t.id === "tech-romi")
      : techniques.find((t) => t.id === "tech-sofi");
    const technique = tech ?? techniques[0];

    const wants = {
      frenchOrOmbre: base.kind !== "solid",
      stickers: pickedStickers.length,
      mid: complexity === "media",
      pro: complexity === "pro",
      mediumLength: length === "medio",
      longLength: length === "largo",
      metallic: finish === "metallic"
    };

    const add = (id: string, list: string[]) =>
      service.addons.some((a) => a.id === id) && !list.includes(id) ? [...list, id] : list;
    let addOnIds: string[] = [];
    if (wants.frenchOrOmbre) addOnIds = add("a-diseno", addOnIds);
    if (wants.stickers) addOnIds = add("a-nailart-2", addOnIds);
    if (wants.metallic) addOnIds = add("a-chrome", addOnIds);
    if (wants.mid) {
      addOnIds = add("a-diseno", addOnIds);
      addOnIds = add("a-cuticula", addOnIds);
    }
    if (wants.pro) {
      addOnIds = add("a-nailart-2", addOnIds);
      addOnIds = add("a-diseno", addOnIds);
      addOnIds = add("a-cuticula", addOnIds);
    }
    if (wants.mediumLength) addOnIds = add("a-refuerzo", addOnIds);
    if (wants.longLength && complexity !== "simple") addOnIds = add("a-reparacion", addOnIds);

    const addOns = service.addons.filter((a) => addOnIds.includes(a.id));
    const total = service.priceFrom + addOns.reduce((s, a) => s + a.price, 0);
    const duration = service.durationMin + addOns.reduce((s, a) => s + (a.durationMin ?? 0), 0);

    return { service, technique, addOns, addOnIds, total, duration };
  }, [base.kind, complexity, finish, length, pickedStickers]);

  function toggleSticker(id: (typeof stickers)[number]["id"]) {
    setPickedStickers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function canNext() {
    if (step === 1) return !!shape;
    if (step === 2) return !!length;
    if (step === 3) return !!base;
    if (step === 4) return true;
    return true;
  }

  function next() {
    if (!canNext()) return;
    setStep((s) => Math.min(5, (s + 1) as Step));
  }

  function back() {
    setStep((s) => Math.max(1, (s - 1) as Step));
  }

  function saveDesignAndMaybeBook(goBook: boolean) {
    const design = save(draft);
    if (goBook) router.push(`/reservar?design=${encodeURIComponent(design.id)}`);
  }

  function setBaseKind(kind: "solid" | "french" | "ombre") {
    if (kind === "solid") {
      setBase({ kind: "solid", color: (base.kind === "solid" ? base.color : "#f2d7df") });
      setApplyTarget("base");
      return;
    }
    if (kind === "french") {
      setBase({ kind: "french", baseColor: "#f5f1eb", tipColor: "#ffffff" });
      setApplyTarget("base");
      return;
    }
    setBase({ kind: "ombre", from: "#f5f1eb", to: "#f2d7df" });
    setApplyTarget("from");
  }

  function applyColor(hex: string) {
    const tgt = effectiveApplyTarget;
    if (base.kind === "solid") {
      setBase({ kind: "solid", color: hex });
      return;
    }
    if (base.kind === "french") {
      if (tgt === "tip") setBase({ kind: "french", baseColor: base.baseColor, tipColor: hex });
      else setBase({ kind: "french", baseColor: hex, tipColor: base.tipColor });
      return;
    }
    // ombre
    if (tgt === "to") setBase({ kind: "ombre", from: base.from, to: hex });
    else setBase({ kind: "ombre", from: hex, to: base.to });
  }

  function autoApplyPalette() {
    if (!palette.length) return;
    const c1 = palette[0];
    const c2 = palette[1] ?? palette[0];
    if (base.kind === "solid") {
      setBase({ kind: "solid", color: c1 });
      return;
    }
    if (base.kind === "french") {
      setBase({ kind: "french", baseColor: c1, tipColor: c2 === c1 ? "#ffffff" : c2 });
      return;
    }
    setBase({ kind: "ombre", from: c1, to: c2 === c1 ? "#f2d7df" : c2 });
  }

  const applyTargets: { id: ApplyTarget; label: string }[] = useMemo(() => {
    if (base.kind === "solid") return [{ id: "base", label: "Base" }];
    if (base.kind === "french") return [
      { id: "base", label: "Base" },
      { id: "tip", label: "Punta" }
    ];
    return [
      { id: "from", label: "De" },
      { id: "to", label: "A" }
    ];
  }, [base.kind]);

  const effectiveApplyTarget = applyTargets.some((t) => t.id === applyTarget) ? applyTarget : applyTargets[0].id;

  return (
    <div className="grid gap-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="accent" className="mb-3">
            Feature diferenciador
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight">Diseñador Lite</h1>
          <p className="mt-1 text-sm text-fg/65">
            Un configurador guiado para elegir el set en 30–60s y reservar sin ir a WhatsApp.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="muted">Client-side</Badge>
          <Badge variant="accent">Persistencia local</Badge>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4 order-2 lg:order-1">
          <DesignerStepper step={step} />

          {step === 1 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">1) Forma</div>
              <p className="mt-1 text-sm text-fg/65">El look cambia mucho con la forma, así que lo elegimos primero.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {shapes.map((s) => (
                  <OptionCard
                    key={s.id}
                    active={shape === s.id}
                    title={s.title}
                    desc={s.desc}
                    onClick={() => setShape(s.id)}
                  />
                ))}
              </div>
            </Card>
          ) : null}

          {step === 2 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">2) Largo</div>
              <p className="mt-1 text-sm text-fg/65">Largo define técnica sugerida y posibles extensiones.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {lengths.map((l) => (
                  <OptionCard
                    key={l.id}
                    active={length === l.id}
                    title={l.title}
                    desc={l.desc}
                    onClick={() => setLength(l.id)}
                  />
                ))}
              </div>
            </Card>
          ) : null}

          {step === 3 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">3) Color y acabado</div>
              <p className="mt-1 text-sm text-fg/65">
                Elegí tipo de base, definí colores con precisión (hue/sat/brillo) y el material (mate/brillante/metalizado).
              </p>

              {/* Base kind */}
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <button
                  onClick={() => setBaseKind("solid")}
                  className={cx(
                    "rounded-2xl border p-4 text-left transition",
                    base.kind === "solid" ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  <div className={cx("text-sm font-semibold", base.kind === "solid" ? "text-accent" : "text-fg")}>Sólida</div>
                  <div className="mt-1 text-xs text-fg/65">Nude / Rosé / Milky</div>
                </button>

                <button
                  onClick={() => setBaseKind("french")}
                  className={cx(
                    "rounded-2xl border p-4 text-left transition",
                    base.kind === "french" ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  <div className={cx("text-sm font-semibold", base.kind === "french" ? "text-accent" : "text-fg")}>French</div>
                  <div className="mt-1 text-xs text-fg/65">Clásico + minimal.</div>
                </button>

                <button
                  onClick={() => setBaseKind("ombre")}
                  className={cx(
                    "rounded-2xl border p-4 text-left transition",
                    base.kind === "ombre" ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  <div className={cx("text-sm font-semibold", base.kind === "ombre" ? "text-accent" : "text-fg")}>Ombré</div>
                  <div className="mt-1 text-xs text-fg/65">Degradé suave.</div>
                </button>
              </div>

              {/* Finish */}
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {finishes.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFinish(f.id)}
                    className={cx(
                      "rounded-2xl border p-4 text-left transition",
                      finish === f.id ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className={cx("text-sm font-semibold", finish === f.id ? "text-accent" : "text-fg")}>{f.title}</div>
                      <Badge variant={finish === f.id ? "accent" : "muted"}>{f.hint}</Badge>
                    </div>
                    <div className="mt-2 text-xs text-fg/65">{f.desc}</div>
                  </button>
                ))}
              </div>

              {/* Inspiration import + palette */}
              <div className="mt-5">
                <InspirationImport
                  value={inspiration}
                  onChange={setInspiration}
                  onPickColor={(hex) => applyColor(hex)}
                />

                {palette.length ? (
                  <div className="mt-4 rounded-2xl border border-border bg-bg p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold">Aplicar paleta</div>
                        <div className="mt-1 text-xs text-fg/60">Elegí dónde aplicar el color, o usá Auto para llenar todo.</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={buttonClass({ variant: "secondary" })}
                          onClick={autoApplyPalette}
                        >
                          Auto aplicar
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {applyTargets.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={cx(
                            "rounded-full border px-3 py-1 text-xs font-semibold transition",
                            effectiveApplyTarget === t.id ? "border-accent bg-accent/10 text-accent" : "border-border bg-card text-fg/80 hover:bg-muted"
                          )}
                          onClick={() => setApplyTarget(t.id)}
                        >
                          {t.label}
                        </button>
                      ))}
                      <span className="text-xs text-fg/55">Click en un color de la paleta para aplicarlo.</span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Color controls */}
              <div className="mt-5 grid gap-3">
                {base.kind === "solid" ? (
                  <ColorLab
                    label="Color base"
                    valueHex={base.color}
                    onChange={(hex) => setBase({ kind: "solid", color: hex })}
                    palette={[...DEFAULT_PICKS, ...palette]}
                  />
                ) : null}

                {base.kind === "french" ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <ColorLab
                      label="Base"
                      valueHex={base.baseColor}
                      onChange={(hex) => setBase({ kind: "french", baseColor: hex, tipColor: base.tipColor })}
                      palette={[...DEFAULT_PICKS, ...palette]}
                    />
                    <ColorLab
                      label="Punta"
                      valueHex={base.tipColor}
                      onChange={(hex) => setBase({ kind: "french", baseColor: base.baseColor, tipColor: hex })}
                      palette={["#ffffff", ...DEFAULT_PICKS, ...palette]}
                    />
                  </div>
                ) : null}

                {base.kind === "ombre" ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <ColorLab
                      label="De"
                      valueHex={base.from}
                      onChange={(hex) => setBase({ kind: "ombre", from: hex, to: base.to })}
                      palette={[...DEFAULT_PICKS, ...palette]}
                    />
                    <ColorLab
                      label="A"
                      valueHex={base.to}
                      onChange={(hex) => setBase({ kind: "ombre", from: base.from, to: hex })}
                      palette={[...DEFAULT_PICKS, ...palette]}
                    />
                  </div>
                ) : null}
              </div>

              <div className="mt-4 text-xs text-fg/55">
                Nota: el acabado “Metalizado” habilita el add-on Chrome automáticamente (si está disponible en el servicio sugerido).
              </div>
            </Card>
          ) : null}

          {step === 4 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">4) Detalles</div>
              <p className="mt-1 text-sm text-fg/65">Elegí 0–3. Esto dispara técnica y add-ons recomendados.</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {stickers.map((s) => {
                  const active = pickedStickers.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => toggleSticker(s.id)}
                      className={cx(
                        "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition",
                        active ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                      )}
                    >
                      <div className={cx("text-sm font-semibold", active ? "text-accent" : "text-fg")}>{s.title}</div>
                      {active ? <Badge variant="accent">ok</Badge> : <Badge variant="muted">+</Badge>}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {step === 5 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">5) Complejidad</div>
              <p className="mt-1 text-sm text-fg/65">Ajusta el upsell y hace más real la duración estimada.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {complexities.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setComplexity(c.id)}
                    className={cx(
                      "rounded-2xl border p-4 text-left transition",
                      complexity === c.id ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className={cx("text-sm font-semibold", complexity === c.id ? "text-accent" : "text-fg")}>{c.title}</div>
                      <Badge variant={complexity === c.id ? "accent" : "muted"}>{c.hint}</Badge>
                    </div>
                    <div className="mt-2 text-xs text-fg/65">{c.desc}</div>
                  </button>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button
                  className={buttonClass({ variant: "secondary", className: "w-full" })}
                  onClick={() => saveDesignAndMaybeBook(false)}
                >
                  Guardar diseño
                </button>
                <button
                  className={buttonClass({ className: "w-full justify-between" })}
                  onClick={() => saveDesignAndMaybeBook(true)}
                >
                  Guardar y reservar
                  <Wand2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 text-xs text-fg/55">
                Se guarda en tu navegador (localStorage). En un producto real esto se asocia a la clienta.
              </div>
            </Card>
          ) : null}

          <div className="flex items-center justify-between">
            <button className={buttonClass({ variant: "ghost" })} onClick={back} disabled={step === 1}>
              Atrás
            </button>
            <button className={buttonClass()} onClick={next} disabled={!canNext() || step === 5}>
              Siguiente
            </button>
          </div>
        </div>

        <div className="space-y-4 order-1 lg:order-2">

          
<div className="sticky top-20 z-20 -mx-2 space-y-4 bg-bg/80 px-2 pb-2 backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:backdrop-blur-0"></div>
<Card className="p-4 shadow-soft">
  <div className="flex items-center justify-between gap-2">
    <div className="text-sm font-semibold">Preview</div>
    <div className="flex items-center gap-1 rounded-2xl bg-muted p-1">
      <button
        onClick={() => setPreviewMode("hand")}
        className={cx(
          "rounded-xl px-3 py-1 text-xs font-medium transition",
          previewMode === "hand" ? "bg-card shadow-soft" : "text-fg/70 hover:text-fg"
        )}
      >
        Mano
      </button>
      <button
        onClick={() => setPreviewMode("nails")}
        className={cx(
          "rounded-xl px-3 py-1 text-xs font-medium transition",
          previewMode === "nails" ? "bg-card shadow-soft" : "text-fg/70 hover:text-fg"
        )}
      >
        Uñas
      </button>
    </div>
  </div>

  <div className="mt-3 flex items-center justify-between gap-3">
    <div className="text-xs text-fg/60">Tono de piel</div>
    <div className="flex items-center gap-1 rounded-2xl bg-muted p-1">
      {(["light", "medium", "deep"] as const).map((t) => (
        <button
          key={t}
          onClick={() => setSkinTone(t)}
          className={cx(
            "rounded-xl px-3 py-1 text-xs font-medium transition",
            skinTone === t ? "bg-card shadow-soft" : "text-fg/70 hover:text-fg"
          )}
        >
          {t === "light" ? "Claro" : t === "medium" ? "Medio" : "Oscuro"}
        </button>
      ))}
    </div>
  </div>

  <div className="mt-3 flex gap-2">
    <button
      className={buttonClass({ variant: "secondary", className: "flex-1 justify-center gap-2" })}
      onClick={copyShareLink}
    >
      <Copy className="h-4 w-4" />
      {copied ? "Copiado" : "Copiar link"}
    </button>
    <button
      className={buttonClass({ variant: "ghost", className: "flex-1 justify-center gap-2" })}
      onClick={openWhatsAppShare}
    >
      <Share2 className="h-4 w-4" />
      WhatsApp
    </button>
  </div>

  <div className="mt-2 text-xs text-fg/55">Tip: el link abre una vista previa + CTA a reservar (y permite editar si querés).</div>
</Card>

{previewMode === "hand" ? (
  <HandPreview shape={shape} base={base} stickers={pickedStickers} finish={finish} skin={skinTone} />
) : (
  <NailPreview shape={shape} base={base} stickers={pickedStickers} finish={finish} />
)}
</div>

          <Card className="p-5">
            <div className="text-sm font-semibold">Recomendación (demo)</div>
            <p className="mt-1 text-xs text-fg/60">Se transforma en reserva con 1 click.</p>

            <div className="mt-4 grid gap-3">
              <Row label="Servicio" value={recommendation.service.name} />
              <Row label="Técnica" value={recommendation.technique.name} />
              <Row label="Duración" value={`${recommendation.duration} min`} />
              <Row label="Total estimado" value={formatUYU(recommendation.total)} />

              <div className="rounded-2xl bg-muted p-4 text-sm text-fg/75">
                <div className="font-semibold">Add-ons sugeridos</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recommendation.addOns.length ? (
                    recommendation.addOns.map((a) => (
                      <Badge key={a.id} variant="muted">
                        {a.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-fg/60">Ninguno (simple).</span>
                  )}
                </div>
              </div>

              {inspiration?.imageDataUrl ? (
                <div className="rounded-2xl border border-border bg-bg p-4 text-xs text-fg/65">
                  Inspiración guardada en el diseño (demo). Esto es oro para reducir idas y vueltas por WhatsApp.
                </div>
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Diseños guardados</div>
              <Badge variant="muted">{designs.length}</Badge>
            </div>
            <div className="mt-4 grid gap-2">
              {designs.length ? (
                designs.map((d) => (
                  <div key={d.id} className="flex items-center justify-between rounded-2xl border border-border bg-bg px-4 py-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="truncate text-sm font-semibold">{d.label}</div>
                        {d.inspiration?.imageDataUrl ? <Badge variant="muted">Inspo</Badge> : null}
                      </div>
                      <div className="mt-0.5 text-xs text-fg/60">
                        Servicio sugerido: {services.find((s) => s.id === d.recommended.serviceId)?.name ?? d.recommended.serviceId}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className={buttonClass({ variant: "secondary" })}
                        onClick={() => router.push(`/reservar?design=${encodeURIComponent(d.id)}`)}
                        title="Reservar con este diseño"
                      >
                        Reservar
                      </button>
                      <button className={buttonClass({ variant: "ghost" })} onClick={() => remove(d.id)} title="Eliminar">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-muted px-4 py-6 text-sm text-fg/70">Todavía no guardaste diseños.</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function DesignerStepper({ step }: { step: Step }) {
  const steps = [
    { n: 1, t: "Forma" },
    { n: 2, t: "Largo" },
    { n: 3, t: "Color" },
    { n: 4, t: "Detalles" },
    { n: 5, t: "Complejidad" }
  ] as const;

  return (
    <div className="grid gap-2 md:grid-cols-5">
      {steps.map((s) => (
        <div
          key={s.n}
          className={cx(
            "rounded-2xl border px-4 py-3 text-sm transition",
            step === s.n ? "border-accent bg-accent/10" : step > s.n ? "border-border bg-card" : "border-border bg-bg"
          )}
        >
          <div className={cx("text-xs", step === s.n ? "text-accent" : "text-fg/60")}>Paso {s.n}</div>
          <div className={cx("font-semibold", step === s.n ? "text-accent" : "text-fg")}>{s.t}</div>
        </div>
      ))}
    </div>
  );
}

function OptionCard({ active, title, desc, onClick }: { active: boolean; title: string; desc: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "rounded-2xl border p-4 text-left transition",
        active ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
      )}
    >
      <div className={cx("text-sm font-semibold", active ? "text-accent" : "text-fg")}>{title}</div>
      <div className="mt-1 text-xs text-fg/65">{desc}</div>
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg px-4 py-3 text-sm">
      <div className="text-fg/70">{label}</div>
      <div className="font-semibold text-fg">{value}</div>
    </div>
  );
}
