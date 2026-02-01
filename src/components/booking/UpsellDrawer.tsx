"use client";

import type { AddOn } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { formatUYU, cx } from "@/lib/format";

export function UpsellDrawer(props: {
  basePrice: number;
  addOns: AddOn[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const total =
    props.basePrice +
    props.addOns.filter((a) => props.selected.includes(a.id)).reduce((s, a) => s + a.price, 0);

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">Add-ons recomendados</div>
          <div className="text-xs text-fg/60">Aumentá el resultado, sin pensar demasiado.</div>
        </div>
        <Badge variant="accent">Total: {formatUYU(total)}</Badge>
      </div>

      <div className="mt-4 grid gap-2">
        {props.addOns.map((a) => {
          const active = props.selected.includes(a.id);
          return (
            <button
              key={a.id}
              onClick={() => props.onToggle(a.id)}
              className={cx(
                "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition",
                active ? "border-accent bg-accent/10" : "border-border bg-bg hover:bg-muted"
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div className={cx("text-sm font-semibold", active ? "text-accent" : "text-fg")}>{a.name}</div>
                  {a.tag ? (
                    <Badge variant={a.tag === "popular" ? "accent" : "muted"}>
                      {a.tag === "popular" ? "Popular" : a.tag === "value" ? "Value" : "Care"}
                    </Badge>
                  ) : null}
                </div>
                {a.durationMin ? <div className="mt-0.5 text-xs text-fg/60">+{a.durationMin} min</div> : null}
              </div>
              <div className={cx("text-sm font-semibold", active ? "text-accent" : "text-fg")}>+{formatUYU(a.price)}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
