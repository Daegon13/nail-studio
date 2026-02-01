"use client";

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { buildICS } from "@/lib/ics";
import { studio, services, techniques, rules } from "@/data/nails";
import type { Appointment } from "@/types";
import { formatUYU } from "@/lib/format";
import { format } from "date-fns";
import { CalendarPlus, MessageCircle, ShieldCheck } from "lucide-react";

export function ConfirmTools({ appt }: { appt: Appointment }) {
  const service = services.find((s) => s.id === appt.serviceId)!;
  const tech = techniques.find((t) => t.id === appt.techniqueId)!;
  const start = new Date(appt.startISO);
  const end = new Date(appt.endISO);

  const dateLabel = format(start, "EEE d MMM · HH:mm");
  const title = `${studio.name} — ${service.name}`;
  const desc =
    `Servicio: ${service.name}\n` +
    `Técnica: ${tech.name}\n` +
    (appt.design ? `Diseño: ${appt.design.label}\n` : "") +
    `Total estimado: ${formatUYU(appt.total)}\n` +
    `Política: ${rules.cancellationPolicy}`;
  const location = `${studio.address}, ${studio.city}`;
  const ics = buildICS({ title, description: desc, location, start, end });

  const waText =
    `Hola ${studio.name}!\n\n` +
    `Confirmo mi turno:\n` +
    `• ${service.name}\n` +
    `• Técnica: ${tech.name}\n` +
    (appt.design ? `• Diseño: ${appt.design.label}\n` : "") +
    `• ${dateLabel}\n` +
    `• Total estimado: ${formatUYU(appt.total)}\n\n` +
    `Nombre: ${appt.client.name}\n` +
    `Gracias!`;
  const waLink = `https://wa.me/${studio.whatsapp}?text=${encodeURIComponent(waText)}`;

  function downloadICS() {
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `turno-${studio.name.replace(/\s+/g, "-").toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border border-border bg-card p-5 md:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">¡Listo! Turno reservado</div>
            <div className="mt-1 text-xs text-fg/60">{dateLabel} · {tech.name}</div>
          </div>
          <Badge variant="accent">{formatUYU(appt.total)}</Badge>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button onClick={downloadICS} className={buttonClass({ variant: "secondary", className: "justify-between" })}>
            Agregar al calendario (ICS)
            <CalendarPlus className="h-4 w-4" />
          </button>
          <a href={waLink} target="_blank" rel="noreferrer" className={buttonClass({ className: "justify-between" })}>
            WhatsApp confirmación
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-4 rounded-2xl bg-muted p-4 text-sm text-fg/75">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 text-accent" /> Checklist rápido
          </div>
          <ul className="mt-2 list-disc pl-5 text-sm">
            <li>Llegá 5 min antes</li>
            <li>Uñas sin aceite/crema (mejor adhesión)</li>
            <li>Si querés nail art, traé referencia (opcional)</li>
            <li>Reprogramación con 12h de anticipación</li>
          </ul>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/adminv1" className={buttonClass({ variant: "ghost" })}>Ver en Admin</Link>
          <Link href="/galeria" className={buttonClass({ variant: "ghost" })}>Inspiración</Link>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-sm font-semibold">Próximo paso (demo)</div>
        <p className="mt-2 text-sm text-fg/70">
          En un producto real, acá dispararíamos automatizaciones: recordatorio 2h antes, re-confirmación, y políticas de seña según riesgo.
        </p>
        <div className="mt-3 rounded-xl bg-bg p-3 text-xs text-fg/65">
          Tip conversión: si el riesgo fue alto, sugerí seña + confirmación rápida por WhatsApp.
        </div>
      </div>
    </div>
  );
}
