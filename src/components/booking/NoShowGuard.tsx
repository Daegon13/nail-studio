"use client";

import { Badge } from "@/components/ui/Badge";
import { ShieldAlert } from "lucide-react";

export function NoShowGuard(props: {
  risk: { score: number; label: "bajo" | "medio" | "alto" } | null;
  depositAmount?: number;
}) {
  if (!props.risk) return null;
  const v = props.risk;

  const badge = v.label === "alto" ? "danger" : v.label === "medio" ? "accent" : "success";

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold">
          <ShieldAlert className="h-4 w-4 text-accent" /> No-Show Guard
        </div>
        <Badge variant={badge as any}>
          {v.label.toUpperCase()} · {v.score}/100
        </Badge>
      </div>

      <p className="mt-2 text-sm text-fg/70">Estimación demo basada en horario, anticipación y si sos clienta nueva o repetidora.</p>

      {v.label === "alto" ? (
        <div className="mt-3 rounded-xl bg-muted px-4 py-3 text-sm text-fg/75">
          Para reducir faltas, te sugerimos:
          <ul className="mt-2 list-disc pl-5 text-sm">
            <li>Seña ({props.depositAmount ?? 0} UYU) para asegurar el turno</li>
            <li>Confirmación automática 2h antes (simulada)</li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
