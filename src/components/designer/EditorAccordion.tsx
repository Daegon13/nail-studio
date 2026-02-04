"use client";

import { ChevronDown } from "lucide-react";
import { cx } from "@/lib/format";

export function EditorAccordion({
  title,
  subtitle,
  open,
  onToggle,
  children,
}: {
  title: string;
  subtitle?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-bg">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0">
          <div className="text-sm font-semibold">{title}</div>
          {subtitle ? <div className="mt-0.5 text-xs text-fg/60">{subtitle}</div> : null}
        </div>

        <ChevronDown
          className={cx("h-4 w-4 shrink-0 transition", open ? "rotate-180 text-accent" : "text-fg/60")}
        />
      </button>

      {open ? <div className="border-t border-border p-4">{children}</div> : null}
    </div>
  );
}
