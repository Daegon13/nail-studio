"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { services, techniques } from "@/data/nails";
import type { NailBase, NailComplexity, NailFinish, NailLength, NailShape } from "@/types";
import { useDesignStore } from "@/store/designStore";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { formatUYU, cx } from "@/lib/format";
import { NailPreview } from "@/components/designer/NailPreview";
import { ColorLab } from "@/components/designer/ColorLab";
import { Trash2, Wand2 } from "lucide-react";

type Step = 1 | 2 | 3 | 4 | 5;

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

export function NailDesignerClient() {
  const router = useRouter();
  const designs = useDesignStore((s) => s.designs);
  const save = useDesignStore((s) => s.save);
  const remove = useDesignStore((s) => s.remove);

  const [step, setStep] = useState<Step>(1);
  const [shape, setShape] = useState<NailShape>("almendra");
  const [length, setLength] = useState<NailLength>("corto");
  const [base, setBase] = useState<NailBase>({ kind: "solid", color: "#f2d7df", finish: "glossy" });
  const [pickedStickers, setPickedStickers] = useState<(typeof stickers)[number]["id"][]>([]);
  const [complexity, setComplexity] = useState<NailComplexity>("simple");

  const draft = useMemo(
    () => ({ shape, length, base, stickers: pickedStickers, complexity }),
    [shape, length, base, pickedStickers, complexity]
  );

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

    const wantsArt = complexity === "pro" || pickedStickers.length > 0 || base.kind !== "solid";
    const tech = wantsArt
      ? techniques.find((t) => t.id === "tech-mica")
      : service.id === "svc-softgel" || service.id === "svc-kapping"
      ? techniques.find((t) => t.id === "tech-romi")
      : techniques.find((t) => t.id === "tech-sofi");
    const technique = tech ?? techniques[0];

    const wants = {
      frenchOrOmbre: base.kind !== "solid",
      metallic: (base.finish ?? "glossy") === "metallic",
      stickers: pickedStickers.length,
      mid: complexity === "media",
      pro: complexity === "pro",
      mediumLength: length === "medio",
      longLength: length === "largo"
    };

    const add = (id: string, list: string[]) => (service.addons.some((a) => a.id === id) && !list.includes(id) ? [...list, id] : list);
    let addOnIds: string[] = [];
    if (wants.metallic) addOnIds = add("a-chrome", addOnIds);
    if (wants.frenchOrOmbre) addOnIds = add("a-diseno", addOnIds);
    if (wants.stickers) addOnIds = add("a-nailart-2", addOnIds);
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
  }, [base.kind, base.finish, complexity, length, pickedStickers]);

  function toggleSticker(id: (typeof stickers)[number]["id"]) {
    setPickedStickers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function setFinish(finish: NailFinish) {
    setBase((b) => ({ ...b, finish } as NailBase));
  }

  function updateColor(part: "solid" | "base" | "tip" | "from" | "to", hex: string) {
    setBase((b) => {
      if (b.kind === "solid" && part === "solid") return { ...b, color: hex };
      if (b.kind === "french") {
        if (part === "base") return { ...b, baseColor: hex };
        if (part === "tip") return { ...b, tipColor: hex };
      }
      if (b.kind === "ombre") {
        if (part === "from") return { ...b, from: hex };
        if (part === "to") return { ...b, to: hex };
      }
      return b;
    });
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

  return (
    <div className="grid gap-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="accent" className="mb-3">Feature diferenciador</Badge>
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

      <div className="grid gap-6 md:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <DesignerStepper step={step} />

          {step === 1 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">1) Forma</div>
              <p className="mt-1 text-sm text-fg/65">El look cambia mucho con la forma, así que lo elegimos primero.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {shapes.map((s) => (
                  <OptionCard key={s.id} active={shape === s.id} title={s.title} desc={s.desc} onClick={() => setShape(s.id)} />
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
                  <OptionCard key={l.id} active={length === l.id} title={l.title} desc={l.desc} onClick={() => setLength(l.id)} />
                ))}
              </div>
            </Card>
          ) : null}

          {step === 3 ? (
            <Card className="p-5">
              <div className="text-sm font-semibold">3) Base</div>
              <p className="mt-1 text-sm text-fg/65">
                Elegí estilo de base, material y color. El material <span className="font-semibold">metalizado</span> habilita el upsell (Chrome).
              </p>

              {/* Base kind */}
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <button
                  onClick={() =>
                    setBase((b) => ({
                      kind: "solid",
                      color: b.kind === "solid" ? b.color : "#f2d7df",
                      finish: b.finish ?? "glossy"
                    }))
                  }
                  className={cx(
                    "rounded-2xl border p-4 text-left transition",
                    base.kind === "solid" ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  <div className={cx("text-sm font-semibold", base.kind === "solid" ? "text-accent" : "text-fg")}>Sólida</div>
                  <div className="mt-1 text-xs text-fg/65">Más rápida de reservar.</div>
                  <div className="mt-3 flex gap-2">
                    {["#f2d7df", "#eaded2", "#f5f1eb", "#d7c0d0"].map((c) => (
                      <button
                        key={c}
                        onClick={(e) => {
                          e.stopPropagation();
                          setBase((b) => ({ kind: "solid", color: c, finish: b.finish ?? "glossy" }));
                        }}
                        className={cx(
                          "h-8 w-8 rounded-full border border-border transition",
                          base.kind === "solid" && base.color.toLowerCase() === c.toLowerCase() ? "ring-2 ring-accent" : "hover:scale-[1.03]"
                        )}
                        style={{ background: c }}
                        title={c}
                      />
                    ))}
                  </div>
                </button>

                <button
                  onClick={() =>
                    setBase((b) => ({
                      kind: "french",
                      baseColor: b.kind === "french" ? b.baseColor : "#f5f1eb",
                      tipColor: b.kind === "french" ? b.tipColor : "#ffffff",
                      finish: b.finish ?? "glossy"
                    }))
                  }
                  className={cx(
                    "rounded-2xl border p-4 text-left transition",
                    base.kind === "french" ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  <div className={cx("text-sm font-semibold", base.kind === "french" ? "text-accent" : "text-fg")}>French</div>
                  <div className="mt-1 text-xs text-fg/65">Clásico y premium.</div>
                  <div className="mt-3 flex gap-2">
                    <div className="h-8 w-8 rounded-full border border-border" style={{ background: base.kind === "french" ? base.baseColor : "#f5f1eb" }} />
                    <div className="h-8 w-8 rounded-full border border-border" style={{ background: base.kind === "french" ? base.tipColor : "#ffffff" }} />
                  </div>
                </button>

                <button
                  onClick={() =>
                    setBase((b) => ({
                      kind: "ombre",
                      from: b.kind === "ombre" ? b.from : "#f5f1eb",
                      to: b.kind === "ombre" ? b.to : "#f2d7df",
                      finish: b.finish ?? "glossy"
                    }))
                  }
                  className={cx(
                    "rounded-2xl border p-4 text-left transition",
                    base.kind === "ombre" ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  <div className={cx("text-sm font-semibold", base.kind === "ombre" ? "text-accent" : "text-fg")}>Ombré</div>
                  <div className="mt-1 text-xs text-fg/65">Degradé suave.</div>
                  <div
                    className="mt-3 h-8 w-full rounded-full border border-border"
                    style={{
                      background:
                        base.kind === "ombre" ? `linear-gradient(90deg, ${base.from}, ${base.to})` : "linear-gradient(90deg, #f5f1eb, #f2d7df)"
                    }}
                  />
                </button>
              </div>

              {/* Material + color lab */}
              <div className="mt-5 grid gap-4">
                <div>
                  <div className="text-sm font-semibold">Material</div>
                  <p className="mt-1 text-xs text-fg/60">Cambia el acabado del preview. Metalizado puede sugerir el add-on "Chrome".</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <FinishCard
                      active={(base.finish ?? "glossy") === "glossy"}
                      title="Brillante"
                      desc="Look gel clásico."
                      onClick={() => setFinish("glossy")}
                    />
                    <FinishCard
                      active={(base.finish ?? "glossy") === "matte"}
                      title="Mate"
                      desc="Moderno, suave."
                      onClick={() => setFinish("matte")}
                    />
                    <FinishCard
                      active={(base.finish ?? "glossy") === "metallic"}
                      title="Metalizado"
                      desc="Chrome / espejo."
                      onClick={() => setFinish("metallic")}
                    />
                  </div>
                </div>

                <div>
                  <div className="text-sm font-semibold">Color</div>
                  <p className="mt-1 text-xs text-fg/60">Elegí cualquier tono + saturación + brillo. Quick picks para ir rápido.</p>

                  {base.kind === "solid" ? (
                    <div className="mt-3">
                      <ColorLab
                        label="Color principal"
                        value={base.color}
                        onChange={(hex) => updateColor("solid", hex)}
                        quickPicks={["#f5f1eb", "#f2d7df", "#eaded2", "#d7c0d0", "#b43b5e"]}
                      />
                    </div>
                  ) : null}

                  {base.kind === "french" ? (
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <ColorLab
                        label="Base"
                        value={base.baseColor}
                        onChange={(hex) => updateColor("base", hex)}
                        quickPicks={["#f5f1eb", "#eaded2", "#f2d7df", "#ffffff", "#f7f7f7"]}
                      />
                      <ColorLab
                        label="Punta"
                        value={base.tipColor}
                        onChange={(hex) => updateColor("tip", hex)}
                        quickPicks={["#ffffff", "#f7f7f7", "#f2d7df", "#b43b5e"]}
                      />
                    </div>
                  ) : null}

                  {base.kind === "ombre" ? (
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <ColorLab
                        label="De"
                        value={base.from}
                        onChange={(hex) => updateColor("from", hex)}
                        quickPicks={["#f5f1eb", "#eaded2", "#f2d7df", "#d7c0d0", "#b43b5e"]}
                      />
                      <ColorLab
                        label="A"
                        value={base.to}
                        onChange={(hex) => updateColor("to", hex)}
                        quickPicks={["#f2d7df", "#d7c0d0", "#b43b5e", "#ffffff"]}
                      />
                      <div className="md:col-span-2 flex items-center justify-end">
                        <button
                          className={buttonClass({ variant: "secondary" })}
                          onClick={() =>
                            setBase((b) => (b.kind === "ombre" ? { ...b, from: b.to, to: b.from } : b))
                          }
                        >
                          Invertir degradé
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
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
                <button className={buttonClass({ variant: "secondary", className: "w-full" })} onClick={() => saveDesignAndMaybeBook(false)}>
                  Guardar diseño
                </button>
                <button className={buttonClass({ className: "w-full justify-between" })} onClick={() => saveDesignAndMaybeBook(true)}>
                  Guardar y reservar
                  <Wand2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 text-xs text-fg/55">Se guarda en tu navegador (localStorage). En un producto real esto se asocia a la clienta.</div>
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

        <div className="space-y-4">
          <NailPreview shape={shape} base={base} stickers={pickedStickers} />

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
                    recommendation.addOns.map((a) => <Badge key={a.id} variant="muted">{a.name}</Badge>)
                  ) : (
                    <span className="text-xs text-fg/60">Ninguno (simple).</span>
                  )}
                </div>
              </div>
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
                      <div className="truncate text-sm font-semibold">{d.label}</div>
                      <div className="mt-0.5 text-xs text-fg/60">Servicio sugerido: {services.find((s) => s.id === d.recommended.serviceId)?.name ?? d.recommended.serviceId}</div>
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
    { n: 3, t: "Base" },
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

function FinishCard({
  active,
  title,
  desc,
  onClick
}: {
  active: boolean;
  title: string;
  desc: string;
  onClick: () => void;
}) {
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
