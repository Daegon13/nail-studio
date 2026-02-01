"use client";

import type { Technique } from "@/types";
import type { SlotSuggestion } from "@/lib/schedule";
import { labelDay, labelTime } from "@/lib/schedule";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Sparkles } from "lucide-react";

export function AutoFillSuggestions(props: {
  suggestions: SlotSuggestion[];
  techniques: Technique[];
  onPick: (s: SlotSuggestion) => void;
}) {
  if (!props.suggestions.length) return null;

  return (
    <div className="mt-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-accent" /> Auto-Fill Slots
        </div>
        <Badge variant="accent">Recomendaciones</Badge>
      </div>
      <p className="mt-2 text-sm text-fg/70">Si hoy está lleno, te sugiero alternativas cercanas o otra técnica disponible.</p>

      <div className="mt-4 grid gap-2 md:grid-cols-2">
        {props.suggestions.slice(0, 6).map((s, idx) => {
          const t = props.techniques.find((x) => x.id === s.techniqueId);
          const label = s.type === "nearby" ? "Cerca" : "Otra técnica";
          return (
            <button key={idx} onClick={() => props.onPick(s)} className={buttonClass({ variant: "secondary", className: "justify-between" })}>
              <span className="text-left">
                <span className="text-sm font-semibold">{labelDay(s.start)}</span>
                <span className="block text-xs text-fg/60">
                  {labelTime(s.start)} · {t?.name ?? ""}
                </span>
              </span>
              <Badge variant={s.type === "nearby" ? "muted" : "accent"}>{label}</Badge>
            </button>
          );
        })}
      </div>
    </div>
  );
}
