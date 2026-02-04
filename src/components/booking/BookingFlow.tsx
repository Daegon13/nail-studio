"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { services, techniques, studio, rules } from "@/data/nails";
import { useDraftStore } from "@/store/draftStore";
import { useDesignStore } from "@/store/designStore";
import { useStudioStore } from "@/store/studioStore";
import { decodeSharePayload } from "@/lib/share";
import type { Inspiration, NailBase, NailComplexity, NailFinish, NailLength, NailShape } from "@/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatUYU, cx } from "@/lib/format";
import { buildSlots, suggestSlots } from "@/lib/schedule";
import { parseDayKey, dayKey } from "@/lib/time";
import { calcNoShowRisk } from "@/lib/noshow";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { AutoFillSuggestions } from "@/components/booking/AutoFillSuggestions";
import { UpsellDrawer } from "@/components/booking/UpsellDrawer";
import { NoShowGuard } from "@/components/booking/NoShowGuard";
import { ConfirmTools } from "@/components/booking/ConfirmTools";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { addMinutes } from "date-fns";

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

export function BookingFlow({
  preselectServiceId,
  designId,
  shareToken
}: {
  preselectServiceId?: string | null;
  designId?: string | null;
  shareToken?: string | null;
}) {
  const draft = useDraftStore();
  const set = useDraftStore((s) => s.set);
  const reset = useDraftStore((s) => s.reset);

  const appointments = useStudioStore((s) => s.appointments);
  const clients = useStudioStore((s) => s.clients);
  const createAppointment = useStudioStore((s) => s.createAppointment);

  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const designs = useDesignStore((s) => s.designs);
  const saveDesign = useDesignStore((s) => s.save);
  const designAppliedRef = useRef<string | null>(null);
  const shareAppliedRef = useRef<string | null>(null);

  useEffect(() => {
    if (preselectServiceId && !draft.serviceId && !designId) {
      set({ serviceId: preselectServiceId, step: 2 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectServiceId]);

  // If the user comes from /share?d=..., we import the payload into the design store (localStorage)
  // and apply the same prefill logic as /disenador -> /reservar.
  // This keeps the rest of the booking flow untouched and makes the feature "real" without backend.
  useEffect(() => {
    if (!shareToken) return;
    if (shareAppliedRef.current === shareToken) return;
    const payload = decodeSharePayload<SharePayloadV1>(shareToken);
    if (!payload || payload.v !== 1) return;

    const inspiration: Inspiration | undefined = payload.inspiration?.palette?.length
      ? { palette: payload.inspiration.palette, fileName: payload.inspiration.fileName }
      : undefined;

    const imported = saveDesign({
      shape: payload.shape,
      length: payload.length,
      base: payload.base,
      finish: payload.finish ?? "glossy",
      stickers: (payload.stickers ?? []) as any,
      complexity: payload.complexity ?? "simple",
      inspiration
    });

    set({
      designId: imported.id,
      serviceId: imported.recommended.serviceId,
      techniqueId: imported.recommended.techniqueId,
      addOnIds: imported.recommended.addOnIds,
      notes: imported.recommended.notes,
      step: 3
    });

    shareAppliedRef.current = shareToken;
    designAppliedRef.current = imported.id; // prevents duplicate re-apply effect
  }, [shareToken, saveDesign, set]);

  // If the user comes from /disenador, we prefill the flow with the recommended service/technique/add-ons.
  // This makes the demo feel like a "real product" and improves conversion.
  useEffect(() => {
    if (!designId) return;
    if (designAppliedRef.current === designId) return;
    const d = designs.find((x) => x.id === designId);
    if (!d) return;

    set({
      designId: d.id,
      serviceId: d.recommended.serviceId,
      techniqueId: d.recommended.techniqueId,
      addOnIds: d.recommended.addOnIds,
      notes: d.recommended.notes,
      step: 3
    });
    designAppliedRef.current = designId;
  }, [designId, designs, set]);

  const service = useMemo(() => services.find((s) => s.id === draft.serviceId) ?? null, [draft.serviceId]);
  const technique = useMemo(() => techniques.find((t) => t.id === draft.techniqueId) ?? null, [draft.techniqueId]);
  const design = useMemo(() => (draft.designId ? designs.find((d) => d.id === draft.designId) ?? null : null), [draft.designId, designs]);

  const openDates = useMemo(() => {
    const out: Date[] = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      if (studio.hours[d.getDay()]) out.push(d);
    }
    return out;
  }, []);

  // Ensure dateKey exists when entering step 3
  useEffect(() => {
    if (draft.step >= 3 && !draft.dateKey) {
      set({ dateKey: dayKey(openDates[0]) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.step]);

  const selectedDate = useMemo(() => (draft.dateKey ? parseDayKey(draft.dateKey) : openDates[0]), [draft.dateKey, openDates]);

  const selectedAddOns = useMemo(() => {
    if (!service) return [];
    return service.addons.filter((a) => draft.addOnIds.includes(a.id));
  }, [service, draft.addOnIds]);

  // Agenda realista: duración total = servicio + add-ons (si ya están preseleccionados, ej. desde /disenador)
  const durationMin = useMemo(() => {
    const base = service?.durationMin ?? 0;
    return base + selectedAddOns.reduce((s, a) => s + (a.durationMin ?? 0), 0);
  }, [service, selectedAddOns]);

  const [timeInvalidMsg, setTimeInvalidMsg] = useState<string | null>(null);

  const slots = useMemo(() => {
    if (!service || !technique) return [];
    return buildSlots({
      date: selectedDate,
      studio,
      technique,
      appointments,
      serviceDurationMin: durationMin || service.durationMin,
      bufferMin: rules.bufferMin
    });
  }, [service, technique, selectedDate, appointments, durationMin]);

  const suggestions = useMemo(() => {
    if (!service || !technique) return [];
    if (slots.length) return [];
    return suggestSlots({
      date: selectedDate,
      studio,
      techniques,
      appointments,
      serviceDurationMin: durationMin || service.durationMin,
      bufferMin: rules.bufferMin,
      selectedTechniqueId: technique.id
    });
  }, [service, technique, selectedDate, appointments, slots.length, durationMin]);

  const basePrice = service?.priceFrom ?? 0;
  const addOnTotal = selectedAddOns.reduce((s, a) => s + a.price, 0);
  const total = basePrice + addOnTotal;

  const isReturning = useMemo(() => {
    const phone = draft.client.phone.replace(/\D/g, "");
    return phone.length >= 7 && clients.some((c) => c.phone === phone);
  }, [draft.client.phone, clients]);

  const risk = useMemo(() => {
    if (!draft.startISO) return null;
    const start = new Date(draft.startISO);
    return calcNoShowRisk({ start, now: new Date(), isReturning });
  }, [draft.startISO, isReturning]);

  const canNext =
    (draft.step === 1 && !!draft.serviceId) ||
    (draft.step === 2 && !!draft.techniqueId) ||
    (draft.step === 3 && !!draft.startISO) ||
    (draft.step === 4 && draft.client.name.trim().length > 1 && draft.client.phone.replace(/\D/g, "").length >= 7);

  const canConfirm = canNext && draft.step === 5 && !!draft.startISO && !!service && !!technique;

  function next() {
    if (!canNext) return;
    set({ step: Math.min(5, (draft.step + 1) as any) });
  }
  function back() {
    set({ step: Math.max(1, (draft.step - 1) as any) });
  }

  function wouldConflict(startISO: string, techId: string, durMin: number) {
    const start = new Date(startISO);
    const end = addMinutes(start, durMin);
    const blockedEnd = addMinutes(end, rules.bufferMin);

    return appointments
      .filter((a) => a.status !== "canceled")
      .filter((a) => a.techniqueId === techId)
      .some((a) => {
        const aStart = new Date(a.startISO);
        const aBlockedEnd = new Date(a.blockedEndISO);
        return start < aBlockedEnd && aStart < blockedEnd;
      });
  }

  function toggleAddOn(id: string) {
    const next = draft.addOnIds.includes(id) ? draft.addOnIds.filter((x) => x !== id) : [...draft.addOnIds, id];
    set({ addOnIds: next });

    // Si ya eligió un horario, validamos que siga siendo válido con la nueva duración.
    // Si entra en conflicto, pedimos re-elegir slot (esto hace que la agenda se sienta realista).
    if (draft.startISO && service && technique) {
      const nextAddOns = service.addons.filter((a) => next.includes(a.id));
      const nextDuration = service.durationMin + nextAddOns.reduce((s, a) => s + (a.durationMin ?? 0), 0);
      const conflict = wouldConflict(draft.startISO, technique.id, nextDuration);
      if (conflict) {
        setTimeInvalidMsg("Ese horario ya no alcanza con los add-ons elegidos. Elegí otro horario cercano.");
        set({ step: 3, startISO: null });
      } else {
        setTimeInvalidMsg(null);
      }
    }
  }

  function pickSuggestion(s: any) {
    setTimeInvalidMsg(null);
    set({ techniqueId: s.techniqueId, dateKey: dayKey(s.start), startISO: s.start.toISOString(), step: 4 });
  }

  function confirm() {
    if (!service || !technique || !draft.startISO) return;

    // Safety: si por algún cambio de add-ons quedó un conflicto, pedimos re-elegir.
    if (wouldConflict(draft.startISO, technique.id, durationMin)) {
      setTimeInvalidMsg("Ese horario ya no está disponible con la duración actual. Elegí otro.");
      set({ step: 3, startISO: null });
      return;
    }

    const appt = createAppointment({
      serviceId: service.id,
      techniqueId: technique.id,
      startISO: draft.startISO,
      durationMin,
      bufferMin: rules.bufferMin,
      addOnIds: draft.addOnIds,
      total,
      design: design
        ? {
            id: design.id,
            label: design.label,
            shape: design.shape,
            length: design.length,
            base: design.base,
            stickers: design.stickers,
            complexity: design.complexity,
            finish: design.finish,
            inspiration: design.inspiration
          }
        : undefined,
      client: {
        name: draft.client.name.trim(),
        phone: draft.client.phone,
        email: draft.client.email?.trim() || undefined
      },
      notes: draft.notes?.trim() || undefined,
      depositSuggested: risk?.label === "alto" && rules.depositPolicy.enabled
    });

    setConfirmedId(appt.id);
    reset();
  }

  if (confirmedId) {
    const appt = useStudioStore.getState().appointments.find((a) => a.id === confirmedId);
    if (!appt) return null;
    return (
      <div className="space-y-4">
        <ConfirmTools appt={appt} />
        <button className={buttonClass({ variant: "secondary" })} onClick={() => setConfirmedId(null)}>
          Reservar otro turno
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Reservar</h1>
          <p className="mt-1 text-sm text-fg/65">Flujo realista: servicio → técnica → horario → datos → confirmación.</p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="muted">Buffer {rules.bufferMin} min</Badge>
          <Badge variant="accent">Persistencia local</Badge>
        </div>
      </header>

      <Stepper step={draft.step} />

      <div className="grid gap-4">
        {draft.step === 1 ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <div className="text-sm font-semibold">Elegí el servicio</div>
              <p className="mt-1 text-sm text-fg/65">Mostramos precio desde y duración para reducir dudas.</p>

              <div className="mt-4 grid gap-2">
                {services.map((s) => {
                  const active = draft.serviceId === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => set({ serviceId: s.id })}
                      className={cx(
                        "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition",
                        active ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                      )}
                    >
                      <div>
                        <div className={cx("text-sm font-semibold", active ? "text-accent" : "text-fg")}>{s.name}</div>
                        <div className="mt-0.5 text-xs text-fg/60">
                          {s.durationMin} min · desde {formatUYU(s.priceFrom)}
                        </div>
                      </div>
                      {s.hero ? <Badge variant="accent">Top</Badge> : <Badge variant="muted">{s.category}</Badge>}
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5">
              <div className="text-sm font-semibold">Por qué esto convierte</div>
              <p className="mt-2 text-sm text-fg/70">
                Menos pasos mentales: mostramos lo mínimo necesario para decidir, y dejamos que el upsell ocurra al final con el total en vivo.
              </p>
              <div className="mt-4 rounded-2xl bg-muted p-4 text-sm text-fg/75">
                <div className="font-semibold">Objetivo: reservar en &lt; 30s</div>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  <li>Servicios top visibles</li>
                  <li>CTA claro</li>
                  <li>Sin formularios largos al inicio</li>
                </ul>
              </div>
            </Card>
          </div>
        ) : null}

        {draft.step === 2 ? (
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Elegí tu técnica</div>
                <p className="mt-1 text-sm text-fg/65">Simula profesionales con disponibilidad semanal distinta.</p>
              </div>
              <Badge variant="muted">{service?.name ?? ""}</Badge>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {techniques.map((t) => {
                const active = draft.techniqueId === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => set({ techniqueId: t.id })}
                    className={cx(
                      "rounded-2xl border p-4 text-left transition",
                      active ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className={cx("text-sm font-semibold", active ? "text-accent" : "text-fg")}>{t.name}</div>
                      <Badge variant={active ? "accent" : "muted"}>{availabilityLabel(t.id, (durationMin || service?.durationMin) ?? 60, appointments)}</Badge>
                    </div>
                    <div className="mt-2 text-xs text-fg/65">{t.note}</div>
                  </button>
                );
              })}
            </div>
          </Card>
        ) : null}

        {draft.step === 3 ? (
          <div className="space-y-4">
            <SlotPicker
              dates={openDates}
              selectedDateKey={draft.dateKey}
              onSelectDate={(d) => set({ dateKey: dayKey(d), startISO: null })}
              slots={slots}
              selectedStartISO={draft.startISO}
              onSelectSlot={(start) => {
                setTimeInvalidMsg(null);
                set({ startISO: start.toISOString() });
              }}
            />

            <AutoFillSuggestions suggestions={suggestions} techniques={techniques} onPick={pickSuggestion} />
          </div>
        ) : null}

        {draft.step === 4 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {timeInvalidMsg ? (
              <Card className="md:col-span-2 border-accent bg-accent/10 p-4">
                <div className="text-sm font-semibold text-accent">Necesitamos ajustar el horario</div>
                <div className="mt-1 text-sm text-fg/75">{timeInvalidMsg}</div>
              </Card>
            ) : null}
            <Card className="p-5">
              <div className="text-sm font-semibold">Tus datos</div>
              <p className="mt-1 text-sm text-fg/65">Lo mínimo para confirmar + detectar clienta repetidora (mock).</p>

              <div className="mt-4 grid gap-3">
                <div>
                  <div className="mb-1 text-xs font-medium text-fg/70">Nombre</div>
                  <Input value={draft.client.name} onChange={(e) => set({ client: { ...draft.client, name: e.target.value } })} placeholder="Tu nombre" />
                </div>
                <div>
                  <div className="mb-1 text-xs font-medium text-fg/70">WhatsApp</div>
                  <Input value={draft.client.phone} onChange={(e) => set({ client: { ...draft.client, phone: e.target.value } })} placeholder="09 123 456" />
                  <div className="mt-1 text-xs text-fg/55">
                    {isReturning ? "Te reconocimos como clienta repetidora (demo)." : "Clienta nueva (demo)."}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-xs font-medium text-fg/70">Email (opcional)</div>
                  <Input value={draft.client.email ?? ""} onChange={(e) => set({ client: { ...draft.client, email: e.target.value } })} placeholder="tu@email.com" />
                </div>

                <div>
                  <div className="mb-1 text-xs font-medium text-fg/70">Preferencia (opcional)</div>
                  <Select value={draft.notes} onChange={(e) => set({ notes: e.target.value })}>
                    <option value="">Sin notas</option>
                    <option value="Quiero un look minimal">Quiero un look minimal</option>
                    <option value="Tengo uñas frágiles">Tengo uñas frágiles</option>
                    <option value="Quiero nail art con referencia">Quiero nail art con referencia</option>
                  </Select>
                </div>
              </div>
            </Card>

            <div className="space-y-4">
              <NoShowGuard risk={risk} depositAmount={rules.depositPolicy.amount} />
              {service ? (
                <UpsellDrawer basePrice={service.priceFrom} addOns={service.addons} selected={draft.addOnIds} onToggle={toggleAddOn} />
              ) : null}
            </div>
          </div>
        ) : null}

        {draft.step === 5 ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <div className="text-sm font-semibold">Confirmación</div>
              <p className="mt-1 text-sm text-fg/65">Revisá el resumen. Luego te damos ICS + WhatsApp + checklist.</p>

              <div className="mt-4 grid gap-3">
                <SummaryRow label="Servicio" value={service?.name ?? ""} />
                <SummaryRow label="Técnica" value={technique?.name ?? ""} />
                <SummaryRow label="Duración" value={`${durationMin} min`} />
                {design ? <SummaryRow label="Diseño" value={design.label} /> : null}
                <SummaryRow label="Total estimado" value={formatUYU(total)} />
                <SummaryRow label="Add-ons" value={draft.addOnIds.length ? `${draft.addOnIds.length} seleccionados` : "—"} />
                {risk ? <SummaryRow label="No-Show Guard" value={`${risk.label.toUpperCase()} · ${risk.score}/100`} /> : null}
                {risk?.label === "alto" && rules.depositPolicy.enabled ? (
                  <div className="rounded-2xl bg-muted p-4 text-sm text-fg/75">
                    Sugerencia: seña de <span className="font-semibold">{formatUYU(rules.depositPolicy.amount)}</span> para asegurar el turno.
                  </div>
                ) : null}
              </div>

              <div className="mt-5">
                <button
                  className={buttonClass({ className: "w-full justify-between" })}
                  disabled={!canConfirm}
                  onClick={confirm}
                >
                  Confirmar turno
                  <CheckCircle2 className="h-4 w-4" />
                </button>
                <div className="mt-2 text-xs text-fg/55">
                  Esto crea el turno en localStorage y registra automatizaciones simuladas para el Admin.
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <div className="text-sm font-semibold">Políticas claras</div>
              <p className="mt-2 text-sm text-fg/70">Menos no-shows: reglas visibles antes de confirmar.</p>
              <div className="mt-3 rounded-2xl bg-muted p-4 text-sm text-fg/75">
                <div className="font-semibold">{rules.depositPolicy.text}</div>
                <div className="mt-2 text-sm">{rules.cancellationPolicy}</div>
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={back} className={buttonClass({ variant: "ghost" })} disabled={draft.step === 1}>
          <ChevronLeft className="h-4 w-4" /> Atrás
        </button>

        <button onClick={next} className={buttonClass()} disabled={!canNext || draft.step === 5}>
          Siguiente <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function Stepper({ step }: { step: number }) {
  const steps = [
    { n: 1, t: "Servicio" },
    { n: 2, t: "Técnica" },
    { n: 3, t: "Horario" },
    { n: 4, t: "Datos" },
    { n: 5, t: "Confirmación" }
  ];
  return (
    <div className="grid gap-2 md:grid-cols-5">
      {steps.map((s) => (
        <div
          key={s.n}
          className={cx(
            "rounded-2xl border px-4 py-3 text-sm transition",
            step === s.n
              ? "border-accent bg-accent/10"
              : step > s.n
              ? "border-border bg-card"
              : "border-border bg-bg"
          )}
        >
          <div className={cx("text-xs", step === s.n ? "text-accent" : "text-fg/60")}>
            Paso {s.n}
          </div>
          <div className={cx("font-semibold", step === s.n ? "text-accent" : "text-fg")}>{s.t}</div>
        </div>
      ))}
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-bg px-4 py-3 text-sm">
      <div className="text-fg/70">{label}</div>
      <div className="font-semibold text-fg">{value}</div>
    </div>
  );
}

function availabilityLabel(techId: string, dur: number, appointments: any[]) {
  // quick heuristic: count slots for next 7 days with a 60min service
  const t = techniques.find((x) => x.id === techId);
  if (!t) return "—";
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    if (!studio.hours[d.getDay()]) continue;
    count += buildSlots({ date: d, studio, technique: t, appointments, serviceDurationMin: dur, bufferMin: rules.bufferMin }).length;
  }
  if (count === 0) return "Sin cupos";
  if (count < 10) return "Pocos cupos";
  return "Disponible";
}
