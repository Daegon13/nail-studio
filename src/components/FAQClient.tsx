"use client";

import { useState } from "react";
import { faq, studio, rules } from "@/data/nails";
import { Card } from "@/components/ui/Card";
import { cx } from "@/lib/format";
import { ChevronDown } from "lucide-react";

export function FAQClient() {
  const [open, setOpen] = useState<string | null>(faq[0]?.id ?? null);

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">FAQ</h1>
      <p className="mt-1 text-sm text-fg/65">
        Respuestas rápidas para cerrar dudas (y reducir no-shows).
      </p>

      <div className="mt-6 grid gap-3">
        {faq.map((f) => {
          const active = open === f.id;
          return (
            <Card key={f.id} className="overflow-hidden">
              <button
                onClick={() => setOpen(active ? null : f.id)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <div className="text-sm font-semibold">{f.q}</div>
                <ChevronDown className={cx("h-4 w-4 transition", active ? "rotate-180 text-accent" : "text-fg/60")} />
              </button>
              <div className={cx("grid transition", active ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="overflow-hidden px-5 pb-4 text-sm text-fg/75 leading-relaxed">
                  {f.a}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-border bg-card p-5">
        <div className="text-sm font-semibold">Contacto</div>
        <p className="mt-2 text-sm text-fg/70">
          WhatsApp: <span className="font-medium">{studio.whatsapp}</span> · Dirección: {studio.address}
        </p>
        <div className="mt-3 rounded-2xl bg-muted p-4 text-sm text-fg/75">
          Política: {rules.cancellationPolicy}
        </div>
      </div>
    </div>
  );
}
