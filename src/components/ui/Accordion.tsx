"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cx } from "@/lib/format";

/**
 * Simple, dependency-free accordion.
 * - Smooth open/close via CSS grid rows.
 * - Designed for dense mobile editors.
 */
export function Accordion({
  title,
  subtitle,
  defaultOpen = true,
  className,
  children
}: {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={cx("rounded-2xl border border-border bg-bg", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
        className={cx(
          "flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition",
          "hover:bg-muted"
        )}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="truncate text-sm font-semibold">{title}</div>
            <span className="text-xs text-fg/55">{open ? "Ocultar" : "Mostrar"}</span>
          </div>
          {subtitle ? <div className="mt-0.5 text-xs text-fg/60">{subtitle}</div> : null}
        </div>
        <ChevronDown className={cx("h-4 w-4 shrink-0 transition-transform", open ? "rotate-180" : "rotate-0")} />
      </button>

      <div
        id={contentId}
        className={cx(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden px-4 pb-4">{children}</div>
      </div>
    </div>
  );
}
