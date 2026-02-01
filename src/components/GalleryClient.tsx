"use client";

import { useMemo, useState } from "react";
import { gallery } from "@/data/nails";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cx } from "@/lib/format";

const styles = ["All", "French", "Gel", "Kapping", "Nail art"] as const;

export function GalleryClient() {
  const [style, setStyle] = useState<(typeof styles)[number]>("All");
  const items = useMemo(() => {
    return gallery.filter((g) => (style === "All" ? true : g.style === style));
  }, [style]);

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Galería</h1>
          <p className="mt-1 text-sm text-fg/65">Grid limpio + filtros por estilo. Placeholders listos para reemplazar con fotos reales.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {styles.map((s) => (
            <button
              key={s}
              onClick={() => setStyle(s)}
              className={cx(
                "rounded-full border px-3 py-1 text-xs transition",
                s === style ? "border-accent bg-accent/10 text-accent" : "border-border bg-card text-fg/70 hover:bg-muted"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {items.map((g, i) => (
          <Card key={g.id} className="overflow-hidden">
            <div className={cx("h-40", gradient(i))} />
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{g.title}</div>
                  <div className="mt-0.5 text-xs text-fg/60">{g.style}</div>
                </div>
                <Badge variant="muted">#{g.tags[0]}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {g.tags.slice(0, 3).map((t) => (
                  <Badge key={t} variant="default">{t}</Badge>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function gradient(i: number) {
  const a = i % 5;
  return [
    "bg-gradient-to-br from-accent/20 via-bg to-muted",
    "bg-gradient-to-br from-muted via-bg to-accent/15",
    "bg-gradient-to-br from-accent/10 via-bg to-accent/5",
    "bg-gradient-to-br from-muted via-accent/10 to-bg",
    "bg-gradient-to-br from-bg via-muted to-accent/10"
  ][a];
}
