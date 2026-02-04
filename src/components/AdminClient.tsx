"use client";

import { useMemo, useState } from "react";
import { useStudioStore } from "@/store/studioStore";
import { services, techniques } from "@/data/nails";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { formatUYU } from "@/lib/format";
import { format, isAfter, isBefore } from "date-fns";
import { Trash2 } from "lucide-react";

const statuses = ["scheduled", "confirmed", "completed", "no-show", "canceled"] as const;

export function AdminClient() {
  const appointments = useStudioStore((s) => s.appointments);
  const clients = useStudioStore((s) => s.clients);
  const logs = useStudioStore((s) => s.logs);
  const setStatus = useStudioStore((s) => s.setStatus);
  const remove = useStudioStore((s) => s.removeAppointment);

  const [filter, setFilter] = useState<(typeof statuses)[number] | "all">("all");

  const now = new Date();

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => (filter === "all" ? true : a.status === filter))
      .sort((a, b) => a.startISO.localeCompare(b.startISO));
  }, [appointments, filter]);

  const kpis = useMemo(() => {
    const upcoming = appointments.filter((a) => isAfter(new Date(a.startISO), now) && a.status !== "canceled");
    const highRisk = upcoming.filter((a) => a.noShowRisk.label === "alto");
    const avgTicket = appointments.length ? appointments.reduce((s, a) => s + a.total, 0) / appointments.length : 0;
    const noShows = appointments.filter((a) => a.status === "no-show").length;
    const completed = appointments.filter((a) => a.status === "completed").length;
    const rate = completed + noShows > 0 ? Math.round((noShows / (completed + noShows)) * 100) : 0;
    return { upcoming: upcoming.length, highRisk: highRisk.length, avgTicket, rate };
  }, [appointments, now]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const a of filtered) {
      const key = format(new Date(a.startISO), "yyyy-MM-dd");
      map.set(key, [...(map.get(key) ?? []), a]);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Admin v1</h1>
          <p className="mt-1 text-sm text-fg/65">Panel demo: agenda, clientes, No-Show Guard y automatizaciones simuladas.</p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="muted">Clientes: {clients.length}</Badge>
          <select
            className="h-10 rounded-xl border border-border bg-card px-3 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
          >
            <option value="all">Todos</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-4">
        <KPI title="Turnos próximos" value={String(kpis.upcoming)} hint="Próximos 30 días (demo)" />
        <KPI title="Riesgo alto" value={String(kpis.highRisk)} hint="Sugerir seña + reconfirmación" />
        <KPI title="Ticket promedio" value={formatUYU(kpis.avgTicket)} hint="Incluye add-ons" />
        <KPI title="No-show rate" value={`${kpis.rate}%`} hint="Basado en completados/no-show" />
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Agenda</div>
          <Badge variant="accent">Bloqueo de superposición</Badge>
        </div>

        <div className="mt-4 space-y-5">
          {grouped.length ? (
            grouped.map(([day, items]) => (
              <div key={day}>
                <div className="mb-2 text-xs font-medium text-fg/60">{format(new Date(day), "EEE d MMM")}</div>
                <div className="grid gap-2">
                  {items.map((a) => {
                    const svc = services.find((s) => s.id === a.serviceId);
                    const tech = techniques.find((t) => t.id === a.techniqueId);
                    const start = new Date(a.startISO);
                    const end = new Date(a.endISO);
                    const isPast = isBefore(end, now);

                    return (
                      <div key={a.id} className="flex flex-col gap-2 rounded-2xl border border-border bg-bg p-4 md:flex-row md:items-center md:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="text-sm font-semibold">{svc?.name ?? a.serviceId}</div>
                            <Badge variant={a.noShowRisk.label === "alto" ? "danger" : a.noShowRisk.label === "medio" ? "accent" : "success"}>
                              {a.noShowRisk.label} · {a.noShowRisk.score}
                            </Badge>
                            <Badge variant="muted">{tech?.name ?? a.techniqueId}</Badge>
                          </div>
                          <div className="mt-1 text-xs text-fg/60">
                            {format(start, "HH:mm")}–{format(end, "HH:mm")} · {a.client.name} · {formatUYU(a.total)}
                            {a.design ? (
                              <>
                                {" "}· <span className="font-medium">Diseño</span>: {a.design.label}
                                {a.design.inspiration?.imageDataUrl ? (
                                  <Badge variant="muted" className="ml-2">Inspo</Badge>
                                ) : null}
                              </>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            className="h-9 rounded-xl border border-border bg-card px-3 text-sm"
                            value={a.status}
                            onChange={(e) => setStatus(a.id, e.target.value as any)}
                          >
                            {statuses.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <button
                            className={buttonClass({ variant: "ghost" })}
                            onClick={() => remove(a.id)}
                            title="Eliminar (demo)"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>

                          {isPast ? <Badge variant="muted">Pasado</Badge> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-muted px-4 py-6 text-sm text-fg/70">
              No hay turnos todavía. Creá uno en <span className="font-medium">/reservar</span>.
            </div>
          )}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Clientes</div>
            <Badge variant="muted">Mock CRM</Badge>
          </div>

          <div className="mt-4 grid gap-2">
            {clients.slice().sort((a, b) => b.visits - a.visits).slice(0, 8).map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-2xl border border-border bg-bg px-4 py-3">
                <div>
                  <div className="text-sm font-semibold">{c.name}</div>
                  <div className="text-xs text-fg/60">{c.phone} · {c.visits} visitas</div>
                </div>
                <Badge variant={c.visits >= 2 ? "success" : "muted"}>{c.visits >= 2 ? "Repetidora" : "Nueva"}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Automatizaciones (simuladas)</div>
            <Badge variant="accent">Logs</Badge>
          </div>

          <div className="mt-4 space-y-2">
            {logs.slice(0, 10).map((l) => (
              <div key={l.id} className="rounded-2xl border border-border bg-bg px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-medium text-fg/70">{l.type}</div>
                  <div className="text-xs text-fg/55">{format(new Date(l.createdAtISO), "HH:mm")}</div>
                </div>
                <div className="mt-1 text-sm text-fg/75">{l.message}</div>
              </div>
            ))}
            {!logs.length ? (
              <div className="rounded-2xl bg-muted px-4 py-6 text-sm text-fg/70">
                Cuando confirmes un turno, se registran acciones simuladas (ICS, WhatsApp, recordatorio, seña).
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}

function KPI({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card className="p-5">
      <div className="text-xs font-medium text-fg/60">{title}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-fg/55">{hint}</div>
    </Card>
  );
}
