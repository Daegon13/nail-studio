"use client";

import { useMemo, useState } from "react";
import { services } from "@/data/nails";
import { ServiceCard } from "@/components/ServiceCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";

export function ServicesClient() {
  const categories = useMemo(() => Array.from(new Set(services.map((s) => s.category))), []);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return services
      .filter((s) => (cat === "all" ? true : s.category === cat))
      .filter((s) => {
        if (!query) return true;
        return (
          s.name.toLowerCase().includes(query) ||
          s.recommendedFor.some((r) => r.toLowerCase().includes(query))
        );
      });
  }, [q, cat]);

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Servicios</h1>
          <p className="mt-1 text-sm text-fg/65">Claro, rápido y vendible: duración, precio desde y upsell.</p>
        </div>

        <div className="grid w-full gap-2 md:w-auto md:grid-cols-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar (gel, french, uñas frágiles...)" />
          <Select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge variant="muted">{filtered.length} servicios</Badge>
        <Badge variant="accent">Recomendaciones + add-ons</Badge>
        <Badge variant="default">CTA directo a reserva</Badge>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {filtered.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </div>
  );
}
