"use client";

import { cx } from "@/lib/format";
import type { Slot } from "@/lib/schedule";
import { labelDay, labelTime } from "@/lib/schedule";
import { dayKey } from "@/lib/time";

export function SlotPicker(props: {
  dates: Date[];
  selectedDateKey: string | null;
  onSelectDate: (date: Date) => void;
  slots: Slot[];
  selectedStartISO: string | null;
  onSelectSlot: (start: Date) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-[280px_1fr]">
      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="px-2 pb-2 text-xs font-medium text-fg/70">Elegí día</div>
        <div className="grid gap-2">
          {props.dates.map((d) => {
            const k = dayKey(d);
            const active = props.selectedDateKey === k;
            return (
              <button
                key={k}
                onClick={() => props.onSelectDate(d)}
                className={cx(
                  "flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition",
                  active ? "border-accent bg-accent/10 text-accent" : "border-border bg-bg hover:bg-muted"
                )}
              >
                <span className={cx(active ? "font-semibold" : "font-medium text-fg")}>{labelDay(d)}</span>
                <span className="text-xs text-fg/60">
                  {d.getDate()}/{d.getMonth() + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="px-2 pb-2 text-xs font-medium text-fg/70">Horarios disponibles</div>
        {props.slots.length ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {props.slots.map((s) => {
              const iso = s.start.toISOString();
              const active = props.selectedStartISO === iso;
              return (
                <button
                  key={iso}
                  onClick={() => props.onSelectSlot(s.start)}
                  className={cx(
                    "rounded-xl border px-2 py-2 text-sm transition",
                    active ? "border-accent bg-accent text-white" : "border-border bg-bg hover:bg-muted"
                  )}
                >
                  {labelTime(s.start)}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-muted px-4 py-6 text-sm text-fg/70">No hay turnos disponibles ese día.</div>
        )}
      </div>
    </div>
  );
}
