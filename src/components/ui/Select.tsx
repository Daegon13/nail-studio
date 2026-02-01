import type { SelectHTMLAttributes } from "react";
import { cx } from "@/lib/format";

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cx(
        "h-11 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20",
        className
      )}
      {...props}
    />
  );
}
